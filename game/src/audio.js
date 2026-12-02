// Letterloom's sounds: tiny WebAudio blips, synthesised in the page, no files.
// Headless browsers have no audio device, so every call is guarded.
let ctx = null;
let muted = false;

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function blip(freq, seconds, type = 'sine', gain = 0.06) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
    osc.connect(amp).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  } catch {
    // Sound is garnish; a silent game is still a game.
  }
}

export const sfx = {
  tap() { blip(520, 0.07, 'triangle'); },
  weave() { blip(660, 0.1, 'sine'); setTimeout(() => blip(880, 0.14, 'sine'), 70); },
  combo() { blip(660, 0.1, 'sine'); setTimeout(() => blip(880, 0.1, 'sine'), 70); setTimeout(() => blip(1174, 0.18, 'sine'), 140); },
  bad() { blip(160, 0.18, 'sawtooth', 0.04); },
  shuffle() { blip(440, 0.06, 'triangle'); setTimeout(() => blip(550, 0.06, 'triangle'), 60); },
  toggleMute() {
    muted = !muted;
    return muted;
  },
};
