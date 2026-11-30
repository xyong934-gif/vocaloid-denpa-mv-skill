#!/usr/bin/env node
// ============================================================================
// Cross-Platform Zero-Dependency 1080p Vocaloid Denpa MV Renderer
// Drives Headless Chromium -> streams batched 1920x1080 RGBA frames directly
// into FFmpeg (auto-detects h264_nvenc / h264_videotoolbox / libx264).
//
// Usage:
//   Preview 16-panel storyboard QA sheet:
//     node render_denpa_mv.js --workdir <dir> --audio <final.wav> --keyframes
//   Full 1080p lossless-frame MP4 render:
//     node render_denpa_mv.js --workdir <dir> --audio <final.wav> --output <out.mp4>
// ============================================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, execFileSync } = require('child_process');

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

function findChrome(custom) {
  const home = os.homedir();
  const candidates = [
    custom,
    process.env.CHROME_PATH,
    path.join(home, 'AppData', 'Local', 'ms-playwright', 'chromium-1140', 'chrome-win', 'chrome.exe'),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  const pwDir = path.join(home, 'AppData', 'Local', 'ms-playwright');
  if (fs.existsSync(pwDir)) {
    for (const d of fs.readdirSync(pwDir)) {
      const exe = path.join(pwDir, d, 'chrome-win', 'chrome.exe');
      if (fs.existsSync(exe)) return exe;
    }
  }
  throw new Error('Chrome/Chromium not found. Pass --chrome <path>.');
}

function pickEncoder(ffmpegBin, requested) {
  if (requested) return requested;
  try {
    const out = execFileSync(ffmpegBin, ['-hide_banner', '-encoders'], { encoding: 'utf8' });
    if (out.includes('h264_nvenc')) return 'h264_nvenc';
    if (process.platform === 'darwin' && out.includes('h264_videotoolbox')) return 'h264_videotoolbox';
  } catch (_) {}
  return 'libx264';
}

const workdir = path.resolve(getArg('--workdir', process.cwd()));
const audioPath = getArg('--audio');
const metaPath = path.resolve(getArg('--meta', path.join(workdir, 'audio_analysis.json')));
const outMp4 = path.resolve(getArg('--output', path.join(workdir, 'denpa_vocaloid_1080p_final.mp4')));
const outStoryboard = path.resolve(getArg('--storyboard', path.join(workdir, 'storyboard_16.png')));
const isKeyframes = process.argv.includes('--keyframes');

if (!fs.existsSync(metaPath)) {
  console.error(`Missing audio_analysis.json at ${metaPath}. Run analyze_and_splice_audio.js first.`);
  process.exit(1);
}
if (!isKeyframes && (!audioPath || !fs.existsSync(audioPath))) {
  console.error('Full render requires --audio <path/to/final_audio.wav|mp3>.');
  process.exit(1);
}

const CHROME = findChrome(getArg('--chrome'));
const FFMPEG = isKeyframes ? null : findFfmpeg(getArg('--ffmpeg'));
const audioMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
const totalFrames = Number(getArg('--frames')) || audioMeta.totalFrames;
const fps = audioMeta.fps || 30;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

let chrome = null;
let ffmpeg = null;
let framesWritten = 0;
const tStart = Date.now();

if (!isKeyframes) {
  const enc = pickEncoder(FFMPEG, getArg('--encoder'));
  const vArgs =
    enc === 'h264_nvenc'
      ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '17', '-b:v', '0']
      : enc === 'h264_videotoolbox'
      ? ['-c:v', 'h264_videotoolbox', '-q:v', '72']
      : ['-c:v', 'libx264', '-preset', 'medium', '-crf', '17'];

  console.log(`Rendering 1080p Vocaloid Denpa MV: ${totalFrames} frames (${audioMeta.duration.toFixed(2)}s @ ${fps}fps) via ${enc}`);
  fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  ffmpeg = spawn(
    FFMPEG,
    [
      '-y',
      '-f', 'rawvideo',
      '-pixel_format', 'rgba',
      '-video_size', '1920x1080',
      '-framerate', String(fps),
      '-i', 'pipe:0',
      '-i', audioPath,
      ...vArgs,
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '256k',
      '-movflags', '+faststart',
      '-shortest',
      outMp4,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] }
  );

  ffmpeg.stderr.on('data', (d) => {
    const s = d.toString();
    if (s.includes('Error') || s.includes('error')) process.stderr.write(s);
  });
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, 'http://127.0.0.1');

  if (urlObj.pathname === '/save_keyframes' && req.method === 'POST') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      fs.writeFileSync(outStoryboard, Buffer.concat(chunks));
      console.log(`Saved storyboard -> ${outStoryboard}`);
      res.end('ok');
      setTimeout(() => {
        if (chrome) chrome.kill();
        server.close();
        process.exit(0);
      }, 150);
    });
    return;
  }

  if (urlObj.pathname === '/frames' && req.method === 'POST') {
    const count = Number(urlObj.searchParams.get('count')) || 1;
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const ok = ffmpeg.stdin.write(Buffer.concat(chunks));
      framesWritten += count;
      if (framesWritten % 150 === 0 || framesWritten >= totalFrames) {
        const pct = ((framesWritten / totalFrames) * 100).toFixed(1);
        const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
        const fpsEff = (framesWritten / Math.max(0.1, (Date.now() - tStart) / 1000)).toFixed(1);
        console.log(`Progress: ${framesWritten}/${totalFrames} (${pct}%) | ${elapsed}s | ${fpsEff} fps`);
      }
      if (ok) res.end('ok');
      else ffmpeg.stdin.once('drain', () => res.end('ok'));
    });
    return;
  }

  if (urlObj.pathname === '/done' && req.method === 'POST') {
    res.end('ok');
    console.log('All frames streamed! Finalizing MP4...');
    ffmpeg.stdin.end();
    ffmpeg.on('close', (code) => {
      const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
      const sizeMB = fs.existsSync(outMp4) ? (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2) : 0;
      console.log(`FFmpeg finished (code ${code}) in ${elapsed}s -> ${outMp4} (${sizeMB} MB)`);
      if (chrome) chrome.kill();
      server.close();
      process.exit(code);
    });
    return;
  }

  const rel = urlObj.pathname === '/' ? 'render.html' : urlObj.pathname.replace(/^\/+/, '');
  const full = path.join(workdir, rel);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) {
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const query = isKeyframes ? 'mode=keyframes' : `mode=render&frames=${totalFrames}`;
  const targetUrl = `http://127.0.0.1:${port}/?${query}`;
  console.log('Renderer listening on', targetUrl);

  chrome = spawn(
    CHROME,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--window-size=1920,1080',
      '--user-data-dir=' + path.join(workdir, '.chrome_prof'),
      targetUrl,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );

  chrome.stderr.on('data', (d) => {
    const s = d.toString();
    if (s.includes('CONSOLE') || s.includes('Uncaught') || s.includes('SyntaxError')) {
      process.stderr.write(s);
    }
  });
});
