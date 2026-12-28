# 应用本体题库文件夹（knowledge/libraries/）

这里的每个**子文件夹**就是一个可切换的题库，像插件一样各自携带：

1. 知识点库：该文件夹（含子目录）里的 `*.jsonl` 知识锚点；
2. 出题准则：`principles` / `guidelines.md` 等 Markdown 原文；
3. 标准题组模板：`templateFile` / `template.md` 等 Markdown 原文，以及 `manifest.json` 里的结构化配分、章节与权重。

初始自带 `human-geography/`（人文地理学：11 章 490 条锚点 + 用户提供的出题原则和标准题组模板 v1）。

## 新增题库：只要放进文件夹并刷新

1. 在 `knowledge/libraries/` 下新建一个普通文件夹，例如 `organochemistry/`；
2. 放入 `manifest.json`、出题准则 Markdown、题组模板 Markdown 和知识点 `*.jsonl`；
3. 回到应用刷新页面（或在「我的题库」点 **刷新题库**）。不需要重启 DeepSeek Harness、不需要改代码、不需要改其他题库。

> AI 通道每次读取 `/api/libraries` 都会重新扫描本文件夹，所以加入/改名/删除题库后刷新即生效。若某个文件夹格式有问题，它不会生效，但会在「我的题库」底部显示加载失败提示，其他题库照常可用。
>
> 用 `file://` 直接打开且未连接 AI 通道时，应用只能展示内置/上次同步缓存的题库；连接 AI 通道后才会发现新放入的文件夹。

## 最小目录结构

可参考相邻的 [`../library-template/`](../library-template/)，复制为 `knowledge/libraries/<你的题库>/` 后修改。

```
knowledge/libraries/<folder>/
├─ manifest.json          # 必需（也支持叫 library.json）
├─ guidelines.md          # 出题原则原文（或在 manifest.principles 指定文件名）
├─ template.md            # 题组模板原文（或在 manifest.templateFile 指定）
├─ scope.md               # 可选：范围与进度
└─ entries/ 或 AI版/ 或任意子目录/
   └─ *.jsonl             # 知识点锚点，一个 JSON 对象一行
```

`entries` 不需要在 manifest 里写路径：加载器会递归扫描题库文件夹内所有 `.jsonl` 文件。不要放 node_modules、备份 JSONL 之类无关文件；任何被扫到的 JSONL 行都必须是合法锚点。

## 知识点 JSONL 格式

每行一个 JSON 对象，示例（所有字段都必填，`id` 在题库内唯一）：

```json
{"id":"ORG-01-001","chapter":1,"topic":"共价键","kind":"definition","priority":"must","text":"共价键是原子间通过共用电子对形成的化学键。"}
```

- `id`：该题库内唯一的字符串，题目/存档/批改都用它回查；建议加学科前缀，避免与别的题库撞号。
- `chapter`：数字章节号；要和 `manifest.chapters[].chapter` 对得上（建议从 1 连续编号）。
- `priority`：`must` / `reading` / `reference` 三档之一，分别相当于“必背必记 / 必读 / 参考”。
- `text`：该锚点的正文，是命题和评分的唯一知识边界。
- `topic`、`kind`：可选（`topic` 会用于同主题上下文检索；不提供也行）。

**填空题特别限制**：填空题候选池只从 `priority=must` 抽出，而且 AI 会逐条判断是否适合严格挖空。若模板里有 `fill>0` 但题库没有 `must` 条目，生成会被服务端校验拒绝；可减少填空数或给条目设置合适的优先级。

## manifest.json 关键字段

```json
{
  "id": "organochemistry-v1",
  "title": "有机化学 · 课程知识库",
  "shortTitle": "有机化学",
  "version": "1.0.0",
  "description": "用于界面和存档显示的一句说明。",
  "source": "题库作者/来源说明（可省）",
  "chapters": [
    {"chapter": 1, "title": "绪论", "key": true, "defaultWeight": 3},
    {"chapter": 2, "title": "烃类", "key": false, "defaultWeight": 1}
  ],
  "template": {
    "name": "有机化学标准题组模板",
    "totalScore": 100,
    "timeLimit": 120,
    "typeCounts": {"choice": 10, "judgment": 5, "fill": 5, "term": 4, "concept": 2, "essay": 1},
    "perScore": {"choice": 1.5, "judgment": 1.5, "fill": 1.5, "term": 5, "concept": 5, "essay": 40}
  },
  "priorityWeights": {"must": 3, "reading": 2, "reference": 1},
  "essayReferenceChapters": [2],
  "principles": "guidelines.md",
  "templateFile": "template.md",
  "essayThemes": [
    {"id": "green-chemistry", "title": "绿色化学与可持续发展", "chapters": [2],
     "searchQuery": "site:gov.cn 绿色化学 可持续发展 政策 2025",
     "focus": "结合绿色化学理念和本课程知识，论述……并举例说明。"}
  ]
}
```

- `id` 是存档归属的稳定标识：**建好以后不要随便改**。改题库内容/版本号不会影响旧存档的引用快照；`id` 改了会被当成另一个题库。
- `template.typeCounts` / `perScore` 是打开组卷时的默认题量和相对分值权重。v2.11.0 起界面只改题量，按 `perScore` 权重自动归一化每题分值（允许 0.1 分微调）使总分恒为 100；`perScore` 仍作为旧接口的固定分值默认值，服务端兼容无 `slotScores` 的请求并继续校验总分 100。
- `chapters[].defaultWeight` 是章节默认抽题权重（0–10，0 表示不出该章）；`key: true` 的章会标记为重点章。
- `priorityWeights` 是三档优先级权重（0–10）。
- `essayReferenceChapters` 是论述题必须结合的“综合章节”，例如人文地理学为 `[11, 12]`；省略时会尝试用所有 `essayThemes` 章节的交集，再不行取最后一章。
- `essayThemes` 是论述题的真实国家战略主题（每个主题：标题、涉及的章节、联网检索词、题干方向）。生成一道论述题需要一个主题；默认模板有 1 道论述题并用联网检索核实国家战略材料；**要出多道论述题就配置多个不同主题**。没有配置时加载器会给一个通用兜底主题，最多能出 1 道论述。
- `principles` / `templateFile` 指向题库文件夹里的 Markdown 文件名（也可直接叫 `guidelines.md` / `template.md`，加载器会自动识别）。**这些原文会随该题库一起进入 AI 的出题提示**；批改按该题库的 anchors + 评分要点进行。
- 章节数不固定（默认支持任意章节数，权重界面会按两列滚动）；没有 `essayThemes`、没有 `essayReferenceChapters`、没有说明文档时加载器会给出 warnings，并在题组设置中反映。
- **出题模式（v2.12.0，可选）**：`defaultExamMode: "final"` + `examModes: [...]`。每个模式可配置 `id/label/description/useChapterWeights/curatedMix/mustMinRatio/priorityWeights/timeLimit/typeCounts/scoreWeights/typeLabels/guidelineFile`。`useChapterWeights:false` 时后端强制 chapterWeights 全1，并按章轮转；`curatedMix:false` 时 curatedRatio=0；`guidelineFile` 指向的 Markdown 会作为该模式专属规范进入生成提示。考研版（人文地理）用 `typeLabels.concept:"简答题"`，不新增题型。`coverage` 对象记录全章覆盖目标；`generation` 输出 `exam_mode/chapter_weighting/chapter_coverage/coverage_target/coverage_met/missing_chapters`。
- **课后题参考（可选，v2.12.0）**：`referenceQaFile` 指向结构化 JSON（`questions[]`，每项 `chapter/question/answer_key_points/answer_missing/question_type_hint`）；只按蓝图涉及的章节注入 `buildReferenceQaBlock`，作为论述/简答题的设问与层次参考，**不作为知识边界**。`课后题详解` 整理稿 68 题，6 题原答略；详见人文地理库 `课后题参考_2026-12-28.md`。

## 用户筛选题库（可选：`curatedPoolFile`）

人文地理学题库在 2026-12-28 已由用户要求 **删除旧五套 130 题**，新 `curated_pool.json` 来自用户《练习题及答案》PDF（118题：选择9/填空29/名词解释35/概念陈述45；无判断题/论述题；答案要点均取自PDF）。要启用它：

1. 把通过审题的题目 JSON 放在题库文件夹里，**扩展名必须是 `.json`，不要用 `.jsonl`**（加载器会递归扫描所有 `*.jsonl` 作为知识锚点，放错会污染锚点库）；
2. 在 `manifest.json` 写入 `"curatedPoolFile": "curated_pool.json"`，可选 `"curatedMixRatio": 0.5`（非论述题默认从精选池抽的比例，0–1；未写时回退读旧字段 `curatedMinRatio`，再默认 0.5）；
3. 题目 JSON 结构参考：`{ "id": "...", "counts": {...}, "questions": [ ... ] }`，每题至少有 `candidate_id`、`question_id`、`type`、`stem`、`reference_ids`、`primary_priority`、`score`，以及题型对应的 `options`/`answer`/`blanks`/`gradingCriteria`；`reference_ids` 必须都能在本库锚点中找到。

当前行为（v2.12.0）：`/api/generate-paper` 的 `curatedRatio`（0–1；未传时用 manifest 的 `curatedMixRatio`，默认 **0.5**）控制非论述题中精选池题的比例；生成器界面有 `题库 X% / AI Y%` 滑块（默认 50/50，步进 5%），0% 全部 AI 出题、100% 全部来自精选池（若库存不足则退到部分抽取 + AI 补齐）。题库题按题型配额、章节/优先级权重抽取并优先 `must`；剩余非论述题由 AI 按知识库现场生成后合并，整卷仍校验题型/配分与 `mustMinRatio=0.75`（新池 reading 偏多时会给 AI 子卷提高必背配额补足，实测21/27）；论述题始终由 AI 联网命题。**考研版** `curatedMix:false` 时不走此路径。`generation.curated_reuse` 会写 `ratio`/`target_count`/`used_count`/`used_ratio`/`ai_non_essay_count`/`ai_count`/`candidate_ids`，`slot_plan` 的 `curated:true` 标记来源；`/api/libraries` 的 `curatedCount`、`meta.curatedPool`、`meta.curatedMixRatio` 供「我的题库」/组卷界面使用。

人工筛选 v2 稿里的“作答提示：可从 N 个方面作答”不写入题目字段，由前端按 `gradingCriteria.length` 即时计算；评分要点按方面归并，N 就是方面数。

## 存档如何记住“对应题库”

新生成存档会记录：

- `library_id` / `library_title` / `library_version`：这套卷出自哪个题库；
- `library_snapshot`：生成时该卷实际引用到的知识锚点原文、章节标题和准则文件名（只保存实际用到的条目，不复制整库）；
- 题目仍以 `reference_ids` 指向锚点。

之后在「我的题库」切到任何别的库，**原有存档不删不改**；从旧存档进入成绩/答卷时，仍用该存档自己的 `library_id` + `library_snapshot` 解析知识依据，交卷批改也把该存档的 `libraryId` + `librarySnapshot` 发给 AI 通道。即使对应题库文件夹后来改名/移走，已生成存档仍能从快照显示知识依据并正常批改（若没有快照的旧版本存档，则回退到它当时用的内置人文地理题库）。

新增/修改题库后想验证：打开「我的题库」，刷新后看条目数、章节数、准则/模板文件名是否正确；选中它后打开「生成新的套题」，顶部应显示 `知识库：<shortTitle> · N 条锚点`，配分和权重默认值来自该题库。
