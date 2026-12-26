# 元旦华哥 · 透明抠图记录（v2.8.0）

用户上传的原始图片是 1158 × 832 的不透明屏幕截图（`source.png`）。元旦当天开屏结束后，
`assets/ui/newyear-huage.png` 会从主界面左侧缓慢滑入，停在菜单按钮后面（只在 `main` 屏显示）。

## 处理步骤

1. **人像分割**：用本机 ComfyUI 0.46.0 的 `birefnet.safetensors`（ComfyUI 内置 `LoadBackgroundRemovalModel` /
   `RemoveBackground` 的同一模型，ModelScope `modelscope/BiRefNet`）在 1024 分辨率下推理，得到软 alpha 蒙版
   `birefnet_mask.png`。头发、耳朵、红色衣领和肩部轮廓都保留，背景的枫叶、烟花、花枝被去掉。
2. **修掉截图工具栏**：原图顶部中央 x≈465–579、y≈27–89 有一个深灰色截图工具条，盖住了一小块发顶。
   把发顶轮廓从左侧发际线平滑接到 x≈580、y≈56，并用右侧未遮挡的头发镜像（以 x≈580 为轴）补回纹理。
3. **修掉遮在左肩的绿叶**：BiRefNet 把绿叶判为背景，在左肩/花朵处留下缺口。先把缺口的轮廓补连续，
   再把缺口处的 RGB 用周围衣料/花朵颜色 inpaint 填充；最后把残留的绿色像素清掉。
4. **收边**：alpha 做 0.8px 羽化并收紧一点外溢；裁到 (193,27)–(1158,832)，得到 **965 × 805** 的透明 PNG
   `assets/ui/newyear-huage.png`（约 705KB）。原始截图 `source.png`、BiRefNet 蒙版 `birefnet_mask.png`、
   成品 `cutout.png` 都留在本文件夹。

## 页面行为

- 只在**本地日期为 1 月 1 日**、开屏动画完全结束、当前 `main` 屏幕、未退出黑屏时显示；其它日期/子界面完全隐藏。
- 进入主界面后，`#newyear-huage` 从 `translateX(-112%)` 在 **3.4 秒**内缓慢滑到 `translateX(0)`，同时 0.9 秒淡入；
  因为 z-index 为 1（低于 `#screens` 的 2），华哥在菜单按钮和标题后面，不会挡住任何按钮（`pointer-events:none`）。
- 从子界面回到主界面、退出黑屏后回主界面、或跨零点进入 1 月 1 日时，都会重新从左侧滑入；离开主界面立即隐藏。
- `prefers-reduced-motion` 下走全站统一规则，入场动画变为即时显示。

对应实现：`app.js` 的 `newYearGuestEl / shouldShowNewYearGuest / syncNewYearGuest`；
`styles.css` 的 `#newyear-huage` / `.is-in`；`index.html` 的 `<img id="newyear-huage">`。
`window.__MC.newYearGuestShown` / `newYearGuest` 可调试。截图预览：`../preview-newyear-huage.png`。
