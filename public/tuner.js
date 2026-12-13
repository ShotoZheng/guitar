/* 木吉他调音器：麦克风拾音 → 自相关测基频 → 音名 + 音分偏差。
   算法：先做 RMS 门限判断有没有在拨弦，再用归一化自相关找到主周期，
   最后用抛物线插值把周期细化到小数，换算成频率和音分。 */
(function () {
  'use strict';

  var root = document.getElementById('tuner');
  if (!root) return;

  var toggleBtn = document.getElementById('tu-toggle');
  var statusEl = document.getElementById('tu-status');
  var noteEl = document.getElementById('tu-note');
  var centsEl = document.getElementById('tu-cents');
  var hintEl = document.getElementById('tu-hint');
  var needle = document.getElementById('tu-needle');
  var stringItems = Array.prototype.slice.call(root.querySelectorAll('.tu-string'));

  var NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var A4 = 440;

  var ctx = null;
  var stream = null;
  var analyser = null;
  var buf = null;
  var rafId = null;
  var running = false;

  // 调准容差（音分）
  var IN_TUNE = 5;
  var lastInTune = false; // 上一次是否已在调准状态，用于只在「刚变准」时响一声
  var lastInTuneAt = 0;
  var toneCtx = null; // 播放标准音/提示音用的独立 AudioContext

  /* ------------------------------------------------------------ 数学 */

  function rms(data) {
    var sum = 0;
    for (var i = 0; i < data.length; i++) sum += data[i] * data[i];
    return Math.sqrt(sum / data.length);
  }

  // 归一化平方差函数（NSDF），抗谐波干扰；返回周期（采样点）
  function autoCorrelate(data, sampleRate) {
    var SIZE = data.length;
    var maxLag = Math.floor(SIZE / 2);

    // 去直流
    var mean = 0;
    for (var i = 0; i < SIZE; i++) mean += data[i];
    mean /= SIZE;
    for (var j = 0; j < SIZE; j++) data[j] -= mean;

    // NSDF：n(t) = 2*Σx[i]x[i+t] / Σ(x[i]²+x[i+t]²)
    var nsdf = new Float32Array(maxLag);
    for (var lag = 0; lag < maxLag; lag++) {
      var ac = 0;
      var sq = 0;
      for (var k = 0; k < SIZE - lag; k++) {
        ac += data[k] * data[k + lag];
        sq += data[k] * data[k] + data[k + lag] * data[k + lag];
      }
      nsdf[lag] = sq === 0 ? 0 : (2 * ac) / sq;
    }

    // 找所有正区间的峰，取第一个「足够高」的峰（跳过倍频陷阱）
    var peaks = [];
    for (var p = 1; p < maxLag - 1; p++) {
      if (nsdf[p] > nsdf[p - 1] && nsdf[p] >= nsdf[p + 1] && nsdf[p] > 0.5) {
        peaks.push(p);
      }
    }
    if (!peaks.length) return -1;

    // 取最高峰所在区间，再在它之前找第一个接近最高值的峰，避免选到 2 倍周期
    var best = peaks[0];
    var bestVal = nsdf[best];
    for (var q = 0; q < peaks.length; q++) {
      if (nsdf[peaks[q]] > bestVal) {
        best = peaks[q];
        bestVal = nsdf[peaks[q]];
      }
    }
    // 在最高峰之前寻找第一个高度 >= 最高峰 88% 的峰（真正的基频）
    for (var z = 0; z < peaks.length; z++) {
      if (peaks[z] < best && nsdf[peaks[z]] >= bestVal * 0.88) {
        best = peaks[z];
        break;
      }
    }

    // 抛物线插值
    var v1 = nsdf[best - 1] || 0;
    var v2 = nsdf[best];
    var v3 = nsdf[best + 1] || 0;
    var denom = 2 * (2 * v2 - v1 - v3);
    var shift = denom === 0 ? 0 : (v3 - v1) / denom;
    return best + shift;
  }

  function freqToNote(freq) {
    var midi = 69 + 12 * Math.log(freq / A4) / Math.LN2;
    var nearest = Math.round(midi);
    var cents = Math.round((midi - nearest) * 100);
    var name = NOTE_NAMES[((nearest % 12) + 12) % 12];
    var octave = Math.floor(nearest / 12) - 1;
    return { name: name, octave: octave, cents: cents, midi: nearest };
  }

  /* ------------------------------------------------------------ 发声 */

  function audioCtxForTone() {
    if (!toneCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      toneCtx = new AC();
    }
    if (toneCtx.state === 'suspended') toneCtx.resume();
    return toneCtx;
  }

  // 调准提示：一声短促清亮的「噔」
  function playDing() {
    var ac = audioCtxForTone();
    if (!ac) return;
    var now = ac.currentTime;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1568, now); // G6，明亮不刺耳
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.32, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    // 加一点二次谐波，听起来更像铃铛
    var osc2 = ac.createOscillator();
    var gain2 = ac.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(3136, now);
    gain2.gain.setValueAtTime(0.0001, now);
    gain2.gain.exponentialRampToValueAtTime(0.08, now + 0.008);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(gain).connect(ac.destination);
    osc2.connect(gain2).connect(ac.destination);
    osc.start(now); osc.stop(now + 0.55);
    osc2.start(now); osc2.stop(now + 0.32);
  }

  // 试听标准音：拨弦音色（多个谐波 + 缓慢衰减）
  function playReference(freq) {
    var ac = audioCtxForTone();
    if (!ac) return;
    var now = ac.currentTime;
    var master = ac.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.5, now + 0.01);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    master.connect(ac.destination);

    // 基频 + 4 个谐波，模拟拨弦
    var gains = [0.6, 0.28, 0.14, 0.08, 0.04];
    gains.forEach(function (g, i) {
      var osc = ac.createOscillator();
      var gn = ac.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * (i + 1), now);
      gn.gain.setValueAtTime(g, now);
      gn.gain.exponentialRampToValueAtTime(0.0001, now + 2.0 / (i * 0.6 + 1));
      osc.connect(gn).connect(master);
      osc.start(now);
      osc.stop(now + 2.2);
    });
  }

  /* ------------------------------------------------------------ 显示 */

  function showPitch(freq) {
    var info = freqToNote(freq);
    noteEl.textContent = info.name + info.octave;

    var c = info.cents;
    centsEl.textContent = (c > 0 ? '+' : '') + c + ' 音分';
    centsEl.className = 'tu-cents' + (Math.abs(c) <= IN_TUNE ? ' ok' : '');

    // 表盘指针：±50 音分满量程，超出就夹住
    var clamped = Math.max(-50, Math.min(50, c));
    needle.style.transform = 'translateX(-50%) rotate(' + (clamped / 50) * 42 + 'deg)';

    // 高亮最接近的弦
    var hit = null;
    var best = Infinity;
    stringItems.forEach(function (li) {
      var f = Number(li.dataset.freq);
      var d = Math.abs(1200 * Math.log(freq / f) / Math.LN2);
      if (d < best && d < 300) {
        best = d;
        hit = li;
      }
    });
    stringItems.forEach(function (li) { li.classList.toggle('hit', li === hit); });

    var inTune = Math.abs(c) <= IN_TUNE;
    if (inTune) {
      hintEl.textContent = '准了';
      hintEl.className = 'tu-hint ok';
      var now = Date.now();
      if (!lastInTune && now - lastInTuneAt > 1500) {
        playDing();
        lastInTuneAt = now;
      }
    } else {
      hintEl.textContent = c < 0 ? '偏低，往紧调 ↑' : '偏高，往松调 ↓';
      hintEl.className = 'tu-hint';
    }
    lastInTune = inTune;
  }

  function clearDisplay() {
    noteEl.textContent = '--';
    centsEl.textContent = '0 音分';
    centsEl.className = 'tu-cents';
    needle.style.transform = 'translateX(-50%) rotate(0deg)';
    hintEl.textContent = '拨一根弦试试';
    hintEl.className = 'tu-hint';
    stringItems.forEach(function (li) { li.classList.remove('hit'); });
  }

  /* ------------------------------------------------------------ 主循环 */

  // 连续多帧稳定到同一个音才更新，避免噪声抖动
  var stableFreq = 0;
  var stableCount = 0;

  function tick() {
    if (!running) return;

    analyser.getFloatTimeDomainData(buf);
    var level = rms(buf);

    if (level < 0.01) {
      // 太安静：清空稳定计数，但保留显示一会儿避免闪烁
      stableCount = 0;
      if (noteEl.textContent === '--') clearDisplay();
      rafId = requestAnimationFrame(tick);
      return;
    }

    var period = autoCorrelate(buf, ctx.sampleRate);
    if (period <= 0) {
      rafId = requestAnimationFrame(tick);
      return;
    }

    var freq = ctx.sampleRate / period;
    // 吉他范围大致 70–400 Hz，超出就当噪声
    if (freq < 65 || freq > 420) {
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (stableFreq && Math.abs(1200 * Math.log(freq / stableFreq) / Math.LN2) < 30) {
      stableFreq = stableFreq * 0.7 + freq * 0.3;
      stableCount++;
    } else {
      stableFreq = freq;
      stableCount = 1;
    }

    if (stableCount >= 3) showPitch(stableFreq);

    rafId = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------ 启停 */

  function start() {
    if (running) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      statusEl.textContent = '浏览器不支持音频采集';
      toggleBtn.disabled = true;
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusEl.textContent = '需要 HTTPS 或 localhost 才能用麦克风';
      toggleBtn.disabled = true;
      return;
    }

    statusEl.textContent = '正在请求麦克风权限…';
    navigator.mediaDevices
      .getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })
      .then(function (s) {
        stream = s;
        ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();

        var src = ctx.createMediaStreamSource(stream);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        buf = new Float32Array(analyser.fftSize);
        src.connect(analyser);

        running = true;
        stableFreq = 0;
        stableCount = 0;
        toggleBtn.textContent = '停止';
        toggleBtn.classList.remove('btn-primary');
        statusEl.textContent = '正在听… 拨弦';
        clearDisplay();
        rafId = requestAnimationFrame(tick);
      })
      .catch(function (err) {
        statusEl.textContent =
          err && err.name === 'NotAllowedError' ? '麦克风权限被拒绝' : '无法打开麦克风';
        toggleBtn.classList.add('btn-primary');
      });
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;

    if (stream) {
      stream.getTracks().forEach(function (t) { t.stop(); });
      stream = null;
    }
    if (ctx) {
      ctx.close();
      ctx = null;
    }
    analyser = null;

    toggleBtn.textContent = '打开麦克风';
    toggleBtn.classList.add('btn-primary');
    statusEl.textContent = '已停止';
    lastInTune = false;
    clearDisplay();
  }

  toggleBtn.addEventListener('click', function () {
    running ? stop() : start();
  });

  // 每根弦的「试听」按钮
  root.querySelectorAll('.tu-play').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.closest('.tu-string');
      playReference(Number(li.dataset.freq));
      btn.classList.add('playing');
      setTimeout(function () { btn.classList.remove('playing'); }, 600);
    });
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && running) stop();
  });
})();
