// ============================================================================
// Denpa / Vocaloid Character Sprite Engine (Browser Module)
// - Exterior-border BFS white-background cutout (keeps white body 100% opaque!)
// - Auto-generates Neon-Inverted Climax Sprite (white glow outlines + cyan/pink!)
// - 12fps Boiling-Line Wobble + Squash-and-Stretch Animator
// - Built-in expressive props: Tilted Crown, Flapping Devil Wings, Pixel Wink,
//   and 4th-Wall Chubby Paws Prying Open Cinema Black Bars!
// ============================================================================

window.DENPA_SPRITE = (function () {
  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  /**
   * Exterior-border BFS white removal preserving interior white character fur/body.
   */
  function makeCutout(img, targetSize = 760, whiteThresh = 236) {
    const scale = Math.min(1, targetSize / Math.max(img.width, img.height));
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    let hasAlpha = false;
    for (let i = 3; i < d.length; i += 40) {
      if (d[i] < 200) { hasAlpha = true; break; }
    }

    if (!hasAlpha) {
      const vis = new Uint8Array(w * h);
      const q = new Int32Array(w * h);
      let head = 0, tail = 0;

      function isBgWhite(id) {
        const p = id * 4;
        return d[p] > whiteThresh && d[p + 1] > whiteThresh && d[p + 2] > whiteThresh;
      }

      for (let x = 0; x < w; x++) {
        const tId = x, bId = (h - 1) * w + x;
        if (isBgWhite(tId)) { vis[tId] = 1; q[tail++] = tId; }
        if (isBgWhite(bId)) { vis[bId] = 1; q[tail++] = bId; }
      }
      for (let y = 1; y < h - 1; y++) {
        const lId = y * w, rId = y * w + (w - 1);
        if (isBgWhite(lId)) { vis[lId] = 1; q[tail++] = lId; }
        if (isBgWhite(rId)) { vis[rId] = 1; q[tail++] = rId; }
      }

      while (head < tail) {
        const id = q[head++];
        d[id * 4 + 3] = 0;
        const x = id % w, y = (id - x) / w;
        if (x > 0 && !vis[id - 1] && isBgWhite(id - 1)) { vis[id - 1] = 1; q[tail++] = id - 1; }
        if (x < w - 1 && !vis[id + 1] && isBgWhite(id + 1)) { vis[id + 1] = 1; q[tail++] = id + 1; }
        if (y > 0 && !vis[id - w] && isBgWhite(id - w)) { vis[id - w] = 1; q[tail++] = id - w; }
        if (y < h - 1 && !vis[id + w] && isBgWhite(id + w)) { vis[id + w] = 1; q[tail++] = id + w; }
      }

      // Soft 1px edge anti-alias feather
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const id = y * w + x;
          if (!vis[id] && (vis[id - 1] || vis[id + 1] || vis[id - w] || vis[id + w])) {
            const p = id * 4;
            if (d[p] > 210 && d[p + 1] > 210 && d[p + 2] > 210) d[p + 3] = 85;
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    // Tight crop centered cleanly inside a square canvas
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 30) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const cw = Math.max(8, maxX - minX + 1);
    const ch = Math.max(8, maxY - minY + 1);
    const side = Math.max(cw, ch) + 16;
    const out = document.createElement('canvas');
    out.width = side;
    out.height = side;
    out.getContext('2d').drawImage(c, minX, minY, cw, ch, (side - cw) / 2, (side - ch) / 2, cw, ch);
    return out;
  }

  /**
   * Auto-generate High-Contrast Neon-Invert Climax Twin from a clean sprite:
   * - Dark ink outlines -> Glowing Pure White
   * - Warm/pink accents -> Vivid Neon Magenta (#FF2484)
   * - Cool/blue accents -> Electric Cyan (#00F0FF)
   * - White body -> Deep Charcoal-Black (#121018)
   */
  function makeNeonSprite(cleanCanvas, opts = {}) {
    const neonA = opts.neonCyan || [0, 240, 255];
    const neonB = opts.neonPink || [255, 36, 132];
    const bodyDark = opts.bodyDark || [18, 16, 24];

    const w = cleanCanvas.width;
    const h = cleanCanvas.height;
    const dst = document.createElement('canvas');
    dst.width = w;
    dst.height = h;
    const sData = cleanCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    const dImg = dst.getContext('2d').createImageData(w, h);
    const d = dImg.data;

    for (let i = 0; i < sData.length; i += 4) {
      const r = sData[i], g = sData[i + 1], b = sData[i + 2], a = sData[i + 3];
      if (a < 20) { d[i + 3] = 0; continue; }
      if (r < 95 && g < 95 && b < 95) {
        d[i] = 255; d[i + 1] = 255; d[i + 2] = 255; d[i + 3] = a;
      } else if (r > 205 && b < 220 && r - g > 22) {
        d[i] = neonB[0]; d[i + 1] = neonB[1]; d[i + 2] = neonB[2]; d[i + 3] = a;
      } else if (b > 205 && r < 225 && b - r > 12) {
        d[i] = neonA[0]; d[i + 1] = neonA[1]; d[i + 2] = neonA[2]; d[i + 3] = a;
      } else {
        d[i] = bodyDark[0]; d[i + 1] = bodyDark[1]; d[i + 2] = bodyDark[2]; d[i + 3] = a;
      }
    }
    dst.getContext('2d').putImageData(dImg, 0, 0);
    return dst;
  }

  /**
   * Dual-framerate 12fps boiling-line + beat squash-and-stretch character animator.
   */
  function drawSprite(ctx, spr, cx, cy, size, t, bass = 0, opts = {}) {
    if (!spr || size <= 4) return;
    const {
      rot = 0,
      flipX = false,
      crown = false,
      wink = false,
      winkOffset = { x: 0.068, y: -0.044, w: 0.128, h: 0.088 },
      devilWings = false,
      sx = 1,
      sy = 1,
      pink = '#FFB5C0',
      pinkHot = '#FF488A',
      ink = '#101014',
    } = opts;

    const s12 = Math.floor(t * 12);
    const boilRot = (Math.sin(s12 * 3.9) * 1.9 * Math.PI) / 180;
    const fx = Math.max(0.05, sx) * (1 + bass * 0.13) * (flipX ? -1 : 1);
    const fy = Math.max(0.05, sy) * (1 - bass * 0.08);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rot * Math.PI) / 180 + boilRot);
    ctx.scale(fx, fy);

    // Flapping Little Devil Wings behind sprite
    if (devilWings) {
      const flap = (Math.sin(t * 22) * 18 * Math.PI) / 180;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * size * 0.27, -size * 0.04);
        ctx.rotate(side * ((-18 * Math.PI) / 180 + flap));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(side * size * 0.24, -size * 0.16);
        ctx.lineTo(side * size * 0.28, size * 0.04);
        ctx.lineTo(side * size * 0.18, size * 0.02);
        ctx.lineTo(side * size * 0.15, size * 0.12);
        ctx.lineTo(side * size * 0.06, size * 0.06);
        ctx.closePath();
        ctx.fillStyle = pinkHot;
        ctx.fill();
        ctx.lineWidth = Math.max(5, size * 0.018);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = ink;
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.drawImage(spr, -size * 0.5, -size * 0.5, size, size);

    // Tilted Hand-Drawn Paper Crown
    if (crown) {
      ctx.save();
      ctx.translate(size * 0.02, -size * 0.34);
      ctx.rotate((9 * Math.PI) / 180);
      const cw = size * 0.16, ch = size * 0.11;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.5, ch * 0.45);
      ctx.lineTo(-cw * 0.6, -ch * 0.45);
      ctx.lineTo(-cw * 0.2, 0);
      ctx.lineTo(0, -ch * 0.58);
      ctx.lineTo(cw * 0.2, 0);
      ctx.lineTo(cw * 0.6, -ch * 0.45);
      ctx.lineTo(cw * 0.5, ch * 0.45);
      ctx.closePath();
      ctx.fillStyle = pink;
      ctx.fill();
      ctx.lineWidth = Math.max(4, size * 0.015);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = ink;
      ctx.stroke();
      ctx.restore();
    }

    // Crisp Pixel-Aligned Cheeky Wink Overlay
    if (wink) {
      const ex = size * winkOffset.x;
      const ey = size * winkOffset.y;
      const ew = size * winkOffset.w;
      const eh = size * winkOffset.h;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(ex, ey, ew * 0.56, eh * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(6, size * 0.022);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ex + ew * 0.36, ey - eh * 0.30);
      ctx.lineTo(ex - ew * 0.30, ey + eh * 0.04);
      ctx.lineTo(ex + ew * 0.36, ey + eh * 0.36);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Draw 4 chubby cartoon paws gripping and prying open the top/bottom cinema black bars!
   */
  function drawFourthWallPaws(ctx, W, H, barH, opts = {}) {
    const fill = opts.white || '#FAFAFC';
    const ink = opts.ink || '#101014';

    function drawPaw(px, py, rotDeg) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((rotDeg * Math.PI) / 180);
      ctx.fillStyle = fill;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.ellipse(0, 0, 58, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (const [tx, ty] of [[-29, -37], [1, -43], [31, -37]]) {
        ctx.beginPath(); ctx.arc(tx, ty, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    drawPaw(W * 0.36, barH, 180);
    drawPaw(W * 0.64, barH, 180);
    drawPaw(W * 0.36, H - barH, 0);
    drawPaw(W * 0.64, H - barH, 0);
  }

  return { loadImage, makeCutout, makeNeonSprite, drawSprite, drawFourthWallPaws };
})();
