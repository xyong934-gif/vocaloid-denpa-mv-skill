// ============================================================================
// Vocaloid Denpa High-Density Motion-Graphics & Typography Engine (Browser Module)
// Native 1920x1080 Canvas 2D:
// - 6 Vocaloid Kinetic Typography Styles
// - 9 Dual-Buffer Creative Transitions (slash, glitch, star, flip, ink, checker, whip, zoom, shutter)
// - Audio-Reactive Spectrum, Waveform, 3D Neon Wireframe Tunnel, Magic Circle,
//   3x3 Pop Wall, Rule Blocks, CRT Power-Off Snap & Adaptive Watermark/HUD
// - Micro-Impact RGB Chroma Split + Glitch Tear (strictly short impact bursts!)
// ============================================================================

window.VOCALOID_MG = (function () {
  const W = 1920;
  const H = 1080;

  const PALETTE = {
    black: '#101014',
    white: '#FAFAFC',
    pastelA: '#CBE7F7',
    pastelADeep: '#58B9F5',
    pastelB: '#FFB5C0',
    pastelBHot: '#FF488A',
    neonA: '#00F0FF',
    neonB: '#FF2484',
    dark: '#0A0A12',
  };

  function setPalette(overrides) {
    Object.assign(PALETTE, overrides || {});
    return PALETTE;
  }

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOutBack = (t) => {
    const x = clamp01(t), c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const easeOutElastic = (t) => {
    const x = clamp01(t);
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeInOutCubic = (t) => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  const FONT_BOLD = '"Yu Gothic UI", "Noto Sans JP", "Noto Sans SC", "Microsoft YaHei", sans-serif';
  const FONT_ROUND = '"YouYuan", "Hiragino Maru Gothic ProN", "Noto Sans JP", "Microsoft YaHei", sans-serif';
  const FONT_LIGHT = '"Yu Gothic Light", "Noto Sans JP", "Noto Sans SC", sans-serif';
  const FONT_MONO = '"MS Gothic", "Consolas", monospace';

  // --------------------------------------------------------------------------
  // 1) SIX VOCALOID KINETIC TYPOGRAPHY STYLES
  // --------------------------------------------------------------------------
  function drawText(ctx, text, cx, cy, size, opts = {}) {
    if (!text || size <= 2) return;
    const {
      font = FONT_BOLD,
      fill = PALETTE.white,
      outerStroke = PALETTE.black,
      innerStroke = null,
      shadow = null,
      outerWidth = size * 0.22,
      angle = 0,
      sx = 1,
      sy = 1,
      alpha = 1,
      align = 'center',
    } = opts;
    if (alpha <= 0.02 || Math.abs(sx) < 0.04 || Math.abs(sy) < 0.04) return;

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.translate(cx, cy);
    if (angle) ctx.rotate((angle * Math.PI) / 180);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    ctx.font = `900 ${size}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    if (shadow && outerWidth > 0.5) {
      ctx.save();
      ctx.translate(outerWidth * 0.55, outerWidth * 0.65);
      ctx.lineWidth = outerWidth * 1.05;
      ctx.strokeStyle = shadow;
      ctx.strokeText(text, 0, 0);
      ctx.fillStyle = shadow;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }
    if (outerStroke && outerWidth > 0.5) {
      ctx.lineWidth = outerWidth;
      ctx.strokeStyle = outerStroke;
      ctx.strokeText(text, 0, 0);
    }
    if (innerStroke && outerWidth > 1) {
      ctx.lineWidth = outerWidth * 0.45;
      ctx.strokeStyle = innerStroke;
      ctx.strokeText(text, 0, 0);
    }
    ctx.fillStyle = fill;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawRibbonBanner(ctx, text, age, dur, cx, cy, opts = {}) {
    if (age < 0 || age > dur) return;
    const {
      angle = -3, size = 78, tapeFill = PALETTE.neonA, tapeBorder = PALETTE.white,
      txtFill = PALETTE.black, txtStroke = PALETTE.white, bass = 0,
    } = opts;
    const sc = Math.max(0.05, easeOutBack(age / 0.2) * (dur - age < 0.15 ? clamp01((dur - age) / 0.15) : 1));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.scale(sc, sc * (1 + bass * 0.08));
    const bw = Math.max(420, text.length * size * 1.02 + 130);
    const bh = size * 1.38;
    ctx.fillStyle = PALETTE.black;
    ctx.fillRect(-bw * 0.5 + 12, -bh * 0.5 + 12, bw, bh);
    ctx.fillStyle = tapeFill;
    ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
    ctx.strokeStyle = tapeBorder;
    ctx.lineWidth = 9;
    ctx.strokeRect(-bw * 0.5, -bh * 0.5, bw, bh);
    drawText(ctx, text, 0, 2, size, { fill: txtFill, outerStroke: txtStroke, outerWidth: size * 0.16 });
    ctx.restore();
  }

  function drawShoutSticker(ctx, text, age, dur, cx, cy, opts = {}) {
    if (age < 0 || age > dur) return;
    const {
      rx = 420, ry = 140, size = 104, bgFill = PALETTE.pastelBHot,
      txtFill = PALETTE.white, txtOut = PALETTE.black, rot = 0,
    } = opts;
    const sc = Math.max(0.05, easeOutElastic(age / 0.28) * (dur - age < 0.14 ? clamp01((dur - age) / 0.14) : 1));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.scale(sc, sc);

    function traceBurst(ox, oy) {
      ctx.beginPath();
      for (let i = 0; i < 36; i++) {
        const a = (i * Math.PI) / 18;
        const m = i % 2 === 0 ? 1 : 0.72;
        const px = ox + Math.cos(a) * rx * m;
        const py = oy + Math.sin(a) * ry * m;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    traceBurst(10, 12);
    ctx.fillStyle = PALETTE.black;
    ctx.fill();
    traceBurst(0, 0);
    ctx.fillStyle = bgFill;
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = PALETTE.black;
    ctx.stroke();

    drawText(ctx, text, 0, 3, size, {
      fill: txtFill, outerStroke: txtOut, innerStroke: PALETTE.white, shadow: PALETTE.black, outerWidth: size * 0.18,
    });
    ctx.restore();
  }

  function drawBgWatermark(ctx, word, t, opts = {}) {
    const { col = 'rgba(255,255,255,0.2)', size = 102, angle = 10, speed = 280, rows = 4 } = opts;
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.font = `900 ${size}px ${FONT_BOLD}`;
    ctx.fillStyle = col;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const line = `${word}   ${word}   ${word}   ${word}   ${word}`;
    const span = Math.max(200, size * word.length * 0.85);
    for (let r = -rows; r <= rows; r++) {
      const x = -1800 + ((t * speed * (r % 2 === 0 ? 1 : -1)) % span);
      ctx.fillText(line, x, r * size * 1.45);
    }
    ctx.restore();
  }

  function drawPosterLine(ctx, tokens, age, dur, cx, cy, opts = {}) {
    if (age < 0 || age > dur) return;
    const { baseSize = 88, outer = PALETTE.black, shadow = PALETTE.black, bass = 0, mode = 'bounce' } = opts;
    const fade = dur - age < 0.15 ? clamp01((dur - age) / 0.15) : 1;
    const widths = tokens.map((tk) => tk.txt.length * baseSize * (tk.scale || 1) * 0.9 + 16);
    const totalW = widths.reduce((a, b) => a + b, 0);
    let curX = cx - totalW * 0.5;

    tokens.forEach((tk, i) => {
      const ca = age - i * 0.07;
      const tx = curX + widths[i] * 0.5;
      curX += widths[i];
      if (ca < 0) return;
      const sc = Math.max(
        0.05,
        (mode === 'slam' ? 2.1 - 1.1 * easeOutCubic(ca / 0.13) : easeOutBack(ca / 0.2)) * (1 + bass * 0.12)
      );
      const dy = Math.sin(age * 11 + i * 1.3) * 10;
      const sz = baseSize * (tk.scale || 1);
      drawText(ctx, tk.txt, tx, cy + dy, sz, {
        fill: tk.col || PALETTE.white, outerStroke: outer, innerStroke: PALETTE.white, shadow,
        outerWidth: sz * 0.22, angle: tk.ang || 0, sx: sc, sy: sc, alpha: fade,
      });
    });
  }

  function drawPerChar(ctx, text, age, dur, cx, cy, opts = {}) {
    if (!text || age < 0 || age > dur) return;
    const {
      font = FONT_BOLD, size = 90, fill = PALETTE.white, outer = PALETTE.black,
      inner = PALETTE.pastelBHot, shadow = PALETTE.black, mode = 'bounce', bass = 0, baseAngle = 0,
    } = opts;
    const chars = Array.from(text);
    const n = chars.length;
    const step = size * 0.93;
    const totalW = (n - 1) * step;
    const fadeBase = dur - age < 0.15 ? clamp01((dur - age) / 0.15) : 1;

    ctx.save();
    ctx.translate(cx, cy);
    if (baseAngle) ctx.rotate((baseAngle * Math.PI) / 180);

    chars.forEach((ch, i) => {
      const ca = age - i * (mode === 'float' ? 0.055 : 0.024);
      if (ca < 0) return;
      const x = -totalW * 0.5 + i * step;
      let y = 0, sc = 1, ang = 0, cf = fill, fade = fadeBase;
      if (mode === 'bounce') {
        sc = easeOutBack(ca / 0.2) * (1 + bass * 0.11);
        y = Math.sin(age * 13 + i * 0.7) * 14;
        ang = Math.sin(age * 9 + i) * 7;
      } else if (mode === 'neon') {
        sc = easeOutElastic(ca / 0.28) * (1 + bass * 0.14);
        y = Math.sin(age * 15 + i * 0.8) * 18;
        ang = Math.cos(age * 11 + i) * 8;
        cf = i % 3 === 0 ? PALETTE.white : i % 3 === 1 ? PALETTE.neonA : PALETTE.neonB;
      } else if (mode === 'tumble') {
        const e = easeOutBack(ca / 0.24);
        y = (1 - e) * -210;
        ang = (1 - e) * (i % 2 === 0 ? -40 : 40);
      } else if (mode === 'slam') {
        sc = 2.4 - 1.4 * easeOutCubic(ca / 0.12);
      } else if (mode === 'float') {
        const e = easeOutCubic(ca / 0.45);
        y = (1 - e) * 26 + Math.sin(age * 2.5 + i * 0.5) * 5;
        fade *= e;
      }
      drawText(ctx, ch, x, y, size, {
        font, fill: cf, outerStroke: outer, innerStroke: inner, shadow,
        outerWidth: size * 0.22, angle: ang, sx: Math.max(0.05, sc), sy: Math.max(0.05, sc), alpha: fade,
      });
    });
    ctx.restore();
  }

  function drawTategaki(ctx, text, age, dur, x, startY, opts = {}) {
    if (age < 0 || age > dur) return;
    const { size = 88, fill = PALETTE.neonB, outer = PALETTE.black, inner = PALETTE.white, shake = 6 } = opts;
    const fade = dur - age < 0.15 ? clamp01((dur - age) / 0.15) : 1;
    Array.from(text).forEach((rawCh, i) => {
      const ca = age - i * 0.032;
      if (ca < 0) return;
      const e = Math.max(0.05, easeOutBack(ca / 0.15));
      const ch = rawCh === 'ー' ? '｜' : rawCh;
      drawText(ctx, ch, x + Math.sin(age * 55 + i * 7) * shake, startY + i * size * 1.04 + Math.cos(age * 48 + i) * shake, size, {
        fill, outerStroke: outer, innerStroke: inner, shadow: PALETTE.black, outerWidth: size * 0.24, sx: e, sy: e, alpha: fade,
      });
    });
  }

  // --------------------------------------------------------------------------
  // 2) AUDIO-REACTIVE SPECTRUM, WAVEFORM & PROCEDURAL MG SET-PIECES
  // --------------------------------------------------------------------------
  function drawLiveWaveform(ctx, waveRow, yCenter, amp, glowCol = PALETTE.neonB, coreCol = PALETTE.white) {
    if (!waveRow || !waveRow.length) return;
    const n = waveRow.length;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * W;
      const y = yCenter + waveRow[i] * amp;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.48; ctx.strokeStyle = glowCol; ctx.lineWidth = 18; ctx.stroke();
    ctx.globalAlpha = 1; ctx.strokeStyle = coreCol; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
  }

  function drawNeonSpectrum(ctx, bandsRow, cx, cy, radius, t) {
    if (!bandsRow) return;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < Math.min(24, bandsRow.length); i++) {
      const v = bandsRow[i] || 0;
      const ang = (i / 24) * Math.PI * 2 + t * 1.1;
      const len = 28 + v * 190;
      const x1 = cx + Math.cos(ang) * radius, y1 = cy + Math.sin(ang) * radius;
      const x2 = cx + Math.cos(ang) * (radius + len), y2 = cy + Math.sin(ang) * (radius + len);
      const col = i % 2 === 0 ? PALETTE.neonA : PALETTE.neonB;
      ctx.globalAlpha = 0.4; ctx.strokeStyle = col; ctx.lineWidth = 24;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawEdgeEq(ctx, bandsRow, dark = true) {
    if (!bandsRow) return;
    const bw = W / 24;
    ctx.save();
    ctx.globalAlpha = dark ? 0.72 : 0.5;
    for (let i = 0; i < 24; i++) {
      const bh = 18 + (bandsRow[i] || 0) * 165;
      ctx.fillStyle = dark
        ? (i % 2 === 0 ? PALETTE.neonA : PALETTE.neonB)
        : (i % 2 === 0 ? PALETTE.pastelADeep : PALETTE.pastelBHot);
      ctx.fillRect(i * bw + 6, H - bh, bw - 12, bh);
      ctx.fillRect((23 - i) * bw + 6, 0, bw - 12, bh * 0.55);
    }
    ctx.restore();
  }

  function drawSparkle(ctx, cx, cy, r, fill, stroke, rotDeg = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotDeg * Math.PI) / 180);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : r * 0.28;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(2, r * 0.14); ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }

  function drawPixelHeart(ctx, cx, cy, cell, fill, outline, rotDeg = 0) {
    const map = [' 11 11 ', '1111111', '1111111', ' 11111 ', '  111  ', '   1   '];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotDeg * Math.PI) / 180);
    const ox = -3.5 * cell, oy = -3 * cell;
    ctx.fillStyle = outline;
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 7; c++)
        if (map[r][c] === '1') ctx.fillRect(ox + c * cell - cell * 0.22, oy + r * cell - cell * 0.22, cell * 1.44, cell * 1.44);
    ctx.fillStyle = fill;
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 7; c++)
        if (map[r][c] === '1') ctx.fillRect(ox + c * cell, oy + r * cell, cell + 0.5, cell + 0.5);
    ctx.restore();
  }

  function drawNeonTunnel(ctx, t) {
    ctx.fillStyle = PALETTE.dark;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) {
      const z = ((i / 14) + t * 1.15) % 1;
      const sc = 0.06 + z * z * 2.1;
      ctx.save();
      ctx.globalAlpha = clamp01(z * 0.92);
      ctx.strokeStyle = i % 2 === 0 ? PALETTE.neonA : PALETTE.neonB;
      ctx.lineWidth = 2 + z * 7;
      ctx.strokeRect(W * 0.5 - W * sc * 0.5, H * 0.5 - H * sc * 0.5, W * sc, H * sc);
      ctx.restore();
    }
  }

  function drawMagicCircle(ctx, t, bKick = 0) {
    ctx.fillStyle = PALETTE.dark;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W * 0.5, H * 0.52);
    ctx.rotate((t * 62 * Math.PI) / 180);
    ctx.strokeStyle = PALETTE.neonA; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, 430, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 260, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = PALETTE.neonB; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 385, 0, Math.PI * 2); ctx.stroke();
    for (let tri = 0; tri < 2; tri++) {
      ctx.strokeStyle = tri === 0 ? PALETTE.neonA : PALETTE.neonB;
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a1 = (k * Math.PI * 2) / 3 + tri * Math.PI;
        const px = Math.cos(a1) * 385, py = Math.sin(a1) * 385;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI) / 8 + t * 2.2;
      drawSparkle(ctx, W * 0.5 + Math.cos(ang) * 440, H * 0.52 + Math.sin(ang) * 440, 22 + bKick * 18, i % 2 === 0 ? PALETTE.neonA : PALETTE.neonB, PALETTE.white, t * 170);
    }
  }

  function drawRuleBlocks(ctx, et, labels = ['常識', 'ルール', '早起き', '宿題', '残業', '我慢']) {
    labels.forEach((lbl, i) => {
      const ang = (i * Math.PI) / 3 + 0.4;
      const dist = 160 + et * et * 880 + et * 300;
      ctx.save();
      ctx.translate(W * 0.5 + Math.cos(ang) * dist, H * 0.5 + Math.sin(ang) * dist * 0.7);
      ctx.rotate(((et * 360 * (i % 2 === 0 ? 1 : -1) + i * 25) * Math.PI) / 180);
      ctx.fillStyle = PALETTE.black; ctx.fillRect(-125, -55, 250, 110);
      ctx.strokeStyle = PALETTE.pastelBHot; ctx.lineWidth = 8; ctx.strokeRect(-125, -55, 250, 110);
      drawText(ctx, lbl, 0, 2, 54, { fill: PALETTE.white, outerStroke: null, outerWidth: 0 });
      ctx.restore();
    });
  }

  function drawPopWall3x3(ctx, sprClean, sprNeon, t, beat, bInt, bass) {
    const cw = W / 3, ch = H / 3;
    const cols = [PALETTE.dark, PALETTE.neonB, PALETTE.neonA, PALETTE.white, PALETTE.dark, PALETTE.pastelB, PALETTE.pastelA, PALETTE.dark, PALETTE.neonB];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const bg = cols[(idx + bInt) % cols.length];
        ctx.fillStyle = bg; ctx.fillRect(c * cw, r * ch, cw, ch);
        ctx.strokeStyle = PALETTE.black; ctx.lineWidth = 8; ctx.strokeRect(c * cw, r * ch, cw, ch);
        const wave = Math.abs(Math.sin(beat * Math.PI + (r + c) * 0.55)) * 42;
        window.DENPA_SPRITE.drawSprite(
          ctx, bg === PALETTE.dark ? sprNeon : sprClean,
          c * cw + cw * 0.5, r * ch + ch * 0.54 - wave, 290, t + idx * 0.08, bass,
          { rot: idx % 2 === 0 ? 10 : -10, flipX: idx % 2 === 1, crown: idx === 4 }
        );
      }
    }
  }

  function drawCrtSnap(ctx, t, totalSec, dur = 0.38) {
    if (t <= totalSec - dur) return;
    const u = clamp01((t - (totalSec - dur)) / (dur * 0.84));
    const slit = Math.max(4, H * (1 - u * u));
    ctx.fillStyle = PALETTE.black;
    ctx.fillRect(0, 0, W, (H - slit) * 0.5);
    ctx.fillRect(0, H - (H - slit) * 0.5, W, (H - slit) * 0.5);
    if (u > 0.72) {
      const dw = W * Math.max(0, 1 - (u - 0.72) / 0.28);
      ctx.fillStyle = PALETTE.black; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = PALETTE.white; ctx.fillRect((W - dw) * 0.5, H * 0.5 - 4, dw, 8);
    }
  }

  // --------------------------------------------------------------------------
  // 3) NINE DUAL-BUFFER CREATIVE TRANSITIONS
  // --------------------------------------------------------------------------
  function compositeTransition(ctx, bufA, bufB, type, u) {
    const e = easeInOutCubic(u);
    if (type === 'slash') {
      ctx.drawImage(bufB, 0, 0);
      const slide = e * e * 1250;
      ctx.save(); ctx.translate(-slide, -slide * 0.4);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W * 0.35, H); ctx.lineTo(0, H); ctx.closePath();
      ctx.clip(); ctx.drawImage(bufA, 0, 0); ctx.restore();
      ctx.save(); ctx.translate(slide, slide * 0.4);
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W * 0.35, H); ctx.closePath();
      ctx.clip(); ctx.drawImage(bufA, 0, 0); ctx.restore();
      if (u < 0.75) {
        ctx.strokeStyle = PALETTE.neonB; ctx.lineWidth = (1 - u) * 52;
        ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * 0.35, H); ctx.stroke();
        ctx.strokeStyle = PALETTE.white; ctx.lineWidth = (1 - u) * 18;
        ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * 0.35, H); ctx.stroke();
      }
    } else if (type === 'glitch') {
      ctx.drawImage(bufB, 0, 0);
      const strips = 16, sh = H / strips;
      for (let i = 0; i < strips; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        const lu = clamp01((u - (i % 4) * 0.08) / 0.72);
        const dx = dir * lu * lu * (W + 150);
        ctx.drawImage(bufA, 0, i * sh, W, sh, dx, i * sh, W, sh);
        if (lu > 0.05 && lu < 0.85) {
          ctx.fillStyle = i % 2 === 0 ? PALETTE.neonA : PALETTE.neonB;
          ctx.globalAlpha = 0.7;
          ctx.fillRect(dx + (dir > 0 ? -36 : W), i * sh, 36, sh);
          ctx.globalAlpha = 1;
        }
      }
    } else if (type === 'star') {
      ctx.drawImage(bufA, 0, 0);
      const r = e * 2400, rot = e * Math.PI * 0.5;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + rot;
        const rad = i % 2 === 0 ? r : r * 0.42;
        const px = W * 0.5 + Math.cos(a) * rad, py = H * 0.5 + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.save(); ctx.clip(); ctx.drawImage(bufB, 0, 0); ctx.restore();
      ctx.strokeStyle = PALETTE.black; ctx.lineWidth = 26; ctx.stroke();
      ctx.strokeStyle = PALETTE.pastelBHot; ctx.lineWidth = 12; ctx.stroke();
      ctx.restore();
    } else if (type === 'flip') {
      ctx.fillStyle = PALETTE.black; ctx.fillRect(0, 0, W, H);
      const sx = u < 0.5 ? Math.max(0.02, 1 - u * 2) : Math.max(0.02, easeOutBack((u - 0.5) * 2));
      ctx.save(); ctx.translate(W * 0.5, H * 0.5); ctx.scale(sx, 1);
      ctx.drawImage(u < 0.5 ? bufA : bufB, -W * 0.5, -H * 0.5); ctx.restore();
    } else if (type === 'ink') {
      ctx.drawImage(bufA, 0, 0);
      const r1 = clamp01(u * 1.45) * 1400;
      const r2 = clamp01((u - 0.1) * 1.45) * 1400;
      const r3 = clamp01((u - 0.22) * 1.45) * 1400;
      if (r1 > 1) { ctx.fillStyle = PALETTE.black; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, r1, 0, Math.PI * 2); ctx.fill(); }
      if (r2 > 1) { ctx.fillStyle = PALETTE.neonB; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, r2, 0, Math.PI * 2); ctx.fill(); }
      if (r3 > 1) {
        ctx.save(); ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, r3, 0, Math.PI * 2);
        ctx.save(); ctx.clip(); ctx.drawImage(bufB, 0, 0); ctx.restore();
        ctx.strokeStyle = PALETTE.neonA; ctx.lineWidth = 18; ctx.stroke(); ctx.restore();
      }
    } else if (type === 'checker') {
      ctx.drawImage(bufA, 0, 0);
      const cols = 8, rows = 5, cw = W / cols, ch = H / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lu = clamp01((u - ((r + c) / 14) * 0.55) / 0.45);
          if (lu <= 0) continue;
          const sc = easeOutBack(lu), tw = cw * sc, th = ch * sc;
          ctx.drawImage(bufB, c * cw, r * ch, cw, ch, c * cw + (cw - tw) * 0.5, r * ch + (ch - th) * 0.5, tw, th);
        }
      }
    } else if (type === 'whip') {
      const dx = e * W;
      ctx.drawImage(bufA, -dx, 0);
      ctx.drawImage(bufB, W - dx, 0);
      ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.78;
      ctx.strokeStyle = PALETTE.white; ctx.lineWidth = 18;
      for (let i = 0; i < 14; i++) {
        ctx.beginPath(); ctx.moveTo(W - dx - 280, i * 82 + 20); ctx.lineTo(W - dx + 280, i * 82 + 20); ctx.stroke();
      }
      ctx.restore();
    } else if (type === 'zoom') {
      if (u < 0.5) {
        const sc = 1 + (u * 2) * (u * 2) * 1.9;
        ctx.save(); ctx.translate(W * 0.5, H * 0.5); ctx.scale(sc, sc); ctx.drawImage(bufA, -W * 0.5, -H * 0.5); ctx.restore();
        ctx.fillStyle = PALETTE.neonA; ctx.globalAlpha = u * 2 * 0.92; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      } else {
        const lu = (u - 0.5) * 2, sc = 2.1 - easeOutCubic(lu) * 1.1;
        ctx.save(); ctx.translate(W * 0.5, H * 0.5); ctx.scale(sc, sc); ctx.drawImage(bufB, -W * 0.5, -H * 0.5); ctx.restore();
        ctx.fillStyle = PALETTE.white; ctx.globalAlpha = (1 - lu) * 0.82; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      }
    } else {
      ctx.drawImage(u < 0.5 ? bufA : bufB, 0, 0);
      const bh = (u < 0.5 ? easeOutCubic(u * 2) : 1 - easeOutCubic((u - 0.5) * 2)) * (H * 0.52);
      ctx.fillStyle = PALETTE.black; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
    }
  }

  // --------------------------------------------------------------------------
  // 4) ADAPTIVE HUD, WATERMARK & MICRO-IMPACT POST-PROCESSING
  // --------------------------------------------------------------------------
  function drawGlobalHud(ctx, title, t, totalSec, dark = false) {
    const fg = dark ? PALETTE.white : PALETTE.black;
    const ac = dark ? PALETTE.neonB : PALETTE.pastelBHot;
    const ac2 = dark ? PALETTE.neonA : PALETTE.pastelADeep;

    ctx.save();
    ctx.fillStyle = dark ? 'rgba(10,10,18,0.72)' : 'rgba(250,250,252,0.86)';
    ctx.strokeStyle = fg; ctx.lineWidth = 3.5;
    ctx.font = `900 22px ${FONT_BOLD}`;
    const boxW = Math.max(360, ctx.measureText(title).width + 44);
    ctx.fillRect(32, 22, boxW, 44);
    ctx.strokeRect(32, 22, boxW, 44);
    ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(title, 48, 45);

    ctx.fillStyle = ac; ctx.globalAlpha = Math.sin(t * 8) > 0 ? 1 : 0.28;
    ctx.beginPath(); ctx.arc(W - 201, 42, 9, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    const mm = String(Math.floor(t / 60)).padStart(2, '0');
    const ss = String(Math.floor(t % 60)).padStart(2, '0');
    const cs = String(Math.floor((t * 100) % 100)).padStart(2, '0');
    ctx.font = `700 24px ${FONT_MONO}`; ctx.fillStyle = fg; ctx.textAlign = 'left';
    ctx.fillText(`${mm}:${ss}.${cs}`, W - 182, 44);

    const prog = clamp01(t / Math.max(0.1, totalSec));
    ctx.fillStyle = fg; ctx.globalAlpha = 0.35; ctx.fillRect(0, H - 8, W, 8);
    ctx.globalAlpha = 1;
    const gr = ctx.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, ac2); gr.addColorStop(1, ac);
    ctx.fillStyle = gr; ctx.fillRect(0, H - 8, W * prog, 8);
    ctx.restore();
  }

  function drawWatermark(ctx, handle, t, totalSec, onDark = false) {
    if (!handle || t > totalSec - 0.34) return;
    ctx.save();
    ctx.font = `900 32px ${FONT_BOLD}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = onDark ? 'rgba(12,12,18,0.65)' : 'rgba(255,255,255,0.78)';
    ctx.strokeText(handle, W - 44, H - 28);
    ctx.fillStyle = onDark ? 'rgba(255,255,255,0.82)' : 'rgba(24,24,30,0.78)';
    ctx.fillText(handle, W - 44, H - 28);
    ctx.restore();
  }

  /**
   * Apply crisp micro-impact RGB chroma split + tear ONLY during short bursts (0.12s-0.22s!).
   */
  function applyMicroImpactFx(imgData, chromaShiftPx = 0, scanlines = false, glitchTear = false, seed = 0) {
    if (chromaShiftPx <= 0 && !scanlines && !glitchTear) return imgData;
    const src = new Uint8ClampedArray(imgData.data);
    const dst = imgData.data;
    const stride = W * 4;
    for (let y = 0; y < H; y++) {
      const rowOff = y * stride;
      const tear = glitchTear && ((Math.floor(y / 36) + seed) % 7 === 0) ? (Math.floor(y / 36) % 2 === 0 ? 40 : -40) : 0;
      const dim = scanlines && (y & 3) === 0;
      for (let x = 0; x < W; x++) {
        let rx = x + chromaShiftPx + tear; if (rx < 0) rx = 0; else if (rx >= W) rx = W - 1;
        let gx = x + tear; if (gx < 0) gx = 0; else if (gx >= W) gx = W - 1;
        let bx = x - chromaShiftPx + tear; if (bx < 0) bx = 0; else if (bx >= W) bx = W - 1;
        const dp = rowOff + (x << 2);
        let r = src[rowOff + (rx << 2)];
        let g = src[rowOff + (gx << 2) + 1];
        let b = src[rowOff + (bx << 2) + 2];
        if (dim) { r = (r * 7) >> 3; g = (g * 7) >> 3; b = (b * 7) >> 3; }
        dst[dp] = r; dst[dp + 1] = g; dst[dp + 2] = b; dst[dp + 3] = 255;
      }
    }
    return imgData;
  }

  return {
    W, H, PALETTE, setPalette,
    FONT_BOLD, FONT_ROUND, FONT_LIGHT, FONT_MONO,
    clamp01, easeOutBack, easeOutElastic, easeOutCubic, easeInOutCubic,
    drawText, drawRibbonBanner, drawShoutSticker, drawBgWatermark, drawPosterLine, drawPerChar, drawTategaki,
    drawLiveWaveform, drawNeonSpectrum, drawEdgeEq, drawSparkle, drawPixelHeart,
    drawNeonTunnel, drawMagicCircle, drawRuleBlocks, drawPopWall3x3, drawCrtSnap,
    compositeTransition, drawGlobalHud, drawWatermark, applyMicroImpactFx,
  };
})();
