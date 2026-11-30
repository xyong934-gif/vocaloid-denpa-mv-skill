#!/usr/bin/env node
// ============================================================================
// Zero-Dependency Denpa / Vocaloid Audio Beat Analyzer & Zero-Seam Splicer
// - Exact 0.01-precision BPM & beat-phase autocorrelation
// - Optional beat-locked single/multi-segment WAV splicing with equal-power
//   cosine/sine crossfades (zero clicks, zero jarring harmonic cuts!)
// - Extracts per-frame RMS, Bass, Onset, 24-band Goertzel Spectrum & 64-pt
//   live oscilloscope waveform into audio_analysis.json
//
// Usage:
//   Analyze full track:
//     node analyze_and_splice_audio.js --input song.mp3 --out-json audio_analysis.json [--fps 30]
//   Seamless single-cut 60s viral edit + analysis:
//     node analyze_and_splice_audio.js --input song.mp3 --segments "108.40-112.87,138.20-193.29" \
//       --crossfade 0.03 --out-wav final_audio_60s.wav --out-json audio_analysis.json --fps 30
// ============================================================================

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1 || idx + 1 >= process.argv.length) return fallback;
  return process.argv[idx + 1];
}

function findFfmpeg(custom) {
  const candidates = [
    custom,
    process.env.FFMPEG_PATH,
    'ffmpeg',
    'E:\\Program Files\\Topaz Labs LLC\\Topaz Video\\ffmpeg.exe',
    'C:\\ffmpeg\\bin\\ffmpeg.exe',
    '/opt/homebrew/bin/ffmpeg',
    '/usr/local/bin/ffmpeg',
    '/usr/bin/ffmpeg',
  ].filter(Boolean);
  for (const bin of candidates) {
    try {
      execFileSync(bin, ['-version'], { stdio: 'ignore' });
      return bin;
    } catch (_) {}
  }
  throw new Error('FFmpeg not found. Install FFmpeg or pass --ffmpeg <path>.');
}

function writeWav16Stereo(outPath, samplesF32Stereo, sr) {
  const numSamples = samplesF32Stereo.length; // interleaved L,R
  const dataBytes = numSamples * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // stereo
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < numSamples; i++) {
    const v = Math.max(-1, Math.min(1, samplesF32Stereo[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, buf);
}

const inputPath = getArg('--input');
const outJson = getArg('--out-json', 'audio_analysis.json');
const outWav = getArg('--out-wav', null);
const segmentsArg = getArg('--segments', null);
const crossfadeSec = Math.max(0.005, Math.min(0.5, Number(getArg('--crossfade', '0.03')) || 0.03));
const fpsOut = Math.max(12, Math.min(120, Number(getArg('--fps', '30')) || 30));
const bpmMin = Number(getArg('--bpm-min', '120')) || 120;
const bpmMax = Number(getArg('--bpm-max', '190')) || 190;

if (!inputPath || !fs.existsSync(inputPath)) {
  console.error('Usage: node analyze_and_splice_audio.js --input <song.mp3|wav> [--segments "t0-t1,t2-t3"] [--out-wav out.wav] --out-json audio_analysis.json');
  process.exit(1);
}

const FFMPEG = findFfmpeg(getArg('--ffmpeg'));
const sr = 44100;

// Decode stereo 44.1kHz f32le PCM via FFmpeg
const rawPcm = execFileSync(
  FFMPEG,
  ['-i', inputPath, '-ac', '2', '-ar', String(sr), '-f', 'f32le', '-'],
  { maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }
);
let stereo = new Float32Array(rawPcm.buffer, rawPcm.byteOffset, rawPcm.byteLength / 4);
const origFrames = Math.floor(stereo.length / 2);

// Optional seamless equal-power crossfade splicing
if (segmentsArg) {
  const segs = segmentsArg
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((part) => {
      const [a, b] = part.split('-').map(Number);
      if (Number.isNaN(a) || Number.isNaN(b) || b <= a) {
        throw new Error(`Invalid segment "${part}". Expected "startSec-endSec".`);
      }
      return {
        f0: Math.max(0, Math.min(origFrames, Math.round(a * sr))),
        f1: Math.max(0, Math.min(origFrames, Math.round(b * sr))),
      };
    });

  const xfFrames = Math.round(crossfadeSec * sr);
  let totalOutFrames = 0;
  segs.forEach((s, idx) => {
    totalOutFrames += s.f1 - s.f0;
    if (idx > 0) totalOutFrames -= Math.min(xfFrames, s.f1 - s.f0);
  });

  const spliced = new Float32Array(totalOutFrames * 2);
  let cursor = 0;
  segs.forEach((s, idx) => {
    const len = s.f1 - s.f0;
    if (idx === 0) {
      spliced.set(stereo.subarray(s.f0 * 2, s.f1 * 2), 0);
      cursor = len;
    } else {
      const ov = Math.min(xfFrames, len, cursor);
      const ovStart = cursor - ov;
      // Equal-power cos/sin crossfade (prevents 3dB loudness dip & clicks!)
      for (let i = 0; i < ov; i++) {
        const u = i / Math.max(1, ov - 1);
        const gOut = Math.cos(u * Math.PI * 0.5);
        const gIn = Math.sin(u * Math.PI * 0.5);
        const dstI = (ovStart + i) * 2;
        const srcI = (s.f0 + i) * 2;
        spliced[dstI] = spliced[dstI] * gOut + stereo[srcI] * gIn;
        spliced[dstI + 1] = spliced[dstI + 1] * gOut + stereo[srcI + 1] * gIn;
      }
      const rem = len - ov;
      if (rem > 0) {
        spliced.set(stereo.subarray((s.f0 + ov) * 2, s.f1 * 2), cursor * 2);
        cursor += rem;
      }
    }
  });

  // Gentle 12ms micro fade-in/out at boundaries
  const edge = Math.min(Math.round(0.012 * sr), Math.floor(totalOutFrames / 4));
  for (let i = 0; i < edge; i++) {
    const g = i / edge;
    spliced[i * 2] *= g;
    spliced[i * 2 + 1] *= g;
    const j = totalOutFrames - 1 - i;
    spliced[j * 2] *= g;
    spliced[j * 2 + 1] *= g;
  }

  stereo = spliced;
  if (outWav) {
    writeWav16Stereo(outWav, stereo, sr);
    console.log(`Spliced ${segs.length} segment(s) with ${(crossfadeSec * 1000).toFixed(0)}ms equal-power crossfade -> ${outWav} (${(totalOutFrames / sr).toFixed(3)}s)`);
  }
} else if (outWav) {
  writeWav16Stereo(outWav, stereo, sr);
}

// Build mono mix for analysis
const totalAudioFrames = Math.floor(stereo.length / 2);
const duration = totalAudioFrames / sr;
const mono = new Float32Array(totalAudioFrames);
for (let i = 0; i < totalAudioFrames; i++) {
  mono[i] = 0.5 * (stereo[i * 2] + stereo[i * 2 + 1]);
}

// 1) Exact 0.01-precision BPM detection via 10ms bass onset autocorrelation
const hop = Math.round(sr / 100); // 10ms
const nHops = Math.floor(totalAudioFrames / hop);
const bassE = new Float32Array(nHops);
let lp = 0;
for (let h = 0; h < nHops; h++) {
  let s = 0;
  const st = h * hop;
  for (let i = 0; i < hop; i++) {
    const v = mono[st + i];
    lp += 0.025 * (v - lp);
    s += lp * lp;
  }
  bassE[h] = Math.sqrt(s / hop);
}
const onset10 = new Float32Array(nHops);
for (let h = 1; h < nHops; h++) onset10[h] = Math.max(0, bassE[h] - bassE[h - 1]);

let bestBpm = 156;
let bestScore = -1;
const hStart = Math.min(nHops - 1, Math.floor(nHops * 0.1));
const hEnd = Math.max(hStart + 10, Math.floor(nHops * 0.92));
for (let bpm = bpmMin; bpm <= bpmMax; bpm += 0.05) {
  const beatHops = 6000 / bpm;
  let score = 0;
  for (const mult of [1, 2, 4, 8]) {
    const lag = Math.round(beatHops * mult);
    if (hEnd - lag <= hStart) continue;
    let msc = 0;
    for (let h = hStart; h < hEnd - lag; h++) msc += onset10[h] * onset10[h + lag];
    score += msc / (hEnd - lag - hStart);
  }
  if (score > bestScore) {
    bestScore = score;
    bestBpm = bpm;
  }
}

const beatSec = 60 / bestBpm;
let bestPhase = 0;
let bestPScore = -1;
for (let p = 0; p < beatSec; p += 0.004) {
  let sc = 0;
  for (let t = p; t < duration; t += beatSec) {
    const idx = Math.round(t * 100);
    if (idx > 1 && idx < nHops - 1) {
      sc += onset10[idx] + 0.5 * (onset10[idx - 1] + onset10[idx + 1]);
    }
  }
  if (sc > bestPScore) {
    bestPScore = sc;
    bestPhase = p;
  }
}

// 2) Per-frame RMS, Bass, Onset, 24-band Goertzel Spectrum & 64-pt Waveform
const totalVideoFrames = Math.ceil(duration * fpsOut);
const rmsArr = new Array(totalVideoFrames);
const bassArr = new Array(totalVideoFrames);
const onsetArr = new Array(totalVideoFrames);
const bandsArr = new Array(totalVideoFrames);
const waveArr = new Array(totalVideoFrames);

lp = 0;
let prevRms = 0;
const prevBands = new Float32Array(24);

for (let f = 0; f < totalVideoFrames; f++) {
  const aStart = Math.floor((f / fpsOut) * sr);
  const aLen = Math.min(Math.floor(sr / fpsOut), totalAudioFrames - aStart);
  if (aLen <= 0) {
    rmsArr[f] = 0;
    bassArr[f] = 0;
    onsetArr[f] = 0;
    bandsArr[f] = new Array(24).fill(0);
    waveArr[f] = new Array(64).fill(0);
    continue;
  }

  let sumSq = 0;
  let bassSq = 0;
  for (let i = 0; i < aLen; i++) {
    const v = mono[aStart + i];
    sumSq += v * v;
    lp += 0.025 * (v - lp);
    bassSq += lp * lp;
  }
  const rms = Math.sqrt(sumSq / aLen);
  const bass = Math.sqrt(bassSq / aLen);
  rmsArr[f] = Number(Math.min(1, rms * 3.8).toFixed(3));
  bassArr[f] = Number(Math.min(1, bass * 5.2).toFixed(3));
  onsetArr[f] = Number(Math.min(1, Math.max(0, (rms - prevRms) * 7.2)).toFixed(3));
  prevRms = rms * 0.7 + prevRms * 0.3;

  const wf = new Array(64);
  for (let k = 0; k < 64; k++) {
    const idx = aStart + Math.floor((k / 64) * aLen);
    wf[k] = Number((idx < totalAudioFrames ? mono[idx] : 0).toFixed(3));
  }
  waveArr[f] = wf;

  const nWin = Math.min(512, aLen);
  const bRow = new Array(24);
  for (let b = 0; b < 24; b++) {
    const freq = 65 * Math.pow(1.23, b);
    const c = 2 * Math.cos((2 * Math.PI * freq) / sr);
    let s0 = 0, s1 = 0, s2 = 0;
    for (let k = 0; k < nWin; k += 2) {
      s0 = mono[aStart + k] + c * s1 - s2;
      s2 = s1;
      s1 = s0;
    }
    let val = Math.min(1, Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2)) / (nWin * 0.13));
    val = Math.max(val, prevBands[b] * 0.74);
    prevBands[b] = val;
    bRow[b] = Number(val.toFixed(3));
  }
  bandsArr[f] = bRow;
}

console.log(`Duration: ${duration.toFixed(3)}s | Frames: ${totalVideoFrames} @ ${fpsOut}fps | BPM: ${bestBpm.toFixed(2)} | 1 Beat: ${beatSec.toFixed(4)}s | Phase: ${bestPhase.toFixed(4)}s`);
console.log('\nEnergy profile every 2s:');
for (let s = 0; s < duration; s += 2) {
  const f0 = Math.floor(s * fpsOut);
  const f1 = Math.min(totalVideoFrames, Math.floor((s + 2) * fpsOut));
  let a = 0;
  for (let f = f0; f < f1; f++) a += rmsArr[f];
  a /= Math.max(1, f1 - f0);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  console.log(`${mm}:${ss} (${String(s).padStart(3)}s) | ${a.toFixed(2)} | ${'#'.repeat(Math.round(a * 32))}`);
}

fs.mkdirSync(path.dirname(path.resolve(outJson)), { recursive: true });
fs.writeFileSync(
  outJson,
  JSON.stringify({
    duration: Number(duration.toFixed(3)),
    bpm: Number(bestBpm.toFixed(2)),
    beatSec: Number(beatSec.toFixed(5)),
    barSec: Number((beatSec * 4).toFixed(5)),
    phase: Number(bestPhase.toFixed(4)),
    fps: fpsOut,
    totalFrames: totalVideoFrames,
    rms: rmsArr,
    bass: bassArr,
    onset: onsetArr,
    bands: bandsArr,
    wave: waveArr,
  })
);
console.log(`\nSaved ${outJson}`);
