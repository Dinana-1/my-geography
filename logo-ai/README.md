# MY GEOGRAPHY 标题 · AI 生图记录

页面顶部的标题已从 Minecraft 主标题替换为 **MY GEOGRAPHY**（“我的地理”的英文），沿用 Minecraft 石头方块字的风格。副标题 `JAVA EDITION` 保留原版资源不变。

## 选用的成图

- 透明成品：`assets/ui/my-geography-title.png`（1204 × 171，实际显示 650 × 92.32）
- AI 原始输出：`logo-ai/ai-raw-white.png`（1344 × 512，白底，PNG 元数据内含完整 ComfyUI 工作流）
- 输入草图：`logo-ai/input-sketch.png`（用 Minecrafter 风格字形排出 `MY GEOGRAPHY` 作为构图/拼写骨架）
- 剪影遮罩：`logo-ai/silhouette-mask.png`（纯 alpha 遮罩，用于给 AI 输出做干净的无损透明裁切，避免白边）

## 生成方式

- 本机 **ComfyUI 0.46.0**，模型 `Illustrious-XL-v2.0.safetensors`
- 模式：`img2img`（以草图作为底图，保留 12 个字母的准确拼写，再由 AI 重绘石头表面与裂痕）
- 参数：`1344 × 512`、`steps 30`、`cfg 6.5`、`denoise 0.38`、`seed 4202`、`euler_ancestral / normal`
- 调用入口：`D:\VoiceLab\ComfyUI\tools\gen.py`

**正向提示词：**

```text
text logo spelling MY GEOGRAPHY, 3D carved stone block letters, rough gray granite texture, chipped stone, cracks, beveled edges, dark outline, deep extrusion, video game title logo, clean graphic design, pure white background, crisp, masterfully detailed stone, masterpiece, best quality
```

**负向提示词：**

```text
1girl, 1boy, person, people, human, character, anime, illustration, painting, lowres, blurry, jpeg artifacts, watermark, signature, extra letters, misspelled, gibberish, wrong text, colorful, gradient background, scenery, photorealistic, green, grass, moss
```

## 后期处理

1. 用草图剪影生成透明 alpha 遮罩，套在 AI 输出的 RGB 上，去掉白底并保留裂痕/描边；
2. 裁掉四周空白，仅保留 10 px 透明安全边距，得到 1204 × 171 的透明 PNG；
3. 在 `index.html` 中把原来的 `minecraft.png` 标题换成 `my-geography-title.png`，位置改为 `left:75px; top:49px; width:650px; height:92.32px`，仍位于原 800 × 450 舞台上方居中；原 `edition.png` 副标题与原版按钮布局保持不动。

草图骨架使用的 Minecrafter 字体来自 [cohlar/itc-week06-minecraft · fonts](https://github.com/cohlar/itc-week06-minecraft/tree/master/fonts)（Madpixel Designs 的 Minecrafter 字体），仅用于锁定字母形态；最终纹理、裂痕来自本地 AI 重绘。Minecraft 原版素材版权归 Mojang Studios 所有，本项目仅用于学习演示。
