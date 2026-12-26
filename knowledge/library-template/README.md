# 新题库模板（复制我）

1. 把整个 `library-template` 文件夹复制到 `knowledge/libraries/` 下，并改文件夹名为你的题库名（例如 `organic-chemistry`）。
2. 修改 `manifest.json`：
   - `id` 改成唯一、稳定的题库 id（建议英文小写 + 版本号；以后不要随便改）；
   - `title` / `shortTitle` / `version` / `description` 改成你的题库信息；
   - `chapters` 改成你的章名与权重；章数可改；
   - `template.typeCounts` / `perScore` 可以是你的默认卷面配分（必须能合计为 100；组卷时还可调）；
   - `essayReferenceChapters` 改成你的“综合章节”；`essayThemes` 改成需要联网核实的真实国家战略主题（多个主题才能出多道论述题）；
   - `principles` / `templateFile` 指向你的出题原则与模板文件。
3. 修改 `guidelines.md`、`template.md`（以及可选的 `scope.md`），它们会随题库一起进入 AI 的出题提示，并在「我的题库 → 查看出题准则与模板」中显示。
4. 把 `entries.example.jsonl` 改名为例如 `entries.jsonl`，按同样格式写入你的知识锚点（每行一个 JSON；`id/chapter/priority/text` 必填，`priority` 为 must/reading/reference）。可以分多个 `.jsonl` 文件，也可放在子文件夹里。
5. 回到应用刷新页面，打开「我的题库」：应当看到你的新题库；选中后打开「生成新的套题」，顶部、章节权重和默认配分都应来自你的题库。若底部显示加载失败，按提示修正对应文件后再点「刷新题库」。

完整字段说明和 JSONL 格式见 `knowledge/libraries/README.md`；应用内的题库列表与 AI 通道扫描到的是同一批文件夹。
