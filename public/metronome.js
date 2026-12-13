/* 节拍器：Web Audio 预调度，避免 setInterval 抖动。
   支持节奏型（每拍内的十六分分布）与中文人声报数。 */
(function () {
  'use strict';

  var el = document.getElementById('metronome');
  if (!el) return;

  var playBtn = document.getElementById('met-play');
  var slider = document.getElementById('met-bpm');
  var out = document.getElementById('met-bpm-out');
  var meterSel = document.getElementById('met-meter');
  var patternSel = document.getElementById('met-pattern');
  var accentBox = document.getElementById('met-accent');
  var beatsBox = document.getElementById('met-beats');
  var voiceMode = document.getElementById('met-voice-mode');
  var patternChart = document.getElementById('met-pattern-chart');
  var presets = Array.prototype.slice.call(el.querySelectorAll('[data-bpm]'));
  var steps = Array.prototype.slice.call(el.querySelectorAll('[data-bpm-delta]'));

  var MIN = 40;
  var MAX = 208;
  var LOOKAHEAD = 0.1; // 预排 100ms
  var TICK = 25; // 调度器轮询间隔 ms
  var SLOTS = 4; // 每拍 4 个十六分位置

  // 节奏型：每个字符串是一拍内的 4 个十六分位置，1 = 打点
  var PATTERNS = {
    quarter: { name: '四分音符', beats: ['1000'] },
    eighth: { name: '八分音符', beats: ['1010'] },
    sixteenth: { name: '十六分音符', beats: ['1111'] },
    e16: { name: '前八后十六', beats: ['1011'] },
    e16alt: { name: '前十六后八', beats: ['1101'] },
    sync: { name: '切分', beats: ['0110'] },
    shuffle: { name: '摇摆（长短）', beats: ['1001'] },
    march: { name: '进行曲', beats: ['1011', '1010', '1011', '1010'] },
  };

  var ctx = null;
  var running = false;
  var timer = null;
  var nextNoteTime = 0;
  var step = 0; // 小节内的十六分计数
  var bpm = Number(slider.value);
  var beatsPerBar = Number(meterSel.value);
  var patternKey = patternSel.value;
  var queue = []; // 已排程 { beat, time }，用于视觉同步

  /* ------------------------------------------------------------ 视觉 */

  function buildBeats() {
    beatsBox.innerHTML = '';
    for (var i = 0; i < beatsPerBar; i++) {
      var d = document.createElement('span');
      d.className = 'met-beat' + (i === 0 ? ' accent' : '');
      d.textContent = String(i + 1);
      beatsBox.appendChild(d);
    }
  }

  function flash(beat) {
    var dots = beatsBox.children;
    for (var i = 0; i < dots.length; i++) dots[i].classList.remove('on');
    if (dots[beat]) dots[beat].classList.add('on');
  }

  function paintBpm() {
    if (document.activeElement !== out) out.value = String(bpm);
    slider.value = String(bpm);
    presets.forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.dataset.bpm) === bpm));
    });
  }

  function patternFor(beat) {
    var p = PATTERNS[patternKey];
    return p.beats[beat % p.beats.length];
  }

  // 当前节奏型的小格子图
  function paintPatternChart() {
    if (!patternChart) return;
    var groups = [];
    for (var b = 0; b < beatsPerBar; b++) {
      var cells = patternFor(b)
        .split('')
        .map(function (c) {
          return '<i class="' + (c === '1' ? 'on' : '') + '"></i>';
        })
        .join('');
      groups.push('<span class="met-pat-beat"><em>' + (b + 1) + '</em>' + cells + '</span>');
    }
    patternChart.innerHTML = groups.join('');
  }

  /* ------------------------------------------------------------ 音频 */

  function click(time, kind) {
    // kind: 'accent' 小节首拍 | 'beat' 正拍 | 'sub' 细分
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var freq = kind === 'accent' ? 1760 : kind === 'beat' ? 1200 : 900;
    var peak = kind === 'accent' ? 0.5 : kind === 'beat' ? 0.3 : 0.16;
    var dur = kind === 'sub' ? 0.03 : 0.045;

    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(peak, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  /* ------------------------------------------------------ 人声报数 */

  var VOICE_NUM = ['一', '二', '三', '四', '五', '六', '七', '八'];

  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 1.4;
    u.pitch = 1;
    u.volume = 1;
    window.speechSynthesis.speak(u);
  }

  // 模式：off 静音 | count 只数拍 | sub 每个打点都念
  function voiceModeValue() {
    return voiceMode ? voiceMode.value : 'off';
  }

  function maybeSpeak(beat, pos) {
    var mode = voiceModeValue();
    if (mode === 'off') return;
    if (pos === 0) {
      speak(VOICE_NUM[beat] || String(beat + 1));
    } else if (mode === 'sub') {
      speak('哒');
    }
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  /* --------------------------------------------------------- 调度 */

  function schedule() {
    var secPerSlot = 60 / bpm / SLOTS;
    while (nextNoteTime < ctx.currentTime + LOOKAHEAD) {
      var beat = Math.floor(step / SLOTS) % beatsPerBar;
      var pos = step % SLOTS;
      var isHit = patternFor(beat).charAt(pos) === '1';

      if (isHit) {
        var kind =
          pos === 0 && beat === 0 && accentBox.checked
            ? 'accent'
            : pos === 0
              ? 'beat'
              : 'sub';
        click(nextNoteTime, kind);
        maybeSpeak(beat, pos);
        if (pos === 0) queue.push({ beat: beat, time: nextNoteTime });
      }

      nextNoteTime += secPerSlot;
      step = (step + 1) % (beatsPerBar * SLOTS);
    }
  }

  function draw() {
    if (!running) return;
    while (queue.length && queue[0].time <= ctx.currentTime) {
      flash(queue.shift().beat);
    }
    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------- 启停控制 */

  function start() {
    if (running) return;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        playBtn.textContent = '浏览器不支持';
        playBtn.disabled = true;
        return;
      }
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();

    running = true;
    step = 0;
    queue = [];
    nextNoteTime = ctx.currentTime + 0.08;
    timer = setInterval(schedule, TICK);
    requestAnimationFrame(draw);

    playBtn.textContent = '停止';
    playBtn.classList.remove('btn-primary');
  }

  function stop() {
    running = false;
    clearInterval(timer);
    timer = null;
    queue = [];
    stopSpeech();
    var dots = beatsBox.children;
    for (var i = 0; i < dots.length; i++) dots[i].classList.remove('on');
    playBtn.textContent = '开始';
    playBtn.classList.add('btn-primary');
  }

  function setBpm(v) {
    bpm = Math.min(MAX, Math.max(MIN, Math.round(v)));
    paintBpm();
  }

  /* --------------------------------------------------------- 事件 */

  playBtn.addEventListener('click', function () {
    running ? stop() : start();
  });

  slider.addEventListener('input', function () {
    setBpm(Number(slider.value));
  });

  // 手动输入速度
  out.addEventListener('input', function () {
    var v = Number(out.value);
    if (!isNaN(v) && v >= MIN && v <= MAX) {
      bpm = v;
      slider.value = String(bpm);
    }
  });
  out.addEventListener('blur', function () {
    var v = Number(out.value);
    setBpm(isNaN(v) ? bpm : v);
  });
  out.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') out.blur();
  });

  steps.forEach(function (b) {
    b.addEventListener('click', function () {
      setBpm(bpm + Number(b.dataset.bpmDelta));
    });
  });

  presets.forEach(function (b) {
    b.addEventListener('click', function () {
      setBpm(Number(b.dataset.bpm));
    });
  });

  meterSel.addEventListener('change', function () {
    beatsPerBar = Number(meterSel.value);
    buildBeats();
    paintPatternChart();
    step = 0;
    queue = [];
  });

  patternSel.addEventListener('change', function () {
    patternKey = patternSel.value;
    paintPatternChart();
    step = 0;
    queue = [];
  });

  if (voiceMode) {
    voiceMode.addEventListener('change', function () {
      if (voiceMode.value === 'off') stopSpeech();
    });
  }

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea') {
      if (e.code !== 'Space') return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      running ? stop() : start();
    } else if (e.code === 'ArrowLeft') {
      e.preventDefault();
      setBpm(bpm - 1);
    } else if (e.code === 'ArrowRight') {
      e.preventDefault();
      setBpm(bpm + 1);
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && running) stop();
  });

  buildBeats();
  paintBpm();
  paintPatternChart();
})();
