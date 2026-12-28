# MY GEOGRAPHY · Minecraft 1.21.10 风格主菜单交互复刻

> ## 创作声明
>
> **本软件由B站@几狐学制作，完全免费，坚决拒绝盗搬和二次收费，违者必究！**
>
> 作者：B站 **@几狐学**。本软件为免费分享作品，不向任何人收费；未经许可禁止盗搬、转载售卖、二次收费、冒充原作者或删除/篡改本声明。若你是付费购买的本软件，请立即向卖家维权。详见 [创作声明.md](创作声明.md)。

## 下载

[下载我的地理 v2.12.1 便携版（Windows，约 183MB）](https://github.com/Dinana-1/my-geography/releases/latest/download/my-geography-2.12.1-portable.zip)

打开 **`index.html`** 即可直接运行（双击、`file://` 均可，纯静态页面，无需自建服务器）。查看存档、继续作答、查看已交卷试卷等本地功能离线可用；**AI 出题、主观题批改和图片上传评分需要连接 DeepSeek**（通过下文自带的专用 AI 通道，使用 DeepSeek Harness 已登录的模型账号）。

> **Windows 桌面版（v2.12.1）**：本机已构建 **Electron 便携版**。双击桌面快捷方式 **`我的地理`**（经典 Minecraft 草方块图标）启动，程序位于 `C:\Users\laojun\Desktop\我的地理-便携版\我的地理.exe`。把桌面快捷方式拖进新的 DeepSeek 会话即可安装/启用 AI 通道；详见下文「Electron 便携版 · 我的地理」。

![主菜单预览](preview.png)

![创作声明（主界面底部可点击；选项页也有入口）](preview-creator.png)

![元旦当天：华哥从左侧缓缓滑入主界面](preview-newyear-huage.png)

![选项界面预览](preview-options.png)

![套题存档界面](preview-archive.png)

![我的题库：切换当前知识库与出题准则](preview-libraries.png)

![查看当前题库的出题原则与标准题组模板原文](preview-guidelines.png)

![生成新的套题（大学期末版，默认）](preview-builder.png)

![考研版组卷：无章节权重、5名解+7简答+2论述、自动配分](preview-builder-postgrad.png)

![生成套题时的 Minecraft 世界生成加载界面](preview-worldgen.png)

![章节权重与优先级权重](preview-weights.png)

![客观题答题界面](preview-exam-choice.png)

![填空题作答](preview-exam-fill.png)

![名词解释等主观题输入与拖入图片](preview-exam-term.png)

![考试成绩与逐题得分](preview-result.png)

![查看答卷与 AI 评语](preview-review.png)

![查看答卷中的知识库依据](preview-review-kb.png)

![未连接 AI 时的连接提示](preview-ai-connect.png)

## 这个复刻包含什么

主菜单在 **800 × 450** 的基准舞台上按参考截图逐像素排布，再按窗口大小等比缩放（16:9 等比居中，其它比例自动加黑边）。

- **Electron 便携版（v2.12.1）**：`我的地理.exe` 双击即用、无需安装；1280×720 窗口（F11 全屏）、经典草方块图标、标题「我的地理」。便携版根目录同时是合法的 DeepSeek 插件包，桌面快捷方式带 `--dsh-plugin-root` 参数和连接说明，拖进会话即可让 AI 安装本地 AI 通道。v2.10.0 起「生成新的套题」可调 **题库 / AI 混合比例**，默认 50% / 50%；v2.10.1 修复答卷/成绩界面鼠标滚轮；**v2.11.0 移除开场动画、题量自动配分（总分恒为 100）、生成套题改用 Minecraft 世界生成加载界面**；**v2.12.0 依据四份新 PDF 重构题库（12 章 709 锚点/练习题新题库/课后题参考），新增考研版出题模式**。
- **v2.12.0 题库重构与考研版（2026-12-28）**：以用户新给的四份 PDF 重构 Knowledge Base——《练习题及答案》并入并替换旧五套题库（新池 118 题：选择9/填空29/名解35/概念陈述45；无判断题、无论述题）；《名解汇总》+《重点整理》前150条提炼 199 条 HC 核心锚点，并逐条对比旧 113 条 must（keep 49/shorten 16/merge 26/downgrade 20/delete 2；48 条退出 must 层但保留 id 作 reading），新增第10章宗教与第12章21世纪议题（第12章另从课后题详解补7条；共206条HC）；《第3版课后题详解》整理68题只作论述/简答参考；新增 13 条 HP 练习题支撑锚点。最终 **12章709条**（must237 / reading333 / reference139）。生成面板新增 **出题模式**：默认 **大学期末版**（原章节权重、50/50题库混合、27题、120分钟）；可选 **考研版**（**无章节权重**、12章等权按章轮转全覆盖、5名解+7简答+2论述=14题、自动分值4.3/6.8–6.9/15.4（约21.5/47.7/30.8）、180分钟、全部AI新命题、不用精选池、concept显示简答题）。考研版考情来自 2026-12-28 实际检索的 8 校 2026 大纲 + 6 校 2023–2026 回忆线索/样题（26 来源见 `knowledge/libraries/human-geography/考研考情来源_2026.json`）。
- **开场动画（v2.11.0 已移除）**：不再播放以前的 GIF 开屏；`index.html` 中 `#splash-intro` 和预加载已删除，启动后直接进入主菜单（`window.__MC_SPLASH_DONE=true`，不再设置 `#screens.inert`）。旧 `assets/ui/splash-dinana.gif` 与 `preview-splash.png` 仅留作历史文件，不再加载或显示。
- **主界面背景音乐**：打开应用进入主界面后播放从用户视频提取的 BGM（已裁掉开头静音），循环播放并带淡入淡出；离开主界面即淡出停止，回来从头播放。选项页可开关（默认开）、调节音量，并在常规曲 / 元旦特辑之间切换；**1 月 1 日当天自动替换为元旦特辑**。详见下文「主界面背景音乐」。
- **元旦华哥**：**1 月 1 日当天**进入主界面后，华哥的透明抠图从**左侧用 3.4 秒缓慢滑入**，停在菜单按钮/标题后面（不挡点击）；离开主界面即隐藏，回到主界面或跨零点进入元旦会重新滑入。详见下文「元旦华哥」。
- **真实全景背景**：直接使用 1.21.10 的 `panorama_0..5.png` 六面体，通过 WebGL2 实时采样成立方体贴图；初始视角与截图一致（`yaw 0° / pitch -10° / FOV 85°`）。
  - 载入后先停留约 0.65 秒，然后开始极慢地自动环视。
  - 鼠标在背景空白处按住左右拖动，可以自由环视整片 360° 村庄全景。
- **AI 生成的 MY GEOGRAPHY 标题**：最上方原版 `MINECRAFT` 石头字已替换为 **MY GEOGRAPHY**（“我的地理”的英文）。由本机 ComfyUI + Illustrious-XL 用 img2img 在字形草图上重绘石质表面与裂痕，再用透明剪影裁切，仍保持原版 Minecraft 主标题的石块字气质；`JAVA EDITION` 副标题保留。生成参数、提示词、原始输出见 [`logo-ai/README.md`](logo-ai/README.md)。
- **像素级 UI**：AI 标题、官方 `edition.png` 副标题、实际按钮/滑块九宫格纹理、语言/无障碍图标；中间第三个按钮已按用户要求改为「我的题库」。
- **点阵字体**：不是普通系统字体。ASCII 与拉丁字符使用游戏自带的 `ascii.png` / `nonlatin_european.png` 位图字体，中文使用 Unifont 字库逐字光栅化；所有标签都在 Canvas 中渲染并带原版阴影偏移。为了能显示 AI 任意生成的中文，字体子集已扩展为完整常用 CJK（U+4E00–9FFF）及中文标点/符号区（约 2.3 万字形）。
- **闪烁标语**：默认显示截图里的 `See you next Friday or so!`，黄色 + 暗黄阴影、`-20°` 旋转与游戏同款的 1 Hz 脉动缩放。**点击标语**可以随机换一条（内置 450 条官方 splashes）。
- **按钮手感**：悬停/键盘聚焦时切换到高亮纹理，按下时下沉 2px 并有轻微压暗；点击播放游戏原版 `random/click.ogg` 声音（音量受主音量滑块影响）。

## 交互一览

| 位置 | 交互 |
| --- | --- |
| 背景 | 自动缓慢环绕；按住左右拖动可环视 |
| 闪烁标语 | 脉动动画；点击随机换一条 |
| 单人游戏 | 打开 **套题存档** 界面：上方显示已生成的套题存档，可进入、重做、交卷、删除，或点击「创造新的套题」打开组卷弹窗（详见下节） |
| 多人游戏 | 打开服务器列表界面；扫描省略号会循环动画，刷新可重启动画 |
| 我的题库（中间第 3 个按钮） | 打开 **我的题库** 界面：查看/切换当前知识库与出题准则，刷新题库，查看准则原文；详见下节 |
| 选项… | 打开选项界面（见下） |
| 退出游戏 | 0.55 秒淡出到黑屏「游戏已退出」，点击任意处或按任意键回到主菜单（浏览器页面不会真的关闭） |
| 语言图标（左下） | 打开语言列表，**简体中文 / English (US) 实时切换**整个界面；悬停显示「语言」提示框 |
| 无障碍图标（右下） | 打开辅助功能设置界面；悬停显示「辅助功能」提示框 |
| Tab / Shift+Tab | 浏览可聚焦控件，按钮获得高亮边框 |
| Enter / Space | 激活聚焦按钮 |
| Esc | 逐级返回；退出黑屏时任意键恢复 |

### 真正可操作的选项

**选项…** 中：

- `视场角` 滑块（30–110°）会 **实时改变背景全景的 WebGL FOV**；
- `渲染距离`、`主音量`、`主界面音乐` 滑块可拖动/点击/键盘方向键调节（Home/End/PageUp/PageDown 也行）；主界面音乐音量 = 主音量 × 主界面音乐音量；
- `图像品质` 在 流畅 / 高品质 / 极佳！ 之间循环；
- `粒子效果` 在 全部 / 少量 / 最少 之间循环；
- `视角摇晃`、`自动跳跃` 开关；
- `主界面音乐` 开关（开 / 关，默认开启，位于选项面板最后一行左侧）；关掉后回到主界面也不会播放；
- `音乐曲目` 按钮（常规 / 元旦特辑，位于最后一行右侧）；平时可循环切换，1 月 1 日当天自动使用元旦特辑（显示「今日自动」，当日点击会弹提示）；
- `语言…` 打开语言界面；`辅助功能设置…` 打开无障碍界面；
- 视频设置 / 按键控制目前是演示占位，点击显示提示；
- 除主界面音乐开关、音量与曲目外，其余选项状态在会话内保持（不写入本地存储，刷新恢复默认）。主界面音乐的开关、音量与曲目写入 `localStorage['my-geography.main-music.v1']`，刷新后保留。

**辅助功能设置** 中：

- 复述功能循环（关 / 全部 / 聊天 / 系统）；
- 隐藏式字幕开关；视角摇晃开关（与选项同步）；
- `菜单背景模糊程度` 滑块 **实时** 调节子界面背景的模糊半径；
- `全景图滚动速度` 滑块 **实时** 调节背景自动环绕速度（0% 停止，200% 加速）；
- 辅助功能指南为演示占位提示。

### 主界面背景音乐（v2.6.0 / v2.7.0 双曲目）

- **常规曲**：`assets/audio/main-menu-bgm.mp3` 由 `cc796789eadc125abc07f2783f51ceb1.mp4`（183.16 秒）提取。0–1.65 秒为数字静音、首个非零采样在 1.69065 秒，从 **1.68 秒**起裁剪；输出 **181.47 秒、48kHz、单声道、96kbps MP3**（2.18MB），首尾 0.8 秒淡入 / 1.5 秒淡出。
- **元旦特辑**：`assets/audio/main-menu-newyear-bgm.mp3` 由 `8bcca512aba367f7473b58559dab08f7.mp4`（198.01 秒）提取。0–0.596 秒为数字静音、最后非零采样在 197.57856 秒、其后到 197.99 秒为静音；裁成 **[0.58s, 197.58s]**，输出 **197.00 秒、48kHz、单声道、96kbps MP3**（2.36MB），同样首尾 0.8 秒淡入 / 1.5 秒淡出。`tools/build_main_menu_bgm.py` 可重建两首（不带参数重建两首，`newyear` 只重建元旦曲）。
- **元旦自动替换**：以浏览器本地日期为准，`month === 0 && date === 1` 时有效曲目固定为 `newyear`（不看 `musicTrack` 偏好、也不改写偏好）；其它日期按 `state.options.musicTrack`（默认 `normal`）。实测模拟 `2027-01-01`（`pref=normal`）启动后自动播放 197 秒元旦特辑；设为 1 月 2 日即恢复常规曲。选项页当天的「音乐曲目」按钮显示「元旦特辑（今日自动）」，点击只弹提示不切换；平时点击在常规曲 / 元旦特辑间循环，并立即切换音频源（两首 `<audio>` 都 `preload="auto"`）。跨年时开着应用也会自动换曲：每 20 秒检查日期 + `visibilitychange`，实测 2026-12-31 23:59:50 → 2027-01-01 00:00:05 后自动切到元旦特辑并从头播放。
- **何时播放**：当前屏幕是 `main`、未进入退出黑屏、`mainMusicOn=true` 且有效音量 > 0 时播放。从别的界面回到主界面、或退出黑屏回到主界面时，从 0 秒重头播放；v2.11.0 移除开屏后，启动直接开始。
- **离开即停**：`openScreen()` 切到 `singleplayer / multiplayer / libraries / options / language / accessibility / exam / exam-result` 等任何非 main 屏幕时，用 0.5 秒淡出后暂停并把 `currentTime` 归零；点击「退出游戏」进入黑屏时同样停止。切回 main 时重头播放。当前曲目对应的 `<audio loop>` 循环播放。
- **音量/开关**：选项页「主界面音乐：开/关」（`data-action="toggle-main-music"`，默认开）与「主界面音乐：N%」滑块；`audio.volume = (主音量/100) × (主界面音乐/100)`。开关、音量、`musicTrack` 都写入 `localStorage['my-geography.main-music.v1']`，本机刷新后仍生效。
- **自动播放被拦时**：若浏览器不允许无手势播放，`audio.play()` 被拒后会显示「浏览器限制了自动播放：点击页面任意位置即可开启主界面音乐。」；第一次点击/按键后自动开始（若那一击打开的是子界面，则回到主界面时开始）。
- **实现位置**：`app.js` 的 `mainMusicEls / effectiveMusicTrack / ensureMusicTrackSource / syncMainMenuMusic / isNewYearMusicDay`；`index.html` 的 `<audio id="main-music">` 与 `<audio id="main-music-newyear">`。`window.__MC.mainMusicState`、`musicTrack`、`loadedMusicTrack`、`mainMusic` 可调试。

![元旦当天的选项页：音乐曲目显示「元旦特辑（今日自动）」](preview-options-newyear.png)

### 元旦华哥（v2.8.0）

- **素材与抠图**：用户上传的 1158×832 截图先经本机 ComfyUI 0.46.0 + BiRefNet（`birefnet.safetensors`）做软 alpha 人像分割，再修掉截图顶部悬浮工具条压住的发顶（右侧头发镜像补纹理 + 平滑发冠轮廓）和左肩被绿叶遮挡处（轮廓补连续 + 衣料/花朵颜色 inpaint、清除残留绿色）；裁成 **965×805** 透明 PNG `assets/ui/newyear-huage.png`（722KB）。原图、蒙版、成品与详细处理记录在 [`newyear-huage/`](newyear-huage/README.md)。
- **出现规则**：只在本地日期为 **1 月 1 日**、当前屏幕为 `main`、未退出黑屏时显示；其它日期和子界面完全透明/不可见。
- **入场动画**：进入主界面后，`#newyear-huage` 从 `translateX(-112%)` 在 **3.4 秒**内按 `cubic-bezier(.18,.72,.22,1)` 缓慢滑到 `translateX(0)`，同时 0.9 秒淡入；初始顶边 y=144，高 306px，停在左侧 x≈-8..359。放在 `#screens` 下层（z-index 1），**不挡标题和任何按钮**，`pointer-events:none`。实测开屏刚结束时在屏幕左侧外（x≈-419，opacity 0），1.0s 时 x≈-73，2.1s 时 x≈-14，3.4s 后停在 x=-8、opacity 1。
- **重播/隐藏**：`openScreen()` 切到任何子界面（或退出黑屏）立即隐藏；回到 `main` 会重新从左侧滑入；`checkMainMusicDateRollover()` 每 20 秒 + `visibilitychange` 检查日期，跨零点变 1 月 1 日会自动出现，变 1 月 2 日会自动隐藏；也受 `prefers-reduced-motion` 的全站即时模式影响。`window.__MC.newYearGuestShown` / `newYearGuest` 可调试；预览图 `preview-newyear-huage.png`。

### Electron 便携版 · 我的地理（v2.12.1）

![Electron 桌面版实测主界面（1280×720 内容区，1920×1080 物理像素）](preview-electron.png)

- **成品位置**：桌面快捷方式 **`C:\Users\laojun\Desktop\我的地理.lnk`** → 桌面文件夹 `我的地理-便携版\我的地理.exe`（`C:\Users\laojun\Desktop\我的地理-便携版\`，约 400MB；工作区备份 `release\我的地理-便携版\`；另有可转移压缩包 `release\我的地理-便携版-2.12.1.zip`，约 182MB）。便携版根目录同时是完整 DSH 插件包（`package.json` `@local/my-geography-ai-channel@2.12.1`、`ai-channel/`、`knowledge/`、`assets/`、`js/`、`token.txt`）；Electron 本体在 `resources\app.asar`。
- **图标/名字**：快捷方式名 **`我的地理`**，图标为最经典的 Minecraft 草方块（[Minecraft Wiki: Grass_Block_JE7_BE6.png](https://minecraft.wiki/images/Grass_Block_JE7_BE6.png)，300×300 透明源图），已生成多尺寸 `assets/ui/app-icon.ico`（16–256px）与 `app-icon.png`；exe 也内嵌同一图标，窗口/任务栏/快捷方式一致。
- **窗口**：`electron/main.cjs` 创建 1280×720 内容区、最小 800×450、居中、隐藏菜单栏的窗口（标题「我的地理」，单实例锁）；`preload.cjs` 用 `contextBridge` 注入 `window.MC_DESKTOP`（`pluginRoot / portableRoot / exePath / shortcutPath / userData / appVersion`）。启用 `autoplay-policy=no-user-gesture-required`，保证开屏后背景音乐自动播放（实测 `paused=false, volume=0.7, duration=181.47`）；F11 切换全屏、Esc 退出全屏；外链交给系统浏览器；`page-title-updated` 阻止页面标题覆盖窗口标题。
- **AI 连接（拖快捷方式）**：快捷方式目标为 `...\我的地理.exe`，参数 `--dsh-plugin-root="C:\Users\laojun\Desktop\我的地理-便携版"`，Description 写明「拖此快捷方式到 DeepSeek 对话即可连接 AI…插件根目录/状态地址」，根目录另有 `连接AI说明-给DeepSeek.txt`。新会话里把 `我的地理.lnk` 拖入发送，AI 按说明把便携版根目录作为 DSH 插件组合包安装并启用即可；应用内的连接弹窗/拖拽卡片现在也指向 `pluginRoot`（便携版根目录，而不是 app.asar），并新增「或把桌面快捷方式“我的地理”拖进 DeepSeek」提示；`buildAIConnectPayload()` 里带上了快捷方式目标与 `--dsh-plugin-root` 说明。
- **数据位置**：Electron 用户数据在 `%APPDATA%\MyGeography`（音乐/音量/曲目设置、题库缓存、存档与图片都在这里）；和之前浏览器里的 `file://` localStorage **不是同一份**，旧浏览器数据不会自动迁入。
- **构建**：`electron/`（`main.cjs`、`preload.cjs`、`package.json`）、`tools/build_electron.mjs`（复制 `index.html/styles.css/app.js/js/assets/knowledge` + wrapper 到 stage，用 `@electron/packager@20.3.1` + Electron `45.8.2` win32-x64/asar 打包，自动把插件文件放到便携版根目录并写 `连接AI说明-给DeepSeek.txt` / `使用说明.txt`）、`tools/install_electron_desktop.ps1`（复制到桌面并创建 `我的地理.lnk`）。重新构建：`pnpm --dir electron install` → `node tools/build_electron.mjs` → `powershell -ExecutionPolicy Bypass -File tools/install_electron_desktop.ps1`。
- **实测**：从桌面快捷方式启动，窗口标题「我的地理」；页面 `inner=1280×721`、DPR 1.5，WebGL 全景/像素字/按钮正常；v2.11.0 无开屏，打开后背景音乐自动播放；`window.MC_DESKTOP.pluginRoot`、`exePath` 指向桌面便携版，`__MC.aiConnectPayload` 与 AI 弹窗的本地插件路径都显示桌面便携版根目录；`__MC.GeoAI.ensureConnected()` 返回 `connected:true`、`provider:deepseek-account`、`model:deepseek-flash`、`channelVersion:2.12.1`；无异常/console error。另核对快捷方式 `TargetPath`、`Arguments`、`IconLocation`、`Description` 均正确，exe 提取图标为草方块。v2.10.1 已修复答卷/成绩复阅界面滚轮滚动（见下）。

## 我的题库：可插拔知识库与出题准则

主界面中间从上到下第 3 个按钮是 **`我的题库`**。应用把“知识库 + 出题准则 + 题组模板”当作一个个可插拔的题库：点进去可以查看题库列表、点选切换**当前使用的题库**，也能直接打开查看该库的《出题原则》和《标准题组模板》原文。

![我的题库](preview-libraries.png)

- **初始自带** `human-geography`：2026-12-28 重构版《人文地理学（第三版）》知识库（**12 章、709 条锚点：must 237、reading 333、reference 139**；含206条HC核心精炼+13条HP练习题补充）＋《出题原则_用户提供_v2》＋《标准题组模板 v2》＋《考研版出题规范》＋课后题参考。文件在 [`knowledge/libraries/human-geography/`](knowledge/libraries/human-geography/)（原始 `人文地理学_复习` 未改动）。
- **切换只影响之后生成的卷子**：正在作答/已交卷的旧存档**不会消失、不会被改**；生成时用当前选中的题库，批改时用每条存档自己记录的那个题库（见下文“存档归属”）。切换后打开「生成新的套题」，顶部的题库名、锚点数、默认配分、章节数与默认权重都会变成新题库的。
- **题库状态持久化**：当前选中的题库缓存于 `localStorage` 的 `my-geography.libraries.v1`（含上次从服务同步的题库数据，供离线查看）；点「刷新题库」或刷新整页会从 AI 通道重新读取 `knowledge/libraries/`。
- 题库列表每行显示 `shortTitle`、锚点数/章节数、`当前使用`；右侧显示完整题名、简介、锚点/章节数、优先级分布、准则与模板文件名、版本与文件夹。如果有题库加载失败，底部会给出红色提示，其他题库不受影响。

### 新增题库：文件放进文件夹，刷新即出现

题库本体存放在应用内置的 [`knowledge/libraries/`](knowledge/libraries/README.md)（详细格式与字段说明见那里）：

1. 在 `knowledge/libraries/` 下新建一个文件夹（如 `organic-chemistry/`）；
2. 放入 `manifest.json`、出题准则 Markdown、题组模板 Markdown 和知识锚点 `*.jsonl`；可直接复制 [`knowledge/library-template/`](knowledge/library-template/README.md) 作为起点；
3. 回到应用刷新页面，或到「我的题库」点 **刷新题库** —— 新题库无需重启 DeepSeek Harness、无需改任何代码就会出现；
4. 点选它成为当前题库，再点「创造新的套题」即可用新库出题。

`ai-channel/index.js` 每次 `/api/libraries` 和生成/批改请求都会重新扫描 `knowledge/libraries/`（不缓存目录列表），所以新增、改名、删除题库都能在刷新后生效；遇到非法 JSON/缺字段/重复 id 的文件夹会单独标为加载失败并提示原因。

**每一份题库包含什么**：

| 组成部分 | 文件 / 字段 | 作用 |
| --- | --- | --- |
| 知识点锚点 | 任意 `*.jsonl`（每行 `{id, chapter, priority, text, …}`） | 命题、答案、评分要点的唯一知识边界；`priority` 为 `must` / `reading` / `reference` |
| 出题准则 | `guidelines.md` 或 manifest 的 `principles` 指定的 Markdown | 会与题库一起送入 AI 出题提示；界面「查看出题准则与模板」可原文查看 |
| 题组模板 | `template.md` 或 `templateFile` 指定的 Markdown，加 manifest 的 `template` 数值 | 默认题量/每题分值、限时、章节、论述主题和权重；可在组卷界面调整，总分固定校验 100 |
| 章节与权重 | `chapters[]`（章名/重点标记/`defaultWeight`）、`priorityWeights` | 重点章/必背条目抽得更多；权重只影响抽题概率，不改分值/评分 |
| 论述主题 | `essayReferenceChapters`、`essayThemes[]` | 当前库的“综合章节”（人文地理为第 11、12 章）和需要用 `web.search` 联网核实的国家战略主题（共9个主题） |

`manifest.json`、`entries` 的完整字段、最小示例和约束见 [`knowledge/libraries/README.md`](knowledge/libraries/README.md)；可复制的空白模板见 [`knowledge/library-template/`](knowledge/library-template/)。若要更新初始自带的人文地理库，目录内已有 [`tools/sync_human_geo_kb.py`](tools/sync_human_geo_kb.py) 用来重建 `manifest.json` 与离线浏览包 `js/human-geo-kb.js`（其他新增题库不需要运行它）。

**初始自带的人文地理库文件**：

| 应用内文件（均在 `knowledge/libraries/human-geography/`） | 内容 |
| --- | --- |
| [`出题原则_用户提供_v1.md`](knowledge/libraries/human-geography/出题原则_用户提供_v1.md) | 知识边界、挖空限制、A/B/C 题型、论述题样例、100 分制与"论述题分值略多"、章节/优先级权重 |
| [`标准题组模板_v1.md`](knowledge/libraries/human-geography/标准题组模板_v1.md) | A 类（选择/判断/填空）＋B 类（名词解释/概念陈述）＋C 类（论述）；默认 A30+B30+C40；权重与字段约定 |
| [`00_范围与进度.md`](knowledge/libraries/human-geography/00_范围与进度.md) | 重点章（1/2/3/4/6/7/11）与轻量章、各章整理范围 |
| [`AI版/`](knowledge/libraries/human-geography/AI版/) | 11 个章节 JSONL：**490 条知识锚点**，稳定 `id / chapter / topic / kind / priority / text` |
| [`manifest.json`](knowledge/libraries/human-geography/manifest.json) | 程序读取的章节、默认模板、默认权重、7 个论述题国家战略主题（含联网检索词） |

### 存档归属：旧卷不丢，批改永远用“它自己的库”

- 新生成的存档除题目与 `reference_ids` 外，还记录 `library_id`、`library_title`、`library_version` 和 `library_snapshot`。快照只保存该卷实际引用到的锚点原文、章节标题、准则/模板文件名，不复制整库。
- 进入成绩/答卷页时，右上角显示 `题库：<shortTitle>`；查看知识依据时优先从该存档的 `library_snapshot` 取条目。交卷请求会把该存档的 `libraryId` 和 `librarySnapshot` 一起发给 AI 通道。
- 因此**在「我的题库」切到另一个库，再回旧存档批改/复阅**，用的仍是旧存档对应的库；即使那个题库文件夹后来被改名或移走，有快照的新存档仍可显示依据并批改。没有快照的历史存档会回退到它生成时的内置人文地理库（`library_id = human-geography-v1`）。
- 旧三类题（`choice` 2 分 / `short` 5 分 / `essay` 10 分）和更早的 4 板块本地题库、以及加入多题库之前的六类卷都会自动迁移：缺 `library_id` 的旧卷默认归入内置人文地理库、保留原答案/得分/图片；已交卷的旧卷无需重新批改也会按原成绩显示。`js/exam-bank.js` 仅用于旧存档兼容与旧模块名，不再用于新组卷。
- 注意：**重新生成/重做**旧存档会用当前选中的题库出新题；若要保留旧卷，请不要点「重做」。

### 规范在软件里怎么落地（不是只写在文档里）

- **抽题只从当前题库取**：后端按当前题库的「章节权重 × 优先级权重」做带权无放回抽题，确定每道题的锚点；只把本次涉及的锚点、同主题上下文、填空 `must` 候选池和论述题主题章节的条目检索出来发给模型，不把整本 709 条无脑塞给 AI。当前题库的《出题原则 v2》《标准题组模板 v2》（考研版另加《考研版出题规范》）与按章裁剪的课后题参考也会进入生成提示，模型被要求不得用题库外内容补知识点。
- **每题带 `reference_ids`**：题干、客观题答案/解析、主观题评分要点都必须由引用锚点支持；服务端逐题校验 id 存在、`primary_priority` 与锚点优先档一致、填空只能来自 `priority=must` 候选、论述题必须含该库的综合章节（如人文地理第 11 章）和主题对应的前序章节。保存的题目只存 `reference_ids`、`gradingCriteria` 等，不复制知识库原文充数；答卷复习时再按 id（或存档快照）回查知识库原句。
- **A 类客观题**：选择题 4 选 1、判断题 true/false、填空题 1–2 个 `____` 空；全部**本地、确定、按既定答案判分**。填空题只允许从 `must` 中选择且由 AI 逐条判断是否适合严格挖空（不是把所有 `must` 都挖空）；若当前题库填空题候选 `must` 不足，生成会明确报错。
- **不配图约束（v2.1.2 修复）**：本应用不显示任何插图或表格，所有题目的题干、选项、填空提示、答题要求、解析、评分要点必须**完全文字自足**。出题提示词明确禁止“如图 / 图中 / 下图 / 上图 / 图1 / 下表 / 上表 / 表中 / 见表 / 读图”等指代；服务端还会在生成校验中扫描这些字段，命中就判该次生成为不合格并带原因重试。修复前生成的旧存档若含这类无图引用，页面刷新时会把常见的“图中 / 如图 / 下图为”等指代自动移除（例如把“图中中轴左侧通常表示____”改为“中轴左侧通常表示____”）；更复杂的旧题建议重新生成。
- **直问核心 & 图示/矩阵类锚点排除（v2.2.0）**：按用户“不要考依赖图表的题；除论述题外所有题直接考核心定义结论”的要求，出题提示词新增第 9 条“直问核心重点｜除论述题外”：非论述题必须直接考锚点的核心定义、核心结论、关键分类或核心特征，不用无关情景包装、不从举例/修饰语/边角细节出偏题；填空题只挖 1–12 字核心术语/关键词/结论。抽题时会自动排除带图示/矩阵特征的锚点（当前人文地理库 5 条：HG01-01-001～004 的地理视角矩阵坐标与 HG04-05-001 的人口金字塔中轴/横条），5 套候选稿的主锚点、填空候选与检索上下文都不含这 5 条。
- **B 类主观题**：名词解释、概念陈述不要求逐字复述；按核心意思与要点给分，`gradingCriteria` 2–5 条。**v2.3.1 题面提示**：题干下方显示“作答提示：可从 N 个方面作答”，N 取该题 `gradingCriteria` 的条数；评分要点按“方面”归并，每条对应一个可作答方面。提示只给方面数，不泄露要点或答案；答题界面与 Word 审题稿均显示。
- **C 类论述题**：按 `结合真实国家战略/观念 + 教材中前面章节知识（并参考综合章节）+ 论述 + 可结合实例` 的样式；每次先通过 DeepSeek Harness 的 `web.search` **联网检索真实政策材料**（官方来源优先，失败会重试/报错 503 `WEB_UNAVAILABLE`，不臆造），再生成题干；国家战略材料只用于核对政策表述，不作为知识库外课程内容。人文地理库默认 7 个主题：粮食安全与大食物观、双碳与生态文明、乡村振兴与城乡融合、新型城镇化、区域协调发展、积极应对人口老龄化、共建“一带一路”与人类命运共同体。
- **标准模板 v1（v2.11.0 起自动配分）**：默认 `选择题10 + 判断题5 + 填空题5 + 名词解释4 + 概念陈述2 + 论述题1` 仍是 `A30 / B30 / C40`；现在只需改**题量**，每题分值自动算：以模板每题分值作权重（选择/判断/填空 1.5、名词解释/概念陈述 5、论述 40），按 `Σ题量×权重` 归一化到 **100 分**；若权重除不尽，用最大余数法逐题按 0.1 分微调（例如某类显示 `1–1.1`），保证 `Σ每题得分=100.0`。章节权重和优先级权重仍可在「权重与规范」里逐章调整（v2.3.0 按用户要求：`must=9 / reading=2 / reference=1`，必背权重档占 75%）；权重只影响抽中概率，不改分值、不计入评分。生成存档的 `generation` 中保留 `seed / type_allocation / chapter_weights / priority_weights / web_research / slot_plan` 与 `guideline_files`。
- **分数线与赋分**：整套固定 100 分；主观题由 AI 按对应题库依据与评分要点给分，**支持 0.1 分**；客观题本地判分，填空题按空给分；自动配分保留“论述高、选填低”的相对权重（默认论述每题 40 分，是选择题 1.5 分的约 27 倍）。旧接口只传 `perScore` 的调用方式仍兼容。
- **英语界面/英文题库**：题库名称、章节名和准则正文可以自定义；英语界面下题库条目/模板原文照常随当前库使用（设计为中文课程资料；若要做纯英文题库，请把 `text`、准则/模板与题干方向写成英文）。

以下截图中的三道主观题评分都来自真实运行：例如名词解释题作答后被判 16/16，并明确引用了知识库条目 `HG02-01-008`；论述题按积极应对人口老龄化国家战略出题，联网检索到政府/部委来源并显示在答卷底部。

另外用临时放入 `knowledge/libraries/` 的物理测试题库验证过完整多题库链路：刷新后出现第 2 个题库 → 点选切换 → 组卷顶部/章节权重/生成题干切到物理库 → 生成存档写入 `demo-physics-v1` → 切回人文地理后，该物理存档仍用物理快照批改并得 100/100、答卷显示物理条目依据；临时测试库已移除，交付时只保留初始人文地理题库。

### 2026-12-28 题库重构：练习题新题库、核心知识点与课后题参考

- **旧五套已删除**：旧精选池 130 题及 `review/geography_5sets/`、旧五套审题稿等已从当前交付移除；旧 v1/v2 候选稿只存在于 git 历史，不再用于组卷。
- **练习题 PDF 新题库**：`curated_pool.json` 改为从《人文地理学》练习题及答案 PDF **有明确答案**的题整理：**118 题 = 选择题9 + 填空题29 + 名词解释35 + 概念陈述45**；无判断题、无论述题（PDF 没有就不硬造）。跳过 14 题：多选 5、填空缺空/答案错位 3、无答案/答“略”6。118 题全部映射到锚点（106 个不同锚点，其中 HC 62 链接 / HG 110 / HP 15）；每题的 PDF 页码、行号、原题号、审核标记见 `review/v2.12_题库重构/`。无答案的问答/分析/考研提高部分另存 `practice_short_answers_ref.json`，不当作可自动判分题。
- **核心知识点（名解汇总 + 重点整理）**：从《重点整理》前150条与《名解汇总》提炼 **206 条 HC 核心锚点**（must 172 / reading 34）：199 条来自重点/名解，另7条由《第3版课后题详解》第12章补入（环境公平、网络连接、全球化效应等）。整章补建 **第10章 宗教地理与宗教景观**、**第12章 人文地理学关注的21世纪议题**；原第10章“行政区域基本概念（网络补充）”27 条并入第11章（`HG10S-*` id 保留）。《重点整理》#151 起“区域分析与规划（崔功豪）”属另一门课，未并入；原文 20→31 跳号缺失未补。
- **旧 must 逐条对比**：113 条旧 must → keep 49 / shorten 16 / merge 26 / downgrade 20 / delete 2；48 条退出 must 层（26 由 HC 接替、20 降 reading、2 重复条降 reading 保留 id）。旧 `HG02-07-001`–`007` 等 102–185 字长解释降 reading，must 改用40–75字 HC 精简条；16 条 old must 压缩（最长 HG01-05-013 从208→82字）。最终 **709 条（must 237 / reading 333 / reference 139）**；另补 13 条 HP（reference，来自练习题答案，支撑无锚点的旧版练习题）。详细冲突/取舍见 `knowledge/libraries/human-geography/核心知识点对比报告_2026-12-28.md`、`核心知识点来源冲突_2026-12-28.md`、`核心知识点_精炼版_2026-12-28.md`。
- **课后题详解参考**：`reference_qa.json` 整理12章68题（6题原答略），`课后题参考_2026-12-28.md` 按章压缩；生成时按蓝图章节注入，**只参考设问方式/答题层次/理论展开，不是知识边界或标准答案**；禁止照抄，所有得分点仍由本卷锚点支持。
- **专业考情来源**：8 校 2026/最新大纲（北联大、湖北师大、辽宁师大、贵州师大、福建师大、东北师大、海南师大、浙江师大）与辽宁师大 2025/2026、东北师大 2026、河南大学 2023 等第三方回忆线索，共 26 条；**无官方原卷**，微信正文被验证码拦截，回忆题只来自搜索摘要，不能宣称官方真题；准确来源与证据等级见 `考研考情参考_2026.md` / `考研考情来源_2026.json`。

## 套题存档与模拟考试（入口：单人游戏）

「单人游戏」现在打开的是 **MY GEOGRAPHY 套题存档**。右上角实时显示 `AI 已连接` / `AI 未连接`。

### 存档列表与操作

- **存档列表**：上方深色面板按“最新生成在最上”显示存档，每行包括 `套题名称 · 题量 · 限时 · 状态`；状态会实时显示 `未开始` / `进行中 · 已答 x/n` / `已交卷 · 得分 x/y`（已交卷的得分是**卷面分**，例如 `13.5/17`）。点击一行选中，选中行白色高亮；超过 4 条时用左下角 ▲ / ▼ 翻页，并显示 `1–4 / N`。
- **进入选中的套题**：续接上次存档——已选答案、当前题目、剩余时间全部接着来。未开始的存档首次进入才开始计时；已交卷的存档进入「考试成绩」页。
- **创造新的套题**：弹出「生成新的套题」组卷菜单。**这是 AI 功能**：未连接时不会打开菜单，而是显示 `您没有连接ai` 的连接提示。
- **重做**：确认后清空答案、计时、得分、AI 评语及已上传图片，套题题目保持不变，立即从第一题重新开始。
- **交卷**：在存档列表或答题页都能交卷（确认框显示已答/未答数；有主观题时提示 AI 将依据知识库批改）。交卷完成后生成成绩与逐题得分，不会把成绩输出到 DeepSeek 对话。
- **删除**：确认后删除存档，同时清理该存档在 IndexedDB 中的图片。
- **返回**：回主菜单；Esc 逐级返回。

### 「生成新的套题」组卷菜单（12章 · 自动配分 · 双模式）

顶部显示 **`知识库：人文地理学 · 709 条锚点`** 与 **`题库模板 · 满分 100 分`**；六行题量可直接 `−/+` 调整，`每题分值（自动）` 为只读值；默认值来自当前题库（切换题库后随之变化）。

| 类别 | 题型 | 默认题量×自动分值（大学期末版） |
| --- | --- | --- |
| A 客观题 | 选择题 / 判断题 / 填空题 | 10×1.5 / 5×1.5 / 5×1.5 = 30 |
| B 主观题 | 名词解释 / 概念陈述 | 4×5 / 2×5 = 30 |
| C 主观题 | 论述题 | 1×40 = 40 |

- **出题模式（v2.12.0，生成面板左上切换，默认大学期末版）**：
  - **大学期末版**：原章节权重（重点章 1/2/3/4/6/7/11 默认 ×3，其余 ×1，可逐章调/设0排除）、must 9/reading2/reference1、`mustMinRatio=0.75`、题库/AI 混合默认 50/50、默认 27 题/120 分钟。章节权重页显示12章；优先级可调。50/50 时按非论述题取整（默认 13 题来自题库，其余 AI；论述题始终 AI 联网）。必背≥75%为硬要求：若新题库抽到的 reading 偏多，会给 AI 子卷提高必背配额补足（实测 21/27=77.8%题量、52.5/60=87.5%非论述分值）。
  - **考研版**：**没有章节权重**（权重页改为只读说明；后端 chapterWeights 全1，章节等权），**按章轮转覆盖全部12章**。默认 **名词解释5 + 简答题7（复用 concept，显示为简答题）+ 论述题2 = 14题**；权重 **5/8/18** → 自动配分 **4.3 / 6.8–6.9 / 15.4**（小计约 21.5 / 47.7 / 30.8）；限时 **180分钟**；`mustMinRatio=0`，优先级 3/2/1 仅作同章偏好；**不用精选旧题库**（滑块禁用并显示「考研版：AI 全新命题（不取用题库旧题）」）；`coverage_target=12章`、`coverage_met` 写入 generation；若蓝图不够覆盖会在校验层报警并重试。默认`type=concept`显示为简答题。
  - 考研版按 `考研版出题规范.md` 命题：名解要“定义+构成/分类/特征+意义”，简答至少一半为比较/机制/评价/辨析，论述按“理论框架→作用机制→跨章节证据→真实案例/政策→评价/局限或建议”，2篇主题不同、至少1篇评价或建议；评分方面 名解3–5/简答4–6/论述5–8；不得使用、改写或拼接任何高校真题/网络题；不得编造案例/政策。
- **自动配分（v2.11.0 起，两模式均生效）**：只改题量；每题分值按当前模式的权重自动归一到 100（最大余数法以0.1分微调，只读显示如 `1–1.1`）；不再出现“总分必须手动凑100”的校验。默认期末版仍为 A30/B30/C40；例如 8/6/5/4/2/2 显示 1.1/1.1/1–1.1/3.6/3.6/28.8。
- **按钮**：恢复标准模板（按当前模式恢复题量/分值/限时/权重/比例）；权重与规范（期末显示12章权重+优先级；考研版不显示章节权重、只显示优先级说明）；取消；生成并创建存档（先创建存档再生成；失败可重试不写坏档）。
- **生成期间**：Minecraft 深色泥土世界生成加载界面（v2.11.0 起）；旧 spinner 只用于批改。完成后自动进存档列表；生成参数写入 `plan.examMode`、`generation.exam_mode/chapter_weighting/chapter_coverage/...`。
- **2026-12-28 实测**：大学期末版默认 27题/100分，50/50 生成 = 13题库 + 13 AI非论述 + 1 AI论述，必背21/27（80.8%非论述、77.8%全卷）、52.5/60（87.5%），约33秒；考研版 14题/100分，`coverage_met=true`、12章全覆盖、全AI，约58秒；两者 Σ题目points=100。世界生成加载界面、模式切换、权重页与自动配分均在真实 UI 验证。

### 答题界面：六种题型

- 顶部：套题名、`第 x / n 题`、实时倒计时 `剩余时间 mm:ss`（最后 60 秒变红）。题目标签显示 **`第 11 章 尺度、领域、边界和地缘 · 论述题 · 40 分/题`** 这类章节 + 题型 + 分值。
- **选择题 / 判断题**：Minecraft 按钮纹理的选项，已选金色描边；选项过长自动在按钮内换行，不会溢出或截断。
- **填空题**：显示 `第 1 空`、`第 2 空` 文本输入框；初始为空、占位提示固定为 `填写第 1 空答案` / `填写第 2 空答案`，**不再把 AI 生成的 hint 当成占位提示显示**（旧存档里已有的 hint 也不再展示，输入值不会被自动写入）。按空顺序填写、自动保存。本地判分接受 `answers` 数组内的同义写法（忽略空格和常见标点），多个空按答对比例给分（保留 1 位小数）。
- **名词解释 / 概念陈述 / 论述题**：Minecraft 深色面板里嵌入**真文本输入框**（textarea，支持中文输入、多行、光标选择和滚动）。名词解释、概念陈述会在题干下方显示黄色“作答提示：可从 N 个方面作答”（N=评分要点条数），然后再显示题目自带的答题要求；论述题不显示方面数。输入即自动保存。
- **拖入图片**：鼠标按住图片文件**拖到答题界面任意位置**即可（绿色虚线全屏提示），也可点击虚线框选择；每题最多 4 张。图片先等比压到最长边 1280px 的 JPEG 存入 IndexedDB，缩略图可点 × 移除。**图片会随该题文字答案一起作为 DeepSeek 视觉输入发给 AI**（不只存在本地）——实测仅出现在图片里的答题内容被 AI 评语引用；另一次实测 AI 在评语里指出所附图片与题目无关，说明图片确实进入了模型请求。
- 返回存档后计时暂停；已交卷题目不可再编辑。上一题 / 下一题 / 交卷 / 返回存档。

### 交卷 → 成绩与逐题得分 → 重看试卷

1. 点击 `交卷` → 确认框（有主观题时多一行“交卷后 AI 将依据知识库批改名词解释、概念陈述、论述题等主观题，并生成逐题得分”）。
2. 选择题、判断题、填空题全部**本地判分**；只有已作答的主观题才发给 AI。未连接则弹出 `您没有连接ai`，**不会提前把卷子标记为已交卷**；连接后自动继续。AI 批改时把该题 `reference_ids` 对应的知识库条目、优先级、评分要点、学生文字与图片一起送入，并严格要求只依据这些材料评分。**成绩只写回存档并显示在应用里，不创建任何聊天消息。**
3. 自动生成 **考试成绩** 页：`总得分：71 / 100 分 · 得分率 71%`，逐题 `第 n 题 · 题型 · 得分 / 满分`（满分绿、部分分黄、零分红；27 题等长列表可滚动，点击任意行进入对应题目）。
4. **查看答卷**：选择题/判断题显示正确/错误边框、答案、得分、解析；填空题显示每空作答对错、得分、各空参考答案、解析；主观题显示文字与上传图片、`本题得分：x / y 分`、AI 评语、**评分要点**、**知识库依据（条目 id、优先级、原句）**、**国家战略材料（联网核验来源标题与 URL）**、解析。面板内滚动，右上角 `返回成绩单`。
5. 已交卷存档从列表进入先看成绩单。计时归零自动交卷并批改；若此时没连 AI，停在连接提示，连接成功后自动继续，不丢作答。

### 离线、存储与旧存档兼容

- 存档/成绩/评语/题库快照在 `localStorage`（`my-geography.archives.v1`）；图片本体在 IndexedDB `my-geography-images`，存档只存元数据；重做/删除会清理对应图片。当前题库选择与上次同步的题库列表在 `my-geography.libraries.v1`。
- 未连接 AI 时：仍需联网/通道才能生成新卷，也**无法发现新放进 `knowledge/libraries/` 的题库**（只显示内置/上次同步缓存的题库，来源会在「我的题库」底部标出）；已有存档可查看、旧纯单选卷可继续做和交卷；**含已作答主观题的试卷要批改时才要求连接**（未作答主观题按 0 分本地处理；没有主观题则全本地交卷）。
- 旧版三类题（`choice` 2 分 / `short` 5 分 / `essay` 10 分）、更早的 4 板块本地题库和加入多题库前生成的六类卷都会自动迁移：缺 `library_id` 的旧卷默认归入内置人文地理库；旧 `short` 保留为简答题、模块索引转成板块 id，已交卷的保留/重建逐题成绩；不会丢。新六类卷的 `reference_ids`、`library_snapshot` 等字段在 `normalizeArchive` 中校验并保留。`js/exam-bank.js` 仅用于旧存档兼容与旧模块名，不再用于新组卷。

## 专用 AI 通道（DeepSeek Harness 插件）

静态页面本身无法调用你已登录的 DeepSeek 账号。应用自带**只监听本机回环地址**的 DSH Host 插件 `@local/my-geography-ai-channel`（当前版本 2.11.0）作为专用 AI 通道：

- **应用侧** `js/ai-channel.js`：启动探测 `127.0.0.1:17890–17899` 的 `/api/status`（带 `X-Geo-AI-Token`）；离线 2.2 秒重试、在线 5 秒复检；变成在线后自动关闭连接弹窗、续跑挂起的生成/批改，并重新同步题库列表。`js/ai-channel-config.js` 与 `ai-channel/token.txt` 是共享令牌。另提供 `GET /api/libraries` 给「我的题库」。
- **插件侧** `ai-channel/index.js`：每次请求重新扫描 `knowledge/libraries/*`（每个文件夹是一个题库：锚点 JSONL + 准则/模板 Markdown + `manifest.json`；不缓存目录列表），启动本地 HTTP 服务并直接提供应用静态文件：
  - `GET /api/status`：返回通道版本、当前 provider/model、视觉能力、登录状态、`webSearchReady`（按账号可用的 Search API 方式判定）、`webSearchReadyRoute`、`webSearchProviders` 与 `knowledge` 摘要（题库数、可用数、默认题库、每个库的条目数/错误）。
  - `GET /api/libraries`：返回扫描到的完整题库（`entries`、`meta`、`guidelines` 原文、`valid/errors/warnings`、`defaultId`）；前端「我的题库」和离线缓存就用这份数据。新文件夹刷新即出现，不需要重启插件。
  - `POST /api/generate-paper`：请求带 `libraryId`（缺省用内置人文地理）。服务端只使用该库的锚点、准则/模板原文、章节和权重：校验 `typeCounts / perScore / 100 分`、章节与优先级权重与 `essayThemes` 数量；用带权无放回抽样分配 choice/judgment/term/concept 锚点，生成 `must` 填空候选池，抽论述主题；对每个论述主题调用 `ctx.get('web').search(...)`（**不传 `llmProvider` 以选用账号可用的 `deepseek-search-api` Search API**；另保留旧 Messages 搜索作回退；每次 25 秒超时、官方来源优先、失败会给出简短 503 `WEB_UNAVAILABLE` 而不是长串凭据诊断）；再经 `ctx.llm.stream()` 用当前 `deepseek-flash` 模型生成 JSON；服务端校验题量/题型/锚点存在性/必含锚点/填空 must/论述题含该库综合章节+前序章节/评分要点，校验失败自动附原因重试一次。meta 会写明 `library_id`、`guideline_files` 和 `web_research[].via`。**不创建会话、不往 DeepSeek 对话写消息。**
  - **题库 / AI 混合组卷（v2.10.0）**：`/api/generate-paper` 新增 `curatedRatio`（0–1，默认读取 manifest `curatedMixRatio=0.5`，兼容旧 `curatedMinRatio`）。按非论述题数量计算目标题库题数（`round(nonEssay * ratio)`）；`selectCuratedMixForPlan` 用题型配额 + 章节/优先级权重从 130 题精选池抽取、优先 `must`，剩余非论述题交给原 AI 抽锚点生成（以 `_partial` 部分卷调用，分值为剩余部分、合并后仍 100 分）。100% 走原 `selectCuratedForPlan` 全池路径；0% 走原整卷 AI 路径；论述题始终 AI 联网命题。返回的 `generation.curated_reuse` 记录 `ratio / requested_ratio / target_count / used_count / used_ratio / ai_non_essay_count / ai_count / candidate_ids`，`must_quota` 同时给出目标与实际必背量/分值，`slot_plan[].curated` 标记题库题。`/api/libraries` 返回 `curatedCount`、`meta.curatedPool` 与 `meta.curatedMixRatio`。
  - `POST /api/grade`：请求带存档的 `libraryId` 与 `librarySnapshot`（实际引用的锚点原文）。批改时优先用快照里的条目，缺失时才回查同 id 的当前题库，再带 `priority/text`、`gradingCriteria`、学生文字及图片（`ctx.attachments.saveImages()` → image block）逐题批改；只允许依据该库依据与评分要点；0.1 分步进、1 位小数、0..满分；返回中文评语。因此切回其他题库后批改旧卷仍用旧卷自己的库；带 `referenceAnswer` 的更老存档也兼容。若请求的题库无效/找不到且没有快照，会返回明确错误（`LIBRARY_NOT_FOUND` / `LIBRARY_INVALID`）。
- **安全边界**：仅绑定 `127.0.0.1`；只给 `Origin: null`（file://）或 localhost/127.0.0.1 开放 CORS，其他网站不授予跨域；API 需令牌；静态文件不暴露 `package.json` / 知识库文件 / token 文件（题库内容只通过带令牌的本机 `/api/libraries` 返回）；不向外网暴露、不用 API Key、只走 DSH 已配置的 DeepSeek 账号通道。插件不修改会话、不注册工具；关闭插件即断开，应用显示 `您没有连接ai`。
- **v2.5.0–v2.9.0 阶段实测（历史记录）**：当时插件状态 `/api/status` 为 `version: 2.9.0`、`connected: true`。v2.4.0 三次 API 实测 18.8 / 12.0 / 9.5 秒；默认 27 题中 26/26 道非论述题来自精选池、必背 21/26（80.8%）、必背分值 52.5/60（87.5%）、全卷必背题量 21/27（77.8%）。自定 6 题六类卷交卷后本地 3 题＋AI 3 题得分合计 `71/100`。另用临时物理题库完整验证过多题库链路与旧物理存档按旧库批改（测试库随后已移除）。v2.5.0 开屏：`playing` t≈0.12s、`fading` t≈4.76s、`done` t≈6.77s。v2.6.0 音乐：开屏 done 后 `paused=false, volume=0.7, duration=181.47`，离开主界面 0.77s 后停止归零，回 main 从头播放；刷新保留设置。v2.7.0 双曲目：默认常规曲，手动切元旦特辑后 `dur=197`；模拟 2027-01-01 自动用元旦特辑、01-02 恢复常规；跨零点轮询自动换曲。v2.8.0 华哥：元旦开屏结束后 3.4s 从左侧 x≈-419 滑入 x=-8、0.9s 淡入，不挡点击；子界面隐藏、回 main/跨零点重播。v2.9.0 Electron：快捷方式启动窗口标题「我的地理」、`inner=1280×721`、DPR1.5；`window.MC_DESKTOP.pluginRoot` 指向桌面便携版；背景音乐自动播放；`GeoAI.ensureConnected()` 返回 `channelVersion=2.9.0`；exe 内嵌草方块图标；无 console error。
- **v2.10.0 题库 / AI 混合组卷实测（2026-12-27）**：`/api/status` → `version: 2.10.0`、`connected: true`；`/api/libraries` → `curatedCount=130`、`meta.curatedMixRatio=0.5`。默认 27 题模板：**50%** 返回 13 题库 + 13 AI 非论述 + 1 AI 论述，`used_ratio=50`、`ai_non_essay_count=13`、必背 24/26（题量 88.9%、分值 57/60）、总 100 分，实测 29.7 秒；**真实 UI 点击**（滑块默认 50%）26.9 秒生成存档并显示 27 题/100 分；**调成 25% 后真实 UI 生成** 34.2 秒，7 题库 + 19 AI 非论述 + 1 AI 论述，必背 22/26（84.6%、54/60）；**100%** 14.0 秒，26 题库 + 1 论述、必背 21/26；**0%** 96.2 秒，27 全 AI、必背 21/26。滑块键盘 ArrowRight / Home(0%) / End(100%) / 恢复模板(回到 50%) 均正常；`aria-valuetext` 实时更新为「题库 50% / AI 50%」等；面板预计数量提示随题量/比例更新。前端和 Electron 便携版均已更新，插件已重新启用（`application: applied`）。
- **联网核验修复（v2.1.1）**：早先对 `web.search` 传入 `llmProvider=deepseek-account` 会选中旧的 Messages 搜索，而该路径在插件上下文里没有对话 initiator 时只能拿 `DEEPSEEK_API_KEY`，纯账号登录用户就会看到 “DeepSeek search has no API key…”。现改为先不传 `llmProvider` 选账号可用的 `deepseek-search-api`（实测老龄战略主题 5.2 秒返回民政部来源），同时保留旧路径回退；过长的错误诊断也已改为可滚动弹窗。已实测仅 1 道论述题的生成：`via=search-api`、3 条民政部来源、题干与评分要点正常、`score=100`。
- **无图题干修复（v2.1.2）**：修复前某次默认卷的第 16 题出现“图中中轴左侧通常表示____人口，右侧……”但应用没有附图。现服务端会拒绝任何出现“如图/图中/下图/图1/下表/表中”等无图指代的生成结果并自动重试（默认 27 题重生成通过，所有字段 `figureRefHits=0`）；旧存档加载时自动把该题改为“中轴左侧通常表示____人口，右侧通常表示____人口……”，填空提示与解析中的“图中”也同步清理。已用该原题干做旧存档迁移验证：刷新后题干、提示、解析都自足，页面可正常作答。
- **填空提示修复（v2.1.3）**：修复前 AI 会给填空题产出带答案线索的 `hint`，前端误把 hint 作为 `placeholder` 展示，看起来像答案已经被填进去了（实际输入值为空）。现在出题提示词明确省略 hint 且不得把答案/同义答案/答案解释放进 hint；前端输入框只显示固定的 `填写第 N 空答案` 占位文字，不再显示任何 AI hint。已用截图同款“按载体形态，文化可分为____文化和____文化”题做回归：`inputs[].value = ""`、`placeholder = "填写第 1 空答案"`、`answers[].blanks = ["",""]`；新生成一道填空题返回 `blanks=[{answers:["集聚力"]},{answers:["离散力"]}]` 且无 hint 字段。
- **直问核心与 5 套候选稿（v2.2.0）**：新增直问核心提示词、图示/矩阵锚点过滤、`excludeAnchorIds` 跨套去重与可选 `essayThemeIds` 主题指定；已生成 5 套候选稿并通过 QA：130 道非论述题锚点互不重复、题型/分值正确、图/表/坐标/矩阵引用为 0、5 道论述题主题各不相同；生成 `review/人文地理学_5套候选套题_审题稿_v1.docx`（60 页，含每题审核标记、答案、评分要点、解析、锚点原文）。本轮**未同步**进题库，等待用户筛选修改后再接入精选池复用规则。
- **必背 ≥75% 重出（v2.3.0）**：按用户要求调整 manifest `priorityWeights` 为 `must=9 / reading=2 / reference=1`，并增加 `mustMinRatio=0.75` 硬配额（优先给 B 类、填空、判断和部分选择指定 must 锚点，其余选择从 reading/reference 抽）。连续生成 5 套全部达标：每套非论述题 21/26 必背（80.8%）、52.5/60 必背分值（87.5%）、全卷 21/27 必背题量（77.8%）；130 个主锚点全不重复；图/表/坐标/矩阵引用 0；5 道论述主题不同。重出稿：`review/人文地理学_5套候选套题_审题稿_v2_必背75.docx`（62 页）。
- **作答方面提示（v2.3.1）**：名词解释、概念陈述（含旧 `short` 题型）题面在答案输入框上方显示“作答提示：可从 N 个方面作答”，N 等于该题评分要点条数（不显示要点内容）；后端提示词要求评分要点按可作答方面归并、2–5 条，避免把同一方面拆碎。Word 审题稿同步显示该提示（`review/人文地理学_5套候选套题_审题稿_v2_必背75.docx` 已更新）。已用 5 套共 30 道 B 类题的状态核验（2–5 个方面）；另做浏览器 headless 回归。
- **用户确认精选池入库与优先复用（v2.4.0）**：用户确认 v2 五套候选稿“就这样吧，存进去吧”，将 130 道非论述题原样写入 `knowledge/libraries/human-geography/curated_pool.json`（5 道论述题不入池）；manifest 增加 `curatedPoolFile` / `curatedMinRatio=0.5`。`/api/libraries` 与「我的题库」显示“精选 130 题”。默认模板生成时直接全量复用精选池非论述题（26/26），仅 1 道论述题联网现场生成；三次 API 12.0/9.5/18.8 秒，headless 真实 UI 生成 14.8 秒，均无异常；`curated_reuse` 记录候选编号，必背仍为 21/26、52.5/60。仅当章节权重等设置使精选池无法覆盖全部非论述题时才回退整卷现场生成。
- **开屏动画（v2.5.0）**：用户提供的手绘动画经去「画世界 Pro」水印并补帧（8.33→25fps，100 帧，4.68 秒）后放入 `assets/ui/splash-dinana.gif`（无 loop 扩展，只播一次）。`index.html` 增加 `#splash-intro`（z-index 150，白底，800×400 GIF 在 800×450 舞台内 `object-fit:contain`，上下 25px 白边与白底融合）；`app.js` 从图片加载计时 4.68 秒后加 `.is-fading`，CSS `opacity` 2 秒过渡后 `hidden` 并解除 `#screens.inert`。启动时 `#screens` 为 `inert`，播放/淡出期间不可误操作；结束后派发 `mc:splash-done`，`window.__MC_SPLASH_DONE=true`、`dataset.splash="done"`。`preview-splash.png` 为最终帧预览。
- **主界面背景音乐（v2.6.0）**：从用户微信 MP4 提取单声道 48k AAC 音频，裁掉开头 0–1.68 秒数字静音（首个非零采样 1.69065s），并加 0.8s 淡入/1.5s 淡出，编码为 `assets/audio/main-menu-bgm.mp3`（96kbps，181.47s，2.18MB，`tools/build_main_menu_bgm.py`）。仅当开屏完全结束且屏幕为 main 时播放；切到任何子界面/退出黑屏用 0.5s 淡出后停止并归零，回 main 从 0 重播；`loop` 循环。选项页新增「主界面音乐」开关（默认开）与音量滑块，`audio.volume=主音量×主界面音乐音量`；开关与音量写 localStorage（`my-geography.main-music.v1`）并跨刷新保留。无手势自动播放被浏览器拦截时 toast 提示，首次点击/按键后自动开始。`window.__MC.mainMusicState` 可查 `stopped/playing/stopping/blocked`；`preview-options.png` 已更新。
- **元旦特辑 + 双曲目切换（v2.7.0）**：新增 `assets/audio/main-menu-newyear-bgm.mp3`（源 `8bcca512...mp4`，裁掉 0–0.58s 静音与尾部静音，197.00s，96kbps，2.36MB，0.8s 淡入 / 1.5s 淡出）。`1 月 1 日`（本地日期）自动用元旦特辑替换主界面音乐（仍遵守开屏结束、只在 main、开关/音量、离开停止规则）；平时选项页「音乐曲目」按钮可在常规 / 元旦特辑间切换，默认常规并持久化 `musicTrack`。元旦当天曲目按钮显示「元旦特辑（今日自动）」、点击仅提示不切换；1 月 2 日起恢复 `musicTrack` 偏好。20 秒日期轮询 + `visibilitychange` 让跨年开着应用也自动换曲。两首都用独立 `<audio loop preload=auto>`，用 `ensureMusicTrackSource` 切换活动元素并从头播放；`window.__MC` 增加 `musicTrack / loadedMusicTrack / mainMusic`。`preview-options.png` / `preview-options-newyear.png` 已更新。
- **元旦华哥（v2.8.0）**：把用户上传的 1158×832 截图用 BiRefNet 抠成透明人像，修掉截图悬浮工具条遮挡的发顶（镜像补发 + 平滑轮廓）和左肩绿叶造成的缺口（inpaint），成品 `assets/ui/newyear-huage.png`（965×805）；记录在 `newyear-huage/`。1 月 1 日开屏结束进入主界面后，华哥在菜单下层从左侧 `translateX(-112%)` 用 3.4 秒缓慢滑入到 `translateX(0)`（同时 0.9s 淡入），`pointer-events:none` 不挡任何按钮；切到子界面立即隐藏，回 main / 跨零点变元旦会重新滑入，1 月 2 日隐藏。`window.__MC.newYearGuestShown` / `newYearGuest` 可查；`preview-newyear-huage.png` 已更新。
- **Electron 便携版（v2.9.0）**：新增 `electron/main.cjs`、`preload.cjs`、`package.json` 与 `tools/build_electron.mjs`；用 `@electron/packager` 20.3.1 + Electron 45.8.2 打包为 win32-x64/asar 的 `我的地理.exe`（1280×720 窗口、F11 全屏、单实例、标题「我的地理」、autoplay policy 已放开）。图标用 Minecraft Wiki 经典草方块 `Grass_Block_JE7_BE6.png` 生成 `assets/ui/app-icon.ico`（16–256px）+ `app-icon.png`，exe/窗口/快捷方式统一。便携版根目录同时放完整 DSH 插件文件（`package.json`、`ai-channel/`、`knowledge/`、`assets/`、`js/`）；`preload` 注入 `window.MC_DESKTOP`，`getLocalAppDir()` 改取 `pluginRoot` 而非 app.asar 路径，AI 拖拽/复制指令会指向便携版根目录。桌面快捷方式 `我的地理.lnk` 由 `tools/install_electron_desktop.ps1` 创建：目标 `我的地理.exe`、参数 `--dsh-plugin-root="<便携版>"`、草方块图标、Description 含连接指引；根目录有 `连接AI说明-给DeepSeek.txt`、`使用说明.txt`。用户数据在 `%APPDATA%\MyGeography`。实测快捷方式启动、渲染、开屏、音乐、`GeoAI` 连接（2.9.0）均正常。
- **答卷 / 成绩复阅滚轮修复（v2.10.1）**：用户反馈评分/查看答卷界面滚轮不能滑动。根因是 `.exam-scroll` 位于 `pointer-events:none` 的 `.screen` 内，却没有像按钮/输入框那样为自身设置 `pointer-events:auto`，鼠标滚轮命中测试直接穿透到背景；滚动条虽能显示，但滚轮事件无法送达滚动容器。给 `.exam-scroll` 加 `pointer-events:auto`（及 `overscroll-behavior:contain`），不改变层级、点击或按钮行为。用 headless Chrome 复现验证：修复前 `pointerEvents=none`、`scrollHeight=2045/clientHeight=334`、在滚动区中心派发 `mouseWheel deltaY=360` 后 `scrollTop` 仍为 0；修复后 `pointerEvents=auto`、`scrollTop` 从 0 变为 360。考试作答界面与「查看答卷」均用同一个 `.exam-scroll`，同步生效。Electron 便携版重新打包为 v2.10.1。
- **v2.12.1（2026-12-28，创作声明）**：主界面底部新增醒目创作声明「本软件由B站@几狐学制作，完全免费，坚决拒绝盗搬和二次收费，违者必究！」（可点击）；「选项」页新增「创作声明」按钮和完整声明页；`README.md`、`创作声明.md`、`package.json` 作者字段、Windows 文件属性版权/公司名、安装包与 GitHub Release 说明同步写入作者 B站 @几狐学 与反盗搬/反二次收费声明。
- **v2.12.0（2026-12-28，题库重构 + 考研版）**：①题库由四份新 PDF 重构：练习题并入（新精选池118题；旧五套删除）；名解汇总+重点整理提炼206条HC核心并对比旧113条must（48条退出must层、旧长解释降reading；新增宗教/21世纪议题两章，原行政补充并入11章），总计709锚点；课后题详解68题作论述简答参考；新增13条HP练习题支撑锚点。②新增考研版（无章节权重；12章等权按章轮转全覆盖；5名解+7简答+2论述=14题；5/8/18→21.5/47.7/30.8；180分钟；全AI新命题；concept显示简答题）并保留默认大学期末版；新增覆盖记录/校验、优先级/流程规范。③考情：实际联网检索8校2026大纲+6校真题线索（26来源）；规范/来源/核心对比报告均写入题库。④自动配分/滚轮/去开屏/世界生成加载界面均保留；实测：期末27题/100分/必背21/27/33秒，考研14题/100分/12章全覆盖/58秒。⑤`app.js` 12章/709条文案、模式切换UI、考研版权重页、存档 [考研版] 标签与简答题显示。
- **v2.11.0（2026-12-28）**：移除开场动画（`index.html` 删除 `#splash-intro` + 预加载，启动直接主菜单；旧 GIF 仅留档）；题量自动配分（builder 只调题量，`每题分值（自动）` 为只读，基于模板权重把总分精确归一到 100；`slotScores` 作为逐题分数发送，服务端按 `typeTenths/slotTenths` 校验并保留，0.1 分余数用最大余数法补齐；文档和 `type_allocation` 同步）；生成套题改用 Minecraft 经典世界生成加载界面（`assets/ui/dirt-loading.png` 深色泥土 64×64 无缝底纹、白色像素字 `正在生成新的世界 / Loading world · Building terrain`、绿色进度条、阶段文案和轮换提示；进度按估算时间缓动，API 返回后 100% 并等待 0.48s 退场；旧 spinner 只留给批改）。实测：无开屏、builder 默认自动分值仍是 1.5/1.5/1.5/5/5/40；题量 8/6/5/4/2/2 时自动 1.1/1.1/1–1.1/3.6/3.6/28.8、合计 100；真实 UI 生成 27 题成功且 `Σpoints=100`；加载界面显示进度 11%→成功自动关窗。`dirt-loading.png` 取自 Minecraft Wiki 的旧版加载界面截图（泥土 64px 重复周期）；仅用于本应用界面风格。
- 若退出 DeepSeek 账号，`/api/status` 返回 `connected:false` 和登录原因，应用仍显示 `您没有连接ai`；离线期间「我的题库」显示内置/上次缓存的题库并标注来源，不能发现新文件夹。

### 在另一台电脑上连接（拖拽到 DeepSeek）

1. 复制**整个 `minecraft-menu` 文件夹**到那台电脑（必须包含 `package.json`、`ai-channel/`、`js/` 和 `assets/`），双击 `index.html`。
2. 打开「单人游戏 → 创造新的套题」。如果还没连接，会看到 **`您没有连接ai`** 弹窗。
3. 按住弹窗里的大卡片 **`拖我到 DeepSeek 连接`**，拖进旁边的 **DeepSeek Harness 对话窗口**并发送（卡片把本机应用文件夹的绝对路径和安装说明作为文字传入；也可以点卡片/「复制连接指令」再粘贴发送）。DeepSeek 会按照指令把该文件夹作为本地 DSH 插件组合包安装并启用；若弹出插件安装或权限确认，请允许。也可以手动在 DeepSeek Harness 的 **插件 → 添加插件** 中粘贴弹窗里显示的本地文件夹路径安装并启用。
4. DeepSeek Harness 必须保持运行且已登录 DeepSeek 账号。插件启用后本地 17890 通道出现，应用会在几秒内自动探测到，显示 `AI 已连接`；如果弹窗还开着，会自动关闭并继续刚才的「生成套题」或「批改交卷」，无需刷新。
5. 以后直接打开 `index.html` 并保持 DeepSeek Harness 运行即可；也可以直接访问 `http://127.0.0.1:17890/`（插件会提供同一份应用），此时与通道同源、自动连接。要断开/停用，在 DeepSeek 插件页关闭 `MY GEOGRAPHY AI 通道` 即可。

> 提示：拖拽安装的“自动”部分是——DeepSeek 收到卡片里的本地路径后通过 DSH 插件管理安装；首次可能需你确认一次权限。若 DeepSeek 界面不支持跨窗口拖拽，用卡片点击复制或「插件 → 添加插件」手动路径同样可完成连接，之后应用仍自动连上。所有题目与批改均由语言模型生成，可能有误；单选题本地判分，主观题按参考答案与评分要点由 AI 给分。

## 细节与适配

- **响应式**：800×450 基准舞台通过 CSS transform 等比放大。1600×900 时背景 canvas 内部也会提升到 1600×900（高分屏按 DPR 提升，最高约 2.5×）保持清晰；4:3 等窗口居中加黑边。
- **减少动效**：设置系统 `prefers-reduced-motion: reduce` 时，自动环绕、标语脉动等都会停止，交互状态切换也变为瞬时。
- **无 WebGL2 时**：自动回退到预渲染的静态全景背景 `assets/fallback-bg.png`，其余按钮、文字和交互仍可用。
- **离线可用性**：静态资源全部为本地文件或内嵌 Data URI / JS 数据包，不访问任何外部网络。唯一的运行时请求是本机回环地址 `127.0.0.1:17890–17899` 的专用 AI 通道；断网或未装插件时可继续查看存档、作答旧单选卷和复阅试卷，AI 出题/主观题批改会提示未连接。
- **字体缺字保护**：内置约 2.3 万个 Unifont CJK/标点/符号字形（完整常用汉字区），AI 临时生成的新题、参考答案和评语也能用点阵字体正常显示；英文长文案使用游戏位图字体，答题输入框与成绩单阅读区使用系统中文无衬线字体以保证长文易读。

## 文件结构

```
minecraft-menu/
├─ index.html                 ← 双击打开（无需构建）
├─ package.json               ← 同时是 DSH 本地插件组合包清单（dsh.bundle.patch）
├─ styles.css                 布局、按钮/滑块状态、答题框、AI 连接卡、动效
├─ app.js                     字体引擎、WebGL2 全景、存档/答题/成绩/AI 交互逻辑
├─ preview*.png               主菜单、元旦华哥、选项、我的题库、存档、组卷、权重、六类题型、成绩、答卷、未连接等截图
├─ electron/                  Electron 桌面版 wrapper：main.cjs、preload.cjs、package.json（@electron/packager）
├─ release/我的地理-便携版/    打包好的 Electron 便携版（约 400MB，含 exe、app.asar 和根目录 DSH 插件文件）
├─ logo-ai/                   AI 生图记录：提示词、原始输出、草图和透明遮罩
├─ newyear-huage/             元旦华哥抠图记录：原图、BiRefNet 蒙版、透明成品和处理说明
├─ tools/rebuild_font_subset.py  重建字体子集（含完整常用 CJK 区）的工具
├─ tools/sync_human_geo_kb.py    从用户知识库生成 manifest + 浏览器数据包的工具
├─ tools/build_main_menu_bgm.py   从微信 MP4 提取/裁剪/淡入淡出两首主界面背景音乐的工具
├─ tools/build_electron.mjs       Electron 打包 + 便携版根目录插件组装脚本
├─ tools/install_electron_desktop.ps1  复制便携版到桌面并创建「我的地理」快捷方式
├─ knowledge/
│  ├─ libraries/                【应用本体题库文件夹】每个子文件夹 = 一个可切换知识库 + 出题准则
│  │  ├─ README.md              新增题库的完整格式、字段说明、验证方法
│  │  └─ human-geography/       初始自带的人文地理学题库
│  │     ├─ 出题原则_用户提供_v1.md   知识边界、题型原则、100 分制、权重
│  │     ├─ 标准题组模板_v1.md         A/B/C 六类题型、默认配分与可调权重
│  │     ├─ 00_范围与进度.md           重点章节、范围与使用约定
│  │     ├─ AI版/*.jsonl               12 章 × 709 条知识锚点
│  │     └─ manifest.json             程序可读章节/模板/权重/论述主题
│  └─ library-template/          复制即用的新题库模板（manifest + 准则/模板 + 示例 JSONL）
├─ ai-channel/                专用 AI 通道（DSH Host 插件）
│  ├─ index.js                本机 HTTP 桥（status / libraries / generate-paper / grade）+ 静态服务
│  ├─ cordis.patch.yml        插件组合包补丁行
│  ├─ token.txt               应用↔插件的本机共享令牌
│  ├─ icon.svg                Plugins 页图标
│  └─ locale/{zh,en}.json     插件显示名称与说明
├─ assets/
│  ├─ fallback-bg.png         无 WebGL 回退背景
│  ├─ ui/                     my-geography-title.png、开屏 GIF、newyear-huage.png、app-icon.ico/png 等 UI 图
│  ├─ audio/main-menu-bgm.mp3 常规主界面背景音乐（181.47s，已裁静音，带循环淡入淡出）
│  ├─ audio/main-menu-newyear-bgm.mp3 元旦特辑（197.00s，1 月 1 日自动替换；也可在设置中选播）
│  └─ mc/ ...                 1.21.10 原版纹理、字体、声音
└─ js/
   ├─ lang.js                 完整的 zh_cn / en_us 语言键值
   ├─ font-data.js            位图字体映射 + 约 2.3 万 CJK/标点 Unifont 字形
   ├─ pano-data.js            内嵌六面全景（保证 file:// WebGL 可用）
   ├─ splashes.js             450 条闪烁标语
   ├─ human-geo-kb.js         内置人文地理题库的离线数据包（也供 file:// 离线查看）
   ├─ ai-channel.js           应用侧通道发现/轮询/API 客户端
   ├─ ai-channel-config.js    探测端口列表与共享令牌
   └─ exam-bank.js            旧版题库（用于旧存档迁移与四大板块名称）
```

## 素材来源

- 界面素材、字体、全景、语言文件与点击音效来自 Minecraft Java Edition **1.21.10** 资源，经 GitHub 上的解包镜像 [`InventivetalentDev/minecraft-assets`](https://github.com/InventivetalentDev/minecraft-assets) 分支 `1.21.10` 取得。
- 顶部 **MY GEOGRAPHY** 标题纹理来自本地 AI 生图（ComfyUI 0.46.0 + Illustrious-XL-v2.0，img2img，denoise 0.38，seed 4202）；字形骨架使用 [Minecrafter 字体](https://github.com/cohlar/itc-week06-minecraft/tree/master/fonts)，裂痕与石质表面经 AI 重绘，详见 [`logo-ai/README.md`](logo-ai/README.md)。
- 开屏动画、主界面背景音乐与元旦华哥抠图来自用户提供的手绘 GIF、微信视频与截图；已去水印/裁静音并仅在本应用内使用。
- 桌面快捷方式/exe 图标使用 Minecraft Wiki 的经典草方块渲染图 [`Grass_Block_JE7_BE6.png`](https://minecraft.wiki/images/Grass_Block_JE7_BE6.png)（300×300，Mojang 素材；仅个人非商业使用）。
- 参考截图仅用于布局/视角/字号校准；页面在运行时并不使用参考截图，背景是实时 WebGL 渲染的官方六面全景。
- Minecraft 是 Mojang Studios / Microsoft 的作品，本项目是非官方、仅用于个人学习与界面研究的前端复刻，不含任何官方游戏逻辑，也不代表 Mojang。请勿把提取的原版素材用于商业再分发。
