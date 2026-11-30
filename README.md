# ⚡ Vocaloid Denpa MG MV Skill (`vocaloid-denpa-mv`)

一套**超细心、手把手交互引导**的 **Agent Skill**：将粗线条手绘萌物/二次元角色，按照《强风大背头》《Mesmerizer》《Rabbit Hole》级别的**日系电波 Future Bass × 术力口（Vocaloid）高速动态图形（MG）PV** 全流程，从 0 到 1 制作成 **1080p 高密爆款 MV**——**不烧 AI 视频算力积分、角色 0 崩坏、每 3–5 秒换一个视觉世界、零拖沓、零长时间糊屏**！

> An ultra-thoughtful, hand-holding interactive Agent Skill for turning any cute 2D/hand-drawn character into a high-density **1080p Japanese Denpa / Vocaloid Kinetic-Typography & Motion-Graphics MV**: diagnoses your character's Visual DNA first, guides you gently through 7 checkpointed phases (4-color + 2-neon palette lock, 4 hero keyframes approval, beat-locked zero-seam single-cut audio editing, 6 Vocaloid kinetic typography styles, 9 dual-buffer creative transitions, 12fps boiling-line character animation, adaptive watermark & 3 ready-to-post launch captions) — all with zero `npm install`.

![Neon-Invert Chorus Drop](./assets/showcase_neon_drop.png)

---

## ✨ 为什么这套 Skill 特别好用 / Why This Skill Shines

- **超细心保姆级分步引导（绝不一口气甩 20 个问题）**：
  - 每次只问当前阶段最关键的 2–3 个小问题，每个选项都用大白话写清效果差异与推荐理由；
  - 凡涉及外部工具（生图、生曲、填词、水印），全部内置**贴心多分支**（Agent 内置工具直出 / 浏览器协助打开已登录 Suno / 一键导出 Midjourney·即梦·Suno 提示词 / 已有素材直通）；
  - 全流程设置 **4 道强制停顿审片门禁**（创作方向确认 → 4 张核心关键帧定妆 → 音频无痕剪辑确认 → 16 格分镜抽检确认），你点头满意再进入下一步！
- **沉淀真实 12 轮实战踩坑铁律（绝不犯新手错）**：
  - **视觉基因先行 + 4+2 绝对色盘**：90% 画面死锁角色原设 4 色，副歌 Drop 瞬间解锁 2 种高潮霓虹反相色（`#00F0FF` 电光青 + `#FF2E88` 荧光品红）与自动反相发光角色精灵；
  - **单刀无痕踩拍剪音频**：实测精确到 `0.01 BPM` 与小节相位，严禁生硬乱切多刀造成割裂感——60 秒爆款版最多 **1 处等功率交叉淡化（Equal-Power Crossfade）整拍拼接**；
  - **零长时间模糊铁律**：故障撕裂与 RGB 色散**只允许在刮盘/Drop 瞬间一闪而过（`0.12s–0.22s`）**，全片其余时间手绘黑线与文字 100% 锐利高清；
  - **14 幕 60 秒零重复高密视觉**：素描本橡皮擦开场钩子 → 爆裂反转 → 扫地机器人巡游 → 哥斯拉吃蛋糕 → 霓虹反相圆形频谱 → 3D 霓虹线框隧道 5 分身 → 旋转魔法阵 → 踢爆规则方块 → 3×3 九宫格波普墙 → 小恶魔拍翅 → 四爪扒开电影黑边 Wink 抛爱心 → CRT 关机收尾！
- **交付即发布**：支持无损直出**自适应深浅底色的描边水印**（绝不二次压制损画质），出片后顺手附赠 3 套不同平台风格（抖音/小红书、傲娇第一人称、B站术力口向）的发布文案。

| 素描本橡皮擦反差开场 | 锯齿喊叫贴纸爆裂反转 | 四爪扒开黑边 Wink 收尾 |
| :---: | :---: | :---: |
| ![Sketchbook Hook](./assets/showcase_sketchbook_hook.png) | ![Pop Starburst](./assets/showcase_pop_burst.png) | ![4th Wall Wink](./assets/showcase_4th_wall_wink.png) |

---

## 📦 安装使用 / Installation

将 `skills/vocaloid-denpa-mv` 复制到你的全局或项目 Agent Skills 目录即可：

- **Antigravity（全局）**：`~/.gemini/config/skills/vocaloid-denpa-mv/`
- **Antigravity（项目级）**：`<your-project>/.agents/skills/vocaloid-denpa-mv/`
- **Claude Code**：`~/.claude/skills/vocaloid-denpa-mv/`
- **Codex**：`~/.codex/skills/vocaloid-denpa-mv/`

安装完成后，把你的角色图发给 AI，并说：

> **“用 `vocaloid-denpa-mv` 帮我用这个角色做一条术力口风格的高燃电波 MV”**

AI 就会先替你拆解角色视觉基因、给出 3–4 个定制方向，再一步步温柔细致地陪你从关键帧、音乐、歌词、转场一路打磨到 1080p 成片！

---

## 🗂️ 仓库结构 / Repository Structure

```text
vocaloid-denpa-mv-skill/
├── README.md
├── LICENSE
├── assets/
│   ├── showcase_sketchbook_hook.png           # 素描本橡皮擦委屈反转钩子帧
│   ├── showcase_pop_burst.png                 # 锯齿漫画喊叫贴纸 + 放射线爆裂帧
│   ├── showcase_neon_drop.png                 # 副歌 Drop 黑白霓虹反相 + 实时频谱波形帧
│   └── showcase_4th_wall_wink.png             # 打破第四面墙四爪扒开黑边 Wink 收尾帧
└── skills/
    └── vocaloid-denpa-mv/
        ├── SKILL.md                           # 7 阶段超细心保姆级交互引导流程（含全链路分支与避坑铁律）
        ├── references/
        │   ├── creative-blueprint-guide.md    # 视觉基因诊断模板 + 4+2 色盘圣经 + 9 镜出图提示词库 + Suno 配方 + 3 套发布文案模板
        │   └── kinetic-fx-and-pacing.md       # 60 秒 14 幕高密分镜结构 + 6 种术力口动态文字 + 9 种双缓冲转场 + 单刀无痕音频规范
        └── scripts/
            ├── analyze_and_splice_audio.js    # 零依赖 CLI：0.01 精度 BPM 检测 + 24 频段 Goertzel 频谱 + 64 点实时波形 + 整拍等功率无痕音频剪辑
            ├── denpa_sprite_engine.js         # 浏览器模块：外边缘 BFS 去白底 + 自动霓虹反相精灵 + 12fps 沸腾线/果冻弹性/皇冠/小恶魔翅/Wink/扒框爪
            ├── vocaloid_mg_engine.js          # 浏览器模块：6 式术力口动态文字 + 9 种双缓冲转场 + 3D 隧道/魔法阵/九宫格 + 0.2s 微故障后处理 + 自适应水印 + CRT 关机
            └── render_denpa_mv.js             # 跨平台 Headless Chromium + FFmpeg 1080p 渲染器（--keyframes 审片与全片直出）
```

## 🛠️ 环境依赖 / Prerequisites

- **Node.js**（v18+，零 `npm install`）
- **FFmpeg**（自动检测 NVIDIA NVENC / Apple VideoToolbox / CPU `libx264`）
- **Chrome / Chromium**（Headless 渲染 1080p Canvas 帧流）

## 📄 License

MIT
