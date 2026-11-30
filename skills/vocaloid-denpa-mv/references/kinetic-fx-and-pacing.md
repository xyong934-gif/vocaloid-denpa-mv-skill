# 60s Viral 14-Scene Pacing, 6 Vocaloid Typography Styles & 9 Dual-Buffer Transitions

## 1. The 60-Second Viral 14-Scene Blueprint (Zero Filler!)

Every `2.5s–6.0s` shifts to a brand-new visual world. Notice the **Cold-Open Hook** architecture — opening with the 4.5s emotional sketchbook twist hooks retention in the first 2 seconds and requires **only 1 seamless audio splice**!

| Scene | Time Window | Transition In | Visual World & Choreography |
|---|---|---|---|
| **S00** | `0.00–4.47s` | `none` | **Emotional Cold-Open Hook**: Sketchbook pencil eraser (`KF4`) slow zoom-in + drifting eraser crumbs + gentle floating light-weight lyrics (ensure ZERO overlap between line 1 & line 2!) |
| **S01** | `4.47–7.80s` | `glitch` (`0.22s`) | **Single 0.22s Scratch Impact → Crisp Pop-Art Beat Cards**: Immediately snap to 100% crisp unblurred manga-framed cards (`S01/S04/S05/KF3`) rotating on every beat + bottom stutter shout stickers (never blocking the face!) |
| **S02** | `7.80–10.22s` | `ink` (`0.32s`) | **Twist Reveal ("Just Kidding!!")**: Expanding concentric pop rings + 24 spinning radial rays + 16 exploding eraser shards + crowned boiling-line sprite + jagged starburst shout sticker |
| **S03** | `10.22–12.52s` | `slash` (`0.28s`) | **Roomba Emperor Drift (`KF3`)**: High-speed horizontal speed lines + tilted ribbon badge + mixed-scale poster line slamming at bottom |
| **S04** | `12.52–14.72s` | `whip` (`0.26s`) | **Kaiju Cake on Skyscrapers (`KF1`)**: Bass-kick earthquake shake + tumbling sparkles + slamming character-by-character lyric |
| **S05** | `14.72–16.77s` | `flip` (`0.26s`) | **Doomsday Button Hyper-Zoom Riser (`S05`)**: Accelerating zoom + dual vertical shaking `tategaki` hype text on left/right edges + swelling shout sticker → crisp white pre-drop flash |
| **S06** | `16.77–22.87s` | `zoom` (`0.34s`) | **CHORUS DROP (`KF2`)**: Brief `0.15s` chroma punch → crisp neon-invert drop + 24-band circular neon spectrum + live top waveform + slamming poster words & neon elastic bounce lyrics |
| **S07** | `22.87–28.97s` | `checker` (`0.34s`) | **3D Neon Wireframe Tunnel + 5-Clone Party Pyramid**: 14 zooming cyan/magenta tunnel frames + top/bottom edge EQ + center live waveform + 5 bouncing sprites (4 neon clones + 1 crowned hero!) |
| **S08** | `28.97–32.97s` | `star` (`0.32s`) | **Rotating Geometric Magic Circle (`魔法陣`)**: Spinning cyan/magenta hexagram rings + 16 orbiting beat-pulsing stars + crowned hero + poster line & tilted ribbon |
| **S09** | `32.97–35.57s` | `slash` (`0.30s`) | **Alarm Kick (`S02`) + Shattering Rule Blocks**: 6 tumbling black-and-pink rule blocks (*Logic, Rules, Early Wakeup, Homework, Overtime, Patience*) blasted outward radially |
| **S10** | `35.57–41.47s` | `flip` (`0.32s`) | **3×3 Kaleidoscope Pop Wall + Split-Panel Flash (`S03`)**: 9 cycling dark/neon/pastel cells with wave-bouncing sprites (auto-switching `sprNeon` on dark cells, `sprClean` on light cells) + 1s dramatic split-panel flash |
| **S11** | `41.47–46.07s` | `whip` (`0.30s`) | **Flapping Little Devil Wings Marshmallow Squish**: Hot-pink/pastel pop stage + scrolling diagonal giant background watermark + exaggerated squash-and-stretch sprite with procedurally flapping devil wings + floating pixel hearts |
| **S12** | `46.07–54.37s` | `shutter` (`0.34s`) | **4th-Wall Black Bars Pried Open + Pixel-Perfect Wink**: Cinema black bars close in (fake ending!) → 4 chubby cartoon paws slam onto the bars and pry them open → hero pops up & **Winks** shooting pixel hearts outward clear of the face! |
| **S13** | `54.37–59.56s` | `star` (`0.32s`) | **Victory Card + Cheeky Kiss ("Chu♡") + CRT Power-Off Snap**: Clean framed card, wink + giant elastic pixel heart off to the side → final `0.38s` classic horizontal white CRT slit power-off snap to black! |

---

## 2. Six Vocaloid Kinetic Typography Styles (`VOCALOID_MG`)

1. **`drawPosterLine`**: Array of `{ txt, scale, col, ang }` tokens with staggered `0.07s` pop-in, mixed font sizes & tilt angles, bass-kick scale bounce, triple-layer outline (`shadow` + `outerStroke` + `innerStroke` + `fill`).
2. **`drawShoutSticker`**: 36-vertex jagged manga starburst polygon with hard black offset shadow, `easeOutElastic` bounce entry, and high-contrast inner lyric.
3. **`drawRibbonBanner`**: Tilted tape/ribbon banner with hard offset block shadow, crisp border, and bass-reactive vertical stretch.
4. **`drawPerChar`**: Character-by-character choreography with 5 built-in modes:
   - `bounce` (sine wave bob + tilt + bass kick)
   - `neon` (elastic pop cycling White / Electric Cyan / Hot Magenta)
   - `tumble` (drop from above with alternating `±40°` spin)
   - `slam` (scale `2.4× → 1.0×` hard stamp)
   - `float` (soft poetic drift-up for sketchbook/quiet bridge)
5. **`drawTategaki`**: Vertical Japanese/Chinese hype text along left/right margins with high-frequency hype jitter (auto-converts `ー` → `｜`).
6. **`drawBgWatermark`**: Giant tilted scrolling multi-row pop-art marquee behind the character.

---

## 3. Nine Dual-Buffer Creative Transitions (`VOCALOID_MG.compositeTransition`)

Render outgoing scene to `bufA` and incoming scene to `bufB`, then blend with progress `u ∈ [0, 1]`:
1. **`slash`**: Diagonal blade splits `bufA` into two sliding halves with glowing hot-pink + white slash beam revealing `bufB`.
2. **`glitch`**: 16 alternating horizontal strips tear away left/right with neon cyan/magenta edge sparks.
3. **`star`**: Rotating 4-point star iris expands from center with thick black + hot-pink rim revealing `bufB`.
4. **`flip`**: 3D horizontal card flip (`scaleX: 1 → 0 → 1` with `easeOutBack`) swapping `bufA` to `bufB`.
5. **`ink`**: Triple concentric expanding circles (black → hot magenta → cyan-rimmed `bufB` clip).
6. **`checker`**: `8×5` diagonal wave of tiles flipping into `bufB` with elastic overshoot.
7. **`whip`**: High-speed horizontal whip pan with white speed-line bursts across the seam.
8. **`zoom`**: Rapid zoom-in into neon cyan flash (`u < 0.5`) → punchy zoom-out from white flash (`u >= 0.5`).
9. **`shutter`**: Cinema black shutter bars slam shut and snap open onto `bufB`.

---

## 4. Anti-Blur, Zero-Seam Audio & Adaptive Watermark Checklist

- **Audio Splicing**: Measure exact BPM first (`analyze_and_splice_audio.js`). Snap every cut point to an exact downbeat/bar boundary. Use `25–40ms` equal-power (`cos/sin`) crossfade. Prefer **at most 1 cut** for 60s edits.
- **Clarity Guard**: `chromaShiftPx > 0` and `glitchTear = true` may ONLY trigger during short `0.12s–0.22s` impact moments (e.g., record scratch or drop downbeat). Never apply prolonged blur over verses or lyrics.
- **Adaptive Watermark (`drawWatermark`)**: Detect whether the bottom-right corner sits on a dark scene OR on a bottom black cinema bar (`onDark = dark || inCinemaBars`). Use white fill + dark outline on dark regions, and charcoal fill + white outline on light regions; hide during the final `0.34s` CRT snap.
