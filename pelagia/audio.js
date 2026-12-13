// A quiet D pentatonic soundscape. All sound is synthesised after a user action.
let audio,
  master,
  bed,
  tones,
  echo,
  enabled = false,
  activeVoices = 0;
const drones = [],
  scale = [293.665, 329.628, 369.994, 440, 493.883, 587.33, 659.255, 739.99, 880, 987.767];
function panAt([x, y]) {
  return (vertical ? 1 - (2 * y) / H : (2 * x) / W - 1) * 0.79;
}
function voice(hz, vol = 0.09, life = 2, delay = 0, ratio = 1, pan = 0) {
  if (!enabled || muted || !options.effects || document.hidden || activeVoices >= 48) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  const panner = typeof audio.createStereoPanner === 'function' ? audio.createStereoPanner() : null;
  osc.frequency.setValueAtTime(hz, start);
  osc.frequency.exponentialRampToValueAtTime(hz * ratio, start + life);
  const v = gain.gain;
  v.setValueAtTime(0, start);
  v.linearRampToValueAtTime(vol, start + min(0.032, life * 0.14));
  v.exponentialRampToValueAtTime(0.0001, start + life);
  osc.connect(gain);
  if (panner) {
    panner.pan.value = clamp(pan, -1, 1);
    gain.connect(panner);
    panner.connect(tones);
  } else gain.connect(tones);
  activeVoices++;
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
    panner?.disconnect();
    activeVoices--;
  };
  osc.start(start);
  osc.stop(start + life + 0.03);
}
function note(i, pan = 0, type = 1, vol = 1) {
  const hz = scale[i % scale.length];
  const pitch = type === 4 ? 0.94 : type === 2 ? 1.06 : 1;
  voice(hz, 0.102 * vol, 2.1, 0, 1, pan);
  voice(hz * 2.002, 0.027 * vol, 0.85, 0, pitch, pan);
  voice(hz * 0.5, 0.047 * vol, 2.7, 0.035, 1, pan);
  if (type === 3) voice(hz * 1.5, 0.052 * vol, 2.2, 0.09, 1, -pan);
}
function underwaterSound() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try {
    audio = new AC();
    master = audio.createGain();
    bed = audio.createGain();
    tones = audio.createGain();
    master.gain.value = 0;
    bed.connect(master);
    tones.connect(master);
    const ceiling = audio.createDynamicsCompressor();
    ceiling.threshold.value = -12;
    ceiling.knee.value = 9;
    ceiling.ratio.value = 5;
    ceiling.attack.value = 0.012;
    ceiling.release.value = 0.28;
    master.connect(ceiling);
    ceiling.connect(audio.destination);
    // Put the dry signal and its echo upstream of the master mute.
    const feed = audio.createGain(),
      filter = audio.createBiquadFilter();
    echo = audio.createDelay();
    echo.delayTime.value = 0.375;
    feed.gain.value = 0.27;
    filter.type = 'lowpass';
    filter.frequency.value = 1700;
    tones.connect(echo);
    echo.connect(filter);
    filter.connect(feed);
    feed.connect(echo);
    feed.connect(master);
    [73.416, 110, 146.832, 220.3].forEach((hz, i) => {
      const osc = audio.createOscillator(),
        lfo = audio.createOscillator(),
        v = audio.createGain(),
        m = audio.createGain();
      osc.frequency.value = hz;
      lfo.frequency.value = 0.037 + i * 0.022;
      v.gain.value = 0.029 - i * 0.003;
      m.gain.value = 0.017;
      lfo.connect(m);
      m.connect(v.gain);
      osc.connect(v);
      v.connect(bed);
      lfo.start();
      osc.start();
      drones.push(osc);
    });
    return true;
  } catch {
    if (audio) audio.close().catch(() => {});
    audio = null;
    drones.length = 0;
    return false;
  }
}
function tune(layer) {
  if (!audio) return;
  const chords = [
    [73.416, 110, 146.832, 220.3],
    [61.735, 110, 146.832, 184.997],
    [55, 82.407, 146.832, 220.3],
  ];
  const chord = chords[clamp(layer, 0, 2)];
  drones.forEach((v, i) => v.frequency.setTargetAtTime(chord[i], audio.currentTime, 0.82));
}
function volumes() {
  if (!audio) return;
  const now = audio.currentTime;
  bed.gain.setTargetAtTime(options.ambient / 100, now, 0.08);
  tones.gain.setTargetAtTime(options.effects / 100, now, 0.025);
  master.gain.setTargetAtTime(enabled && !muted && !document.hidden ? 0.84 : 0, now, 0.035);
}
function soundUI() {
  const silent = muted;
  $('sound').innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z ' +
    (silent ? 'M16 9L22 15M22 9L16 15' : 'M16 8Q20 12 16 16M19 5Q26 12 19 19') +
    '"/></svg>';
  $('sound').title = silent ? 'Ton einschalten' : 'Ton ausschalten';
  $('sound').ariaLabel = $('sound').title;
  $('sound').setAttribute('aria-pressed', String(!silent));
  const check = $('opt-muted');
  if (check) check.checked = !silent;
}
function music(on) {
  if (on && !audio && !underwaterSound()) {
    enabled = false;
    muted = true;
    soundUI();
    $('sound').title = 'Audio in diesem Browser nicht verfügbar';
    return;
  }
  enabled = on;
  if (on && audio.state === 'suspended') audio.resume().catch(() => {});
  volumes();
  soundUI();
}
function toggleSound() {
  muted = !muted;
  if (!muted && !options.ambient && !options.effects) {
    options.ambient = defaultOptions.ambient;
    options.effects = defaultOptions.effects;
  }
  music(!muted);
  options.muted = muted;
  saveOptions();
  if (!muted) note(0, 0, 1, 0.75);
}
document.addEventListener('visibilitychange', () => {
  volumes();
  if (!document.hidden && enabled && audio?.state === 'suspended') audio.resume().catch(() => {});
});
