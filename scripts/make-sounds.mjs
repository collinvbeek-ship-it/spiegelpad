// Genereert de geluidseffecten als WAV-bestanden (geen externe assets of licenties nodig).
// Gebruik: node scripts/make-sounds.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const RATE = 44100;

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.max(-1, Math.min(1, s)) * 32767, i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

// Zachte toon met snelle aanzet en exponentieel uitsterven.
function tone(freq, dur, { vol = 0.4, decay = 8, harm = 0.25, delay = 0 } = {}) {
  const n = Math.floor((dur + delay) * RATE);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / RATE - delay;
    if (t < 0) continue;
    const env = Math.min(1, t * 400) * Math.exp(-t * decay);
    out[i] =
      vol * env * (Math.sin(2 * Math.PI * freq * t) + harm * Math.sin(2 * Math.PI * freq * 2 * t));
  }
  return out;
}

function mix(...tracks) {
  const n = Math.max(...tracks.map((t) => t.length));
  const out = new Float32Array(n);
  tracks.forEach((t) => t.forEach((v, i) => (out[i] += v)));
  return Array.from(out);
}

mkdirSync('assets/sounds', { recursive: true });

// Tik: korte, droge klik.
writeFileSync('assets/sounds/tap.wav', wav(mix(tone(1400, 0.06, { vol: 0.25, decay: 70 }), tone(700, 0.06, { vol: 0.15, decay: 60 }))));

// Doel geraakt: heldere ping.
writeFileSync('assets/sounds/lit.wav', wav(mix(tone(1318.5, 0.5, { vol: 0.25, decay: 9 }))));

// Opgelost: oplopend akkoord.
writeFileSync(
  'assets/sounds/win.wav',
  wav(
    mix(
      tone(523.25, 1.2, { vol: 0.22, decay: 3.5 }),
      tone(659.25, 1.1, { vol: 0.2, decay: 3.5, delay: 0.09 }),
      tone(783.99, 1.0, { vol: 0.2, decay: 3.5, delay: 0.18 }),
      tone(1046.5, 0.9, { vol: 0.18, decay: 3.5, delay: 0.27 }),
    ),
  ),
);

console.log('Geluiden gemaakt in assets/sounds/');
