/* 鼓机：16 步音序器 + Web Audio 合成鼓音色。
   与节拍器一样用预调度（lookahead），避免 setInterval 抖动。 */
(function () {
  'use strict';

  var el = document.getElementById('drummachine');
  if (!el) return;

  var STEPS = 16;
  var LOOKAHEAD = 0.1; // 预排 100ms
  var TICK = 25; // 调度器轮询间隔 ms
  var MIN_BPM = 40;
  var MAX_BPM = 208;

  var VOICES = [
    { key: 'kick', label: '底鼓', hint: 'Kick' },
    { key: 'snare', label: '军鼓', hint: 'Snare' },
    { key: 'hat', label: '踩镲', hint: 'Hi-hat' },
  ];

  // 预设节奏型（每个声部 16 个 0/1）
  var PATTERNS = {
    rock: {
      name: '基础摇滚',
      kick: '1000000010000000',
      snare: '0000100000001000',
      hat: '1010101010101010',
    },
    pop: {
      name: '流行八拍',
      kick: '1000000010000010',
      snare: '0000100000001000',
      hat: '1010101010101010',
    },
    folk: {
      name: '民谣分解',
      kick: '1000000010000000',
      snare: '0000000000000000',
      hat: '1010101010101010',
    },
    fourfour: {
      name: '四四踩',
      kick: '1000100010001000',
      snare: '0000100000001000',
      hat: '0010001000100010',
    },
    ballad: {
      name: '慢歌',
      kick: '1000000000100000',
      snare: '0000100000001000',
      hat: '0010001000100010',
    },
    empty: { name: '清空', kick: '', snare: '', hat: '' },
  };

  var grid = document.getElementById('dm-grid');
  var playBtn = document.getElementById('dm-play');
  var bpmSlider = document.getElementById('dm-bpm');
  var bpmOut = document.getElementById('dm-bpm-out');
  var stepOut = document.getElementById('dm-step');
  var presetSel = document.getElementById('dm-preset');
  var clearBtn = document.getElementById('dm-clear');
  var volSlider = document.getElementById('dm-volume');

  var pattern = {};
  var ctx = null;
  var running = false;
  var timer = null;
  var nextNoteTime = 0;
  var step = 0;
  var bpm = Number(bpmSlider.value);
  var volume = Number(volSlider.value) / 100;
  var queue = [];
  var busNode = null;
  var analyser = null;
  var freqData = null;

  /* ------------------------------------------------------------ 音频 */

  // 所有音色先汇到一条总线，再经过 analyser，最后输出
  function bus() {
    if (!busNode) {
      busNode = ctx.createGain();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      freqData = new Uint8Array(analyser.frequencyBinCount);
      busNode.connect(analyser).connect(ctx.destination);
    }
    return busNode;
  }

  // 底鼓：正弦波，频率从高快速下扫 + 衰减
  function kick(time) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.11);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.9 * volume, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.32);
    osc.connect(gain).connect(bus());
    osc.start(time);
    osc.stop(time + 0.35);
  }

  // 军鼓：噪声 + 三角波共鸣，短促
  function snare(time) {
    var dur = 0.18;

    var noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer();
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1200;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.6 * volume, time);
    ng.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    noise.connect(hp).connect(ng).connect(bus());
    noise.start(time);
    noise.stop(time + dur);

    var osc = ctx.createOscillator();
    var og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, time);
    osc.frequency.exponentialRampToValueAtTime(120, time + dur);
    og.gain.setValueAtTime(0.4 * volume, time);
    og.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(og).connect(bus());
    osc.start(time);
    osc.stop(time + dur);
  }

  // 踩镲：高通白噪声，极短
  function hat(time) {
    var dur = 0.05;
    var noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer();
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7000;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.3 * volume, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    noise.connect(hp).connect(g).connect(bus());
    noise.start(time);
    noise.stop(time + dur);
  }

  var _noise = null;
  function noiseBuffer() {
    if (_noise) return _noise;
    var len = Math.floor(ctx.sampleRate * 0.5);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    _noise = buf;
    return buf;
  }

  var PLAY = { kick: kick, snare: snare, hat: hat };

  /* --------------------------------------------------------- 调度 */

  function schedule() {
    var secPerStep = 60 / bpm / 4; // 16 分音符
    while (nextNoteTime < ctx.currentTime + LOOKAHEAD) {
      for (var i = 0; i < VOICES.length; i++) {
        var key = VOICES[i].key;
        if (pattern[key] && pattern[key][step]) PLAY[key](nextNoteTime);
      }
      queue.push({ step: step, time: nextNoteTime });
      nextNoteTime += secPerStep;
      step = (step + 1) % STEPS;
    }
  }

  var BARS = 32;
  var barHeights = new Array(BARS).fill(0);
  var meterBars = [];

  function buildMeter() {
    var box = document.getElementById('dm-meter');
    if (!box) return;
    box.innerHTML = '';
    meterBars = [];
    for (var i = 0; i < BARS; i++) {
      var b = document.createElement('span');
      b.className = 'dm-bar';
      box.appendChild(b);
      meterBars.push(b);
    }
  }

  function draw() {
    if (!running) return;
    while (queue.length && queue[0].time <= ctx.currentTime) {
      highlight(queue.shift().step);
    }
    if (analyser) drawMeter();
    requestAnimationFrame(draw);
  }

  function drawMeter() {
    analyser.getByteFrequencyData(freqData);
    var n = freqData.length;
    for (var i = 0; i < BARS; i++) {
      // 对数分组，低频给多一点分辨率（鼓的低频能量最集中）
      var lo = Math.floor(Math.pow(i / BARS, 1.7) * n);
      var hi = Math.max(lo + 1, Math.floor(Math.pow((i + 1) / BARS, 1.7) * n));
      var sum = 0;
      for (var k = lo; k < hi; k++) sum += freqData[k];
      var v = sum / (hi - lo) / 255;

      // 上升快、回落慢，看起来更「起伏」
      barHeights[i] = v > barHeights[i] ? v : barHeights[i] * 0.86;
      var h = Math.max(2, barHeights[i] * 100);
      meterBars[i].style.height = h + '%';
      meterBars[i].style.opacity = String(0.35 + barHeights[i] * 0.65);
    }
  }

  function resetMeter() {
    for (var i = 0; i < meterBars.length; i++) {
      barHeights[i] = 0;
      meterBars[i].style.height = '2px';
      meterBars[i].style.opacity = '0.35';
    }
  }

  function highlight(s) {
    var cells = grid.querySelectorAll('.dm-cell');
    for (var i = 0; i < cells.length; i++) {
      cells[i].classList.toggle('playing', Number(cells[i].dataset.step) === s);
    }
    stepOut.textContent = String(s + 1);
  }

  /* ------------------------------------------------------------ 视觉 */

  function buildGrid() {
    var head = '<div class="dm-row dm-row-head"><span class="dm-name"></span>';
    for (var s = 0; s < STEPS; s++) {
      head += '<span class="dm-tick' + (s % 4 === 0 ? ' strong' : '') + '">' + (s % 4 === 0 ? s / 4 + 1 : '') + '</span>';
    }
    head += '</div>';

    var rows = VOICES.map(function (v) {
      var cells = '';
      for (var s = 0; s < STEPS; s++) {
        var on = !!(pattern[v.key] && pattern[v.key][s]);
        var cls = 'dm-cell' + (s % 4 === 0 ? ' beat' : '') + (on ? ' on' : '');
        cells +=
          '<button class="' + cls + '" type="button" data-voice="' + v.key +
          '" data-step="' + s + '" aria-pressed="' + on + '" aria-label="' +
          v.label + ' 第 ' + (s + 1) + ' 步"></button>';
      }
      return (
        '<div class="dm-row"><span class="dm-name">' + v.label +
        '<em>' + v.hint + '</em></span>' + cells + '</div>'
      );
    }).join('');

    grid.innerHTML = head + rows;
  }

  function paintBpm() {
    bpmOut.textContent = String(bpm);
    bpmSlider.value = String(bpm);
  }

  function loadPattern(name) {
    var p = PATTERNS[name] || PATTERNS.empty;
    VOICES.forEach(function (v) {
      var s = p[v.key] || '';
      pattern[v.key] = s.split('').map(function (c) { return c === '1'; });
      while (pattern[v.key].length < STEPS) pattern[v.key].push(false);
    });
    buildGrid();
  }

  /* --------------------------------------------------------- 启停 */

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
    var cells = grid.querySelectorAll('.dm-cell.playing');
    for (var i = 0; i < cells.length; i++) cells[i].classList.remove('playing');
    resetMeter();
    playBtn.textContent = '开始';
    playBtn.classList.add('btn-primary');
  }

  /* --------------------------------------------------------- 事件 */

  playBtn.addEventListener('click', function () {
    running ? stop() : start();
  });

  grid.addEventListener('click', function (e) {
    var cell = e.target.closest('.dm-cell');
    if (!cell) return;
    var voice = cell.dataset.voice;
    var s = Number(cell.dataset.step);
    pattern[voice][s] = !pattern[voice][s];
    cell.classList.toggle('on', pattern[voice][s]);
    cell.setAttribute('aria-pressed', String(pattern[voice][s]));
  });

  bpmSlider.addEventListener('input', function () {
    bpm = Math.min(MAX_BPM, Math.max(MIN_BPM, Number(bpmSlider.value)));
    paintBpm();
  });

  volSlider.addEventListener('input', function () {
    volume = Number(volSlider.value) / 100;
  });

  presetSel.addEventListener('change', function () {
    loadPattern(presetSel.value);
  });

  clearBtn.addEventListener('click', function () {
    presetSel.value = 'empty';
    loadPattern('empty');
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && running) stop();
  });

  loadPattern('rock');
  paintBpm();
  buildMeter();
  resetMeter();

})();
