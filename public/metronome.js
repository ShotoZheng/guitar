/* 节拍器：Web Audio 预调度，避免 setInterval 抖动 */
(function () {
  'use strict';

  var el = document.getElementById('metronome');
  if (!el) return;

  var playBtn = document.getElementById('met-play');
  var slider = document.getElementById('met-bpm');
  var out = document.getElementById('met-bpm-out');
  var meterSel = document.getElementById('met-meter');
  var subdivSel = document.getElementById('met-subdiv');
  var accentBox = document.getElementById('met-accent');
  var beatsBox = document.getElementById('met-beats');
  var presets = Array.prototype.slice.call(el.querySelectorAll('[data-bpm]'));
  var steps = Array.prototype.slice.call(el.querySelectorAll('[data-bpm-delta]'));

  var MIN = 40;
  var MAX = 208;
  var LOOKAHEAD = 0.1; // 预排 100ms
  var TICK = 25; // 调度器轮询间隔 ms

  var ctx = null;
  var running = false;
  var timer = null;
  var nextNoteTime = 0;
  var step = 0; // 当前细分计数
  var bpm = Number(slider.value);
  var beatsPerBar = Number(meterSel.value);
  var subdiv = Number(subdivSel.value);
  var queue = []; // 已排程的 { beat, time } 用于视觉同步

  /* ------------------------------------------------------------ 视觉 */

  function buildBeats() {
    beatsBox.innerHTML = '';
    for (var i = 0; i < beatsPerBar; i++) {
      var d = document.createElement('span');
      d.className = 'met-beat' + (i === 0 ? ' accent' : '');
      beatsBox.appendChild(d);
    }
  }

  function flash(beat) {
    var dots = beatsBox.children;
    for (var i = 0; i < dots.length; i++) dots[i].classList.remove('on');
    if (dots[beat]) dots[beat].classList.add('on');
  }

  function paintBpm() {
    out.textContent = String(bpm);
    slider.value = String(bpm);
    presets.forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.dataset.bpm) === bpm));
    });
  }

  /* ---------------------------------------------------------- 音频 */

  function click(time, kind) {
    // kind: 'accent' 小节首拍 | 'beat' 正拍 | 'sub' 细分
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var freq = kind === 'accent' ? 1760 : kind === 'beat' ? 1100 : 880;
    var peak = kind === 'accent' ? 0.55 : kind === 'beat' ? 0.34 : 0.14;
    var dur = kind === 'sub' ? 0.025 : 0.04;

    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(peak, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  function schedule() {
    var secPerSub = 60 / bpm / subdiv;
    while (nextNoteTime < ctx.currentTime + LOOKAHEAD) {
      var isBeat = step % subdiv === 0;
      var beat = Math.floor(step / subdiv) % beatsPerBar;
      var kind = !isBeat
        ? 'sub'
        : beat === 0 && accentBox.checked
          ? 'accent'
          : 'beat';

      click(nextNoteTime, kind);
      if (isBeat) queue.push({ beat: beat, time: nextNoteTime });

      nextNoteTime += secPerSub;
      step = (step + 1) % (subdiv * beatsPerBar);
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
    step = 0;
    queue = [];
  });

  subdivSel.addEventListener('change', function () {
    subdiv = Number(subdivSel.value);
    step = 0;
    queue = [];
  });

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
})();
