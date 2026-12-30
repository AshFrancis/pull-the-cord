// Sounds are made in the browser, so there are no files to load.
export {};
let audio: AudioContext | undefined, hum: OscillatorNode | undefined;
// A phone only allows sound after a touch.
addEventListener("pointerdown", () => { audio ??= new AudioContext(); void audio.resume(); });

function tone(type: OscillatorType, pitch: number, volume: number) {
  const osc = audio!.createOscillator(), gain = audio!.createGain();
  osc.type = type;
  osc.frequency.value = pitch;
  gain.gain.value = volume;
  osc.connect(gain).connect(audio!.destination);
  return { osc, gain };
}
function play(type: OscillatorType, pitches: number[]) {
  if (!audio) return;
  pitches.forEach((pitch, i) => {
    const { osc, gain } = tone(type, pitch, 0.12);
    const at = audio!.currentTime + i * 0.11;
    gain.gain.setValueAtTime(0.12, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
    osc.start(at);
    osc.stop(at + 0.2);
  });
}

const d = document.body.dataset;
let wasLive = false, missed = false;
new MutationObserver(() => {
  const on = d.live === "1" && d.mag === "1";
  if (on && !hum && audio) {
    hum = tone("sawtooth", 90, 0.05).osc;
    hum.start();
  } else if (!on && hum) {
    hum.stop();
    hum = undefined;
  }
  if (d.miss && !missed) play("square", [180]);
  missed = Boolean(d.miss);
  if (wasLive && d.result === "caught") play("square", [392, 262, 131]);
  if (wasLive && d.result === "escaped") play("triangle", [523, 659, 784, 1047]);
  wasLive = d.live === "1";
}).observe(document.body, { attributes: true });
