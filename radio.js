(() => {
  const script = document.currentScript;
  const stations = [
    { name: 'Fim de tarde', file: 'fim-de-tarde.wav' },
    { name: 'Madrugada', file: 'madrugada.wav' },
    { name: 'Luzes da cidade', file: 'luzes-da-cidade.wav' },
  ];
  const read = (key) => {
    try { return localStorage.getItem('bancada386-' + key); } catch { return null; }
  };
  const save = (key, value) => {
    try { localStorage.setItem('bancada386-' + key, String(value)); } catch {}
  };
  const index = Number(read('station'));
  let tuned = Number.isInteger(index) && index >= 0 && index < stations.length ? index : 0;
  let rotation = tuned * 102;
  let wantsMusic = true;
  const savedVolume = read('volume');
  let volume = savedVolume === null ? .26 : Math.max(0, Math.min(1, (Number(savedVolume) || 0) / 100));
  let phase = 'loading';

  const dock = document.createElement('section');
  dock.className = 'radio-dock';
  dock.setAttribute('aria-label', 'Rádio da Bancada digital');
  dock.innerHTML = `
    <button class="radio-power" type="button" aria-label="Tocar rádio">▶</button>
    <div class="radio-info">
      <strong class="radio-track" aria-live="polite"></strong>
      <span class="radio-state"><i aria-hidden="true"></i><span></span></span>
    </div>
    <div class="radio-tuning">
      <div class="station-dial" tabindex="0" role="slider" aria-label="Estação do rádio"
        aria-valuemin="1" aria-valuemax="${stations.length}" title="Gire ou use as setas para mudar de estação"></div>
      <span class="station-label" aria-hidden="true">SINTONIA</span>
    </div>
    <label class="radio-volume">Volume <input type="range" min="0" max="100" aria-label="Volume do rádio"></label>`;
  document.body.append(dock);
  document.body.classList.add('has-radio');
  const power = dock.querySelector('.radio-power');
  const title = dock.querySelector('.radio-track');
  const indicator = dock.querySelector('.radio-state span');
  const dial = dock.querySelector('.station-dial');
  const slider = dock.querySelector('input');
  slider.value = String(Math.round(volume * 100));

  function setPhase(value) {
    phase = value;
    dock.dataset.state = value;
    const labels = { playing: 'No ar', paused: 'Pausado', loading: 'Sintonizando…', blocked: 'Clique para ativar', error: 'Tente tocar novamente' };
    indicator.textContent = labels[value];
    const canPause = value === 'playing' || value === 'loading';
    power.setAttribute('aria-label', canPause ? 'Pausar rádio' : 'Tocar rádio');
    power.textContent = canPause ? 'Ⅱ' : '▶';
  }
  function reflectStation() {
    title.textContent = stations[tuned].name;
    dial.setAttribute('aria-valuenow', String(tuned + 1));
    dial.setAttribute('aria-valuetext', stations[tuned].name);
    dial.style.setProperty('--station-rotation', rotation + 'deg');
  }
  reflectStation();
  setPhase(phase);

  const Context = window.AudioContext || window.webkitAudioContext;
  const buffers = new Map();
  let useMediaElement = !Context || location.protocol === 'file:';
  let context;
  let output;
  let active;
  let media;
  let mediaIndex = -1;
  let attempt = 0;
  const offsets = Array(stations.length).fill(0);
  const asset = (station) => new URL('assets/oficina/' + stations[station].file, script.src).href;

  function softenOut(track) {
    const now = context.currentTime;
    if (track.level.gain.cancelAndHoldAtTime) track.level.gain.cancelAndHoldAtTime(now);
    else {
      const currentGain = track.level.gain.value;
      track.level.gain.cancelScheduledValues(now);
      track.level.gain.setValueAtTime(currentGain, now);
    }
    track.level.gain.linearRampToValueAtTime(0, now + .28);
    track.source.stop(now + .30);
  }
  function cacheTrack(station) {
    if (!buffers.has(station)) {
      const request = fetch(asset(station))
        .then(response => {
          if (!response.ok) throw Error('Faixa não encontrada');
          return response.arrayBuffer();
        })
        .then(raw => context.decodeAudioData(raw))
        .catch(error => { buffers.delete(station); throw error; });
      buffers.set(station, request);
    }
    return buffers.get(station);
  }

  async function playMedia(currentAttempt, station) {
    if (!media) {
      media = new Audio();
      media.loop = true;
      media.preload = 'auto';
    }
    if (mediaIndex !== station) {
      media.src = asset(station);
      mediaIndex = station;
    }
    media.volume = volume;
    setPhase('loading');
    try {
      await media.play();
      if (currentAttempt === attempt && wantsMusic) setPhase('playing');
    } catch (error) {
      if (currentAttempt === attempt) setPhase(error.name === 'NotAllowedError' ? 'blocked' : 'error');
    }
  }

  async function syncRadio() {
    const currentAttempt = ++attempt;
    const station = tuned;
    if (!wantsMusic) {
      if (media) media.pause();
      if (active) {
        offsets[active.station] = (context.currentTime - active.start + active.offset) % active.source.buffer.duration;
        softenOut(active);
        active = null;
      }
      setPhase('paused');
      return;
    }
    if (useMediaElement) {
      await playMedia(currentAttempt, station);
      return;
    }
    if (!context) {
      try {
        context = new Context();
        output = context.createGain();
        output.gain.value = volume;
        output.connect(context.destination);
        context.addEventListener('statechange', () => {
          if (context.state === 'running' && wantsMusic && !useMediaElement) void syncRadio();
        });
      } catch {
        useMediaElement = true;
        await playMedia(currentAttempt, station);
        return;
      }
    }
    if (context.state !== 'running') {
      setPhase('blocked');
      void context.resume().catch(() => {});
      return;
    }
    if (active?.station === station) {
      setPhase('playing');
      return;
    }
    if (!active) setPhase('loading');

    try {
      const buffer = await cacheTrack(station);
      if (currentAttempt !== attempt || !wantsMusic) return;
      const old = active;
      const source = context.createBufferSource();
      const level = context.createGain();
      const start = context.currentTime;
      const offset = offsets[station];
      source.buffer = buffer;
      source.loop = true;
      source.connect(level).connect(output);
      level.gain.setValueAtTime(0, start);
      level.gain.linearRampToValueAtTime(1, start + .28);
      source.start(start, offset);
      source.addEventListener('ended', () => { source.disconnect(); level.disconnect(); }, { once: true });
      active = { source, level, station, start, offset };
      if (old) softenOut(old);
      setPhase('playing');
    } catch {
      if (currentAttempt !== attempt || !wantsMusic) return;
      if (active) { setPhase('playing'); return; }
      useMediaElement = true;
      await playMedia(currentAttempt, station);
    }
  }

  power.addEventListener('click', () => {
    wantsMusic = phase !== 'playing' && phase !== 'loading';
    void syncRadio();
  });
  slider.addEventListener('input', () => {
    volume = slider.valueAsNumber / 100;
    save('volume', slider.value);
    if (output) output.gain.setTargetAtTime(volume, context.currentTime, .025);
    if (media) media.volume = volume;
  });
  function unlock(event) {
    if (dock.contains(event.target) || !wantsMusic || phase !== 'blocked') return;
    void syncRadio();
  }
  document.addEventListener('click', unlock);
  document.addEventListener('keydown', unlock);

  function tune(steps) {
    tuned = ((tuned + steps) % stations.length + stations.length) % stations.length;
    rotation += steps * 102;
    save('station', tuned);
    reflectStation();
    void syncRadio();
  }
  dial.addEventListener('keydown', (event) => {
    const steps = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -tuned, End: stations.length - 1 - tuned };
    if (!(event.key in steps)) return;
    event.preventDefault();
    tune(steps[event.key]);
  });
  let drag;
  function polar(event) {
    const { x, y, width, height } = dial.getBoundingClientRect();
    return Math.atan2(event.clientY - y - height / 2, event.clientX - x - width / 2) * 180 / Math.PI;
  }
  dial.addEventListener('pointerdown', (event) => {
    if (drag || event.button !== 0) return;
    const { x, width } = dial.getBoundingClientRect();
    drag = { id: event.pointerId, last: polar(event), spin: 0, direction: event.clientX < x + width / 2 ? -1 : 1 };
    dial.setPointerCapture(event.pointerId);
    dial.classList.add('dragging');
    dial.focus({ preventScroll: true });
  });
  dial.addEventListener('pointermove', (event) => {
    if (event.pointerId !== drag?.id) return;
    const angle = polar(event);
    drag.spin += (angle - drag.last + 540) % 360 - 180;
    drag.last = angle;
    dial.style.setProperty('--station-rotation', rotation + drag.spin + 'deg');
  });
  function releaseDial(event) {
    if (event.pointerId !== drag?.id) return;
    const steps = Math.abs(drag.spin) > 27 ? Math.sign(drag.spin) * Math.max(1, Math.round(Math.abs(drag.spin) / 102)) : drag.direction;
    drag = undefined;
    dial.classList.remove('dragging');
    if (event.type === 'pointercancel') reflectStation();
    else tune(steps);
  }
  dial.addEventListener('pointerup', releaseDial);
  dial.addEventListener('pointercancel', releaseDial);
  dial.addEventListener('wheel', (event) => {
    if (document.activeElement !== dial || !event.deltaY) return;
    event.preventDefault();
    tune(event.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  void syncRadio();
})();
