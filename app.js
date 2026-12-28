/* ==========================================================================
   Minecraft Java Edition 1.21.10 — Main Menu Replica
   A dependency-free, offline interactive recreation.
   - Authentic 1.21.10 panorama cubemap (rendered live with WebGL2)
   - Authentic title artwork / widgets / icon sprites
   - Pixel text rendered from the game's own bitmap + Unifont glyph data
   - Keyboard, pointer, sound, responsive scaling and reduced-motion support
   ========================================================================== */
(() => {
  'use strict';

  const STAGE_W = 800;
  const STAGE_H = 450;
  const GS = 1.875;          // reference pixels per Minecraft GUI pixel
  const UNIT = GS / 2;       // CSS px per logical font source pixel
  const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const stage = $('#stage');
  const sub = $('#screen-sub');
  const mainScreen = $('#screen-main');
  const toastEl = $('#toast');
  const tooltipEl = $('#tooltip');
  const byeEl = $('#bye');
  const newYearGuestEl = $('#newyear-huage');
  const mainMusicEls = {
    normal: $('#main-music'),
    newyear: $('#main-music-newyear'),
  };
  let mainMusicEl = mainMusicEls.normal;
  const MAIN_MUSIC_PREFS_KEY = 'my-geography.main-music.v1';

  const COL = {
    white: '#ffffff',
    whiteShadow: '#3f3f3f',
    disabled: '#a0a0a0',
    disabledShadow: '#282828',
    hint: '#d0d0d0',
    hintShadow: '#333333',
    dim: '#dddddd',
    dimShadow: '#333333',
    yellow: '#ffff00',
    yellowShadow: '#3f3f00',
  };

  const state = {
    locale: 'zh_cn',
    screen: 'main',
    returnTo: 'main',
    bye: false,
    options: {
      fov: 85,
      renderDistance: 12,
      master: 100,
      music: 70,
      mainMusicOn: true,
      musicTrack: 'normal',
      graphics: 'fancy',
      particles: 'all',
      viewBobbing: true,
      autoJump: false,
    },
    accessibility: {
      narrator: 'off',
      subtitles: false,
      menuBlur: 45,
      panoramaSpeed: 100,
    },
    archives: [],
    selectedArchiveId: null,
    activeExamId: null,
    modalType: null,
    archiveScroll: 0,
    activeLibraryId: null,
    libraryScroll: 0,
    librarySyncing: false,
    lastPlan: null,
    _cleanup: null,
  };

  try {
    const savedMusic = JSON.parse(localStorage.getItem(MAIN_MUSIC_PREFS_KEY) || 'null');
    if (savedMusic && typeof savedMusic === 'object') {
      if (typeof savedMusic.mainMusicOn === 'boolean') state.options.mainMusicOn = savedMusic.mainMusicOn;
      if (Number.isFinite(Number(savedMusic.music))) {
        state.options.music = Math.max(0, Math.min(100, Math.round(Number(savedMusic.music))));
      }
      if (savedMusic.musicTrack === 'normal' || savedMusic.musicTrack === 'newyear') {
        state.options.musicTrack = savedMusic.musicTrack;
      }
    }
  } catch (_) { /* localStorage may be unavailable on file:// in some browsers */ }

  const EXTRA_TEXT = {
    zh_cn: {
      noWorlds: '尚未创建任何世界',
      noWorldsHint: '点击“创建新的世界”开始你的冒险。',
      demoUnavailable: '界面演示：这里不会真正进入游戏。',
      demoWorld: '界面演示：这里不会真的生成世界。',
      demoFeature: '界面演示：这个功能暂未实现。',
      realmsBody: '无法连接到 Realms',
      realmsHint: '这是一个离线界面演示，Realms 服务尚未连接。',
      byeTitle: '游戏已退出',
      byeHint: '点击任意位置返回主菜单',
      languageHint: '演示包含 简体中文 与 English (US)，点击即可实时切换。',
      langZh: '简体中文（中国大陆）',
      langEn: 'English (United States)',
      archiveTitle: '套题存档',
      noArchives: '还没有套题存档',
      noArchivesHint: '点击“创造新的套题”开始你的第一套练习。',
      enterSelected: '进入选中的套题',
      createNewPaper: '创造新的套题',
      redoPaper: '重做',
      submitPaper: '交卷',
      deletePaper: '删除',
      backButton: '返回',
      paperName: '地理套题 %s',
      archiveMeta: '%s题 · %s分钟 · %s',
      statusNew: '未开始',
      statusProgress: '进行中 · 已答 %s/%s',
      statusSubmitted: '已交卷 · 得分 %s/%s',
      archiveScrollUp: '显示更早的存档',
      archiveScrollDown: '显示更新的存档',
      builderTitle: '生成新的套题',
      builderComposition: '题目构成',
      builderTotal: '题目数量：共 %s 题',
      builderTime: '限时：%s 分钟',
      builderCuratedMixLabel: '题库 %s% / AI %s%',
      builderCuratedMixNone: '此题库没有精选池，全部由 AI 出题',
      builderExamModeLabel: '出题模式',
      builderModeFinal: '大学期末版',
      builderModePostgrad: '考研版',
      builderModeAria: '切换到%s',
      builderPostgradHint: '考研版：不设章节权重，全章均衡覆盖；更重比较、机制与跨章节综合。',
      builderPostgradNoChaptersTitle: '考研版：不设章节权重',
      builderPostgradNoChaptersBody: '所有章节等权并按章轮转覆盖，不再区分重点章。仍可调整优先级权重；题目更难、更综合，全部 AI 新命题。',
      builderPostgradWeightSummary: '考研版：全章均衡（无章节权重） ｜ must×%s reading×%s reference×%s',
      builderCuratedMixPostgrad: '考研版：AI 全新命题（不取用题库旧题）',
      builderMixHint: '题库 %s 题 + AI %s 题（含 %s 道论述）；分值按题量自动配（论述高、选填低），合计 100 分。',
      builderMixHintNone: '此题库未配置精选池，全部由 AI 出题；论述题始终联网命题。',
      builderTimeHint: '作答进度会自动保存；时间到会自动交卷。',
      builderConfirm: '生成并创建存档',
      builderDec: '%s 题量减一',
      builderInc: '%s 题量加一',
      builderCreated: '已生成《%s》并创建存档',
      builderNoQuestions: '至少需要选择一道题。',
      creatorFooter: '创作声明：本软件由B站@几狐学制作，完全免费，坚决拒绝盗搬和二次收费，违者必究！',
      creatorButton: '创作声明',
      creatorTitle: '创作声明',
      creatorByline: '制作者：B站 @几狐学',
      creatorStatement: '本软件由B站@几狐学制作，完全免费，坚决拒绝盗搬和二次收费，违者必究！',
      creatorNote: '本软件为作者免费分享作品，不向任何人收取费用。请认准原作者 B站 @几狐学；如你是付费购买的本软件，请立即向卖家维权。',
      creatorWarning: '未经作者许可，禁止盗搬、转载售卖、二次收费或冒充原作者。请尊重原创，违者必究！',
      creatorBack: '返回设置',
      confirmDeleteTitle: '删除存档',
      confirmDeleteBody: '确定要删除《%s》吗？\n此操作不可恢复。',
      confirmRedoTitle: '重做套题',
      confirmRedoBody: '确定要重做《%s》吗？\n当前作答记录将被清空。',
      confirmSubmitTitle: '确认交卷',
      confirmSubmitBody: '确定要交卷吗？\n已作答 %s 题，未作答 %s 题。',
      submittedToast: '已交卷：得分 %s / %s 分',
      timeUpToast: '时间到，已自动交卷。',
      questionProgress: '第 %s / %s 题',
      submittedScore: '已交卷 · 得分 %s / %s',
      timeRemaining: '剩余时间 %s',
      reviewLabel: '查看答卷',
      singleChoice: '选择题',
      prevQuestion: '上一题',
      nextQuestion: '下一题',
      alreadySubmitted: '已交卷',
      backToArchives: '返回存档',
      yourAnswer: '你的答案：%s',
      correctAnswer: '正确答案：%s',
      notAnswered: '未作答',
      explanation: '解析：%s',
      progressHint: '点击选项作答，进度会自动保存。',
      reviewHint: '绿色框为正确答案；红色框为你的错误选择。',
      aiStatusConnected: 'AI 已连接',
      aiStatusDisconnected: 'AI 未连接',
      aiNotConnectedTitle: '您没有连接ai',
      aiNotConnectedDesc: '打开这个应用，把它拖拽进 DeepSeek 对话，\n即可自动连接专用 AI 通道。',
      aiDragCardTitle: '拖我到 DeepSeek 连接',
      aiDragCardHint: '按住卡片拖进 DeepSeek 对话并发送',
      aiInstallHint: '或把桌面快捷方式「我的地理」/ 整个应用文件夹拖进 DeepSeek，让它安装并启用。\n本地插件路径：%s',
      aiInstallHintFallback: '请把整个应用文件夹拖进 DeepSeek，让它安装并启用专用 AI 通道。',
      aiRetry: '重新检测',
      aiCopyInstruction: '复制连接指令',
      aiCopiedToast: '连接指令已复制，粘贴到 DeepSeek 对话并发送即可。',
      aiConnectedToast: '已连接 DeepSeek，可以生成套题了。',
      aiReconnectToast: 'AI 通道已自动连接',
      aiCopyFailed: '复制失败，请手动拖拽连接卡或复制上面的路径。',
      builderGeneratingTitle: 'AI 正在出题',
      gradingTitle: 'AI 正在批改',
      gradingHint: '正在依据你的知识库与评分要点批改主观题（含图片），并计算逐题得分，请稍候。',
      aiErrorTitle: 'AI 出了点问题',
      aiGradeErrorTitle: 'AI 批改失败',
      aiErrorHint: '没有创建或修改存档，请稍后重试。',
      aiRetryAction: '重试',
      aiBackAction: '知道了',
      builderRangeNote: '覆盖板块：地球与地图 / 自然地理 / 人文地理 / 区域地理',
      builderPointsNote: '分值：单选 2 分 · 简答 5 分 · 论述 10 分',
      builderTotalPoints: '题目数量：共 %s 题 · 满分 %s 分',
      builderAIHint: 'AI 将根据构成原创题目和评分标准；作答自动保存，时间到自动交卷。',
      pointEach: '%s 分/题',
      shortAnswerLabel: '简答题',
      essayLabel: '论述题',
      answerPlaceholderShort: '在这里输入简答要点…',
      answerAspectsHint: '作答提示：可从 %s 个方面作答。',
      mainMusicLabel: '主界面音乐',
      mainMusicTapToPlay: '浏览器限制了自动播放：点击页面任意位置即可开启主界面音乐。',
      musicTrackLabel: '音乐曲目',
      musicTrackNormal: '常规',
      musicTrackNewyear: '元旦特辑',
      musicTrackAutoToday: '元旦特辑（今日自动）',
      musicTrackLockedToday: '今天是 1 月 1 日，自动播放元旦特辑；其他日期可在设置里切换曲目。',
      musicTrackHint: '平时可切换常规曲与元旦特辑；1 月 1 日当天自动使用元旦特辑。',
      answerPlaceholderEssay: '在这里输入你的论述…',
      imagesDropEmpty: '拖入图片，或点击添加（会随答案一起发给 AI）',
      imagesDropMore: '继续拖入 / 点击添加（最多 %s 张）',
      imagesDropActive: '松开鼠标，把图片发给 AI',
      imageLimitToast: '每道题最多上传 %s 张图片。',
      imageOnlyToast: '只能拖入图片文件（PNG / JPG / WebP / GIF）。',
      imageReadError: '图片读取失败或过大，请换一张试试。',
      imageRemoveLabel: '移除这张图片',
      imageReadyHint: '已添加 %s 张图片，交卷时会随答案一起发给 AI。',
      gradeImageNote: '含 %s 张图片',
      questionScore: '本题得分：%s / %s 分',
      yourAnswerHeading: '你的作答',
      aiFeedback: 'AI 评语：%s',
      referenceAnswerHeading: '参考答案',
      gradingCriteriaHeading: '评分要点',
      noAnswerText: '（未作答）',
      objectiveFeedbackWrong: '回答错误，正确答案是 %s。',
      objectiveFeedbackUnanswered: '未作答，正确答案是 %s。',
      resultTitle: '考试成绩',
      resultScoreLine: '总得分：%s / %s 分 · 得分率 %s%',
      resultListHint: '逐题得分（点击题目可查看原题、你的作答和解析）',
      resultRow: '第 %s 题 · %s · %s / %s 分',
      viewFullPaper: '查看整张试卷',
      backToResult: '返回成绩单',
      confirmSubmitSubjective: '交卷后 AI 将依据知识库批改名词解释、概念陈述、论述题等主观题，并生成逐题得分。',
      progressHintSubjective: '作答会自动保存；交卷后由 AI 依据知识库评分。',
      notConnectedReason: '连接状态：%s',
      aiTagline: '专用 AI 通道 · 成绩只显示在这里',
      aiGradedLabel: 'AI 批改',
      judgmentLabel: '判断题',
      fillLabel: '填空题',
      termLabel: '名词解释',
      conceptLabel: '概念陈述',
      chapterTag: '第 %s 章 %s',
      kbSummary: '知识库：人文地理学 · 709 条锚点',
      builderSpecBadge: '题库模板 · 满分 100 分',
      builderColType: '题型',
      builderColCount: '题量',
      builderColScore: '每题分值（自动）',
      builderColSubtotal: '小计',
      builderGroupSummary: 'A 类 %s 分 · B 类 %s 分 · C 类 %s 分　｜　总分 %s / 100 分',
      builderWeightSummary: '权重：重点章×%s 其他章×%s ｜ must×%s reading×%s reference×%s',
      builderResetTemplate: '恢复标准模板',
      builderWeightsButton: '权重与规范',
      builderScoreAria: '%s 自动每题分值',
      builderTotalInvalid: '总分必须正好 100 分；当前为 %s 分。',
      builderKBHint: '题库题复用已审核精选（必背优先），其余 AI 依知识库新出；论述题始终 AI 联网命题。',
      builderTooMany: '题量偏多：当前共 %s 题，最多 40 题。',
      builderWeightsTitle: '内容权重与出题规范',
      builderWeightsHint: '只影响抽题概率，不改分值或评分。',
      builderChapterWeightsHeading: '章节权重（可单独调整；0 表示不出该章）',
      builderPriorityWeightsHeading: '知识点优先级权重',
      builderKeyChaptersNote: '默认重点章：第 1、2、3、4、6、7、11 章（×3）；其余章 ×1。',
      builderBackToTypes: '返回题型与配分',
      builderResetWeights: '恢复默认权重',
      builderWeightsInvalid: '章节权重与优先级权重至少要各有一个大于 0。',
      builderChapterWeightAria: '第 %s 章权重',
      builderPriorityWeightAria: '%s 优先级权重',
      knowledgeBasisHeading: '知识库依据（命题与评分）',
      policySourcesHeading: '国家战略材料（联网核验）',
      kbPriorityMust: '必背',
      kbPriorityReading: '必读',
      kbPriorityReference: '参考',
      fillAnswerHeading: '填空作答',
      fillInputAria: '第 %s 空答案',
      fillInputPlaceholder: '填写第 %s 空答案',
      blankLabel: '第 %s 空',
      fillHint: '按空填写；可接受同义答案，按既定答案本地判分。',
      fillCorrectAnswers: '第 %s 空参考答案：%s',
      fillYourAnswer: '第 %s 空：%s',
      correctLabel: '正确',
      wrongLabel: '错误',
      progressHintFill: '填写后自动保存；按既定答案本地判分。',
      builderGeneratingHint: '正在按题库组卷：题库题复用已审核精选，其余由 AI 新出，论述题联网核验，请稍候。',
      builderGeneratingHintFmt: '正在按《%s》题库组卷：题库抽题 %s%，其余由 AI 新出，论述题联网核验，请稍候。',
      worldgenAria: '正在生成新的套题世界',
      worldgenTitle: '正在生成新的世界',
      worldgenSubTitle: 'Loading world · Building terrain',
      worldgenStageBuilding: '正在构建地形… %s%',
      worldgenStagePreparing: '正在准备生成区域：%s%',
      worldgenStageFinishing: '正在加载地形… %s%',
      worldgenStageDone: '正在进入世界…',
      worldgenTip1: '提示：先想清楚题目的核心概念，再组织答案。',
      worldgenTip2: '提示：论述题先列要点，再逐条展开论证。',
      worldgenTip3: '提示：选择题先排除明显错误的选项。',
      worldgenTip4: '提示：错题比新题更值得回头复习。',
      worldgenTip5: '提示：题库题来自已审核精选池，论述题始终由 AI 联网命题。',
      worldgenTip6: '提示：生成期间请保持 DeepSeek Harness 运行。',
      kbSummaryDynamic: '知识库：%s · %s 条锚点',
      myLibrariesButton: '我的题库',
      myLibrariesTitle: '我的题库',
      myLibrariesHint: '切换当前出题题库只影响之后生成的题目；已有存档保持不变，批改时仍使用它自己的题库。',
      myLibrariesActiveTag: '当前使用',
      myLibrariesBuiltinTag: '初始自带',
      myLibrariesCount: '%s 条锚点 · %s 章',
      myLibrariesCuratedCount: '精选%s题',
      myLibrariesPriorities: 'must %s · reading %s · ref %s',
      myLibrariesCurrentTitle: '当前使用的题库',
      myLibrariesGuidelineStatus: '出题准则：%s',
      myLibrariesTemplateStatus: '题组模板：%s',
      myLibrariesMissing: '未提供',
      myLibrariesVersionLine: 'v%s · %s',
      myLibrariesViewGuidelines: '查看出题准则与模板',
      myLibrariesRefresh: '刷新题库',
      myLibrariesRefreshing: '正在读取题库…',
      myLibrariesRefreshed: '已刷新：%s 个可用题库',
      myLibrariesRefreshError: '刷新题库失败：%s',
      myLibrariesSourceServer: '已连接 · 实时读取 knowledge/libraries/ 中 %s 个可用题库',
      myLibrariesSourceCache: '离线 · 显示上次同步的 %s 个题库',
      myLibrariesSourceBundled: '初始自带 · %s 个题库（连接 AI 通道后可发现新题库）',
      myLibrariesPathHint: '新增题库：把题库文件夹放进 knowledge/libraries/，刷新本页或点“刷新题库”',
      myLibrariesInvalidShort: '有 %s 个题库加载失败：%s',
      myLibrariesNone: '没有可用题库',
      myLibrariesNoneHint: '请把题库文件夹放进 knowledge/libraries/ 后点“刷新题库”。',
      myLibrariesSwitchToast: '已切换当前题库：%s',
      myLibrariesGuidelinesModalTitle: '出题准则与模板 · %s',
      myLibrariesGuidelinesHint: '来自该题库文件夹；生成与批改按这份准则执行',
      myLibrariesPrinciplesLabel: '出题原则',
      myLibrariesTemplateLabel: '题组模板',
      myLibrariesScopeLabel: '范围与进度',
      myLibrariesNoGuideline: '（此题库未提供这份文档；使用内置通用约束）',
      myLibrariesScrollUp: '向上翻题库',
      myLibrariesScrollDown: '向下翻题库',
      myLibrariesPage: '%s–%s / %s',
      archiveLibraryLabel: '题库：%s',
    },
    en_us: {
      noWorlds: 'No saved worlds yet',
      noWorldsHint: 'Click “Create New World” to start an adventure.',
      demoUnavailable: 'Interface demo: this will not actually start the game.',
      demoWorld: 'Interface demo: no world will really be generated.',
      demoFeature: 'Interface demo: this feature is not implemented.',
      realmsBody: 'Unable to connect to Realms',
      realmsHint: 'This is an offline interface demo. The Realms service is not connected.',
      byeTitle: 'Game closed',
      byeHint: 'Click anywhere to return to the title screen',
      languageHint: 'This demo includes 简体中文 and English (US). Click to switch live.',
      langZh: '简体中文（中国大陆）',
      langEn: 'English (United States)',
      archiveTitle: 'Paper Archives',
      noArchives: 'No paper archives yet',
      noArchivesHint: 'Click “Create New Paper” to start your first geography set.',
      enterSelected: 'Open Selected Paper',
      createNewPaper: 'Create New Paper',
      redoPaper: 'Redo',
      submitPaper: 'Submit',
      deletePaper: 'Delete',
      backButton: 'Back',
      paperName: 'Geography Set %s',
      archiveMeta: '%s Q · %s min · %s',
      statusNew: 'Not started',
      statusProgress: 'In progress · %s/%s',
      statusSubmitted: 'Score %s/%s',
      archiveScrollUp: 'Show older archives',
      archiveScrollDown: 'Show newer archives',
      builderTitle: 'Generate New Paper',
      builderComposition: 'Question Mix',
      builderTotal: 'Total questions: %s',
      builderTime: 'Time limit: %s min',
      builderCuratedMixLabel: 'Bank %s% / AI %s%',
      builderCuratedMixNone: 'No curated pool in this bank — all questions AI-written.',
      builderExamModeLabel: 'Exam mode',
      builderModeFinal: 'Final exam',
      builderModePostgrad: 'Postgraduate',
      builderModeAria: 'Switch to %s',
      builderPostgradHint: 'Postgraduate: no chapter weights, balanced all-chapter coverage; harder synthesis and comparison.',
      builderPostgradNoChaptersTitle: 'Postgraduate: chapter weights are off',
      builderPostgradNoChaptersBody: 'All chapters are equally weighted and covered in rotation; key/non-key chapters are no longer differentiated. Priority weights remain editable; questions are harder, more comprehensive, all AI-written.',
      builderPostgradWeightSummary: 'Postgraduate: all chapters equal (no chapter weights)  |  must×%s reading×%s reference×%s',
      builderCuratedMixPostgrad: 'Postgraduate: all-new AI paper (curated pool not used)',
      builderMixHint: '%s bank + %s AI (incl. %s essays); points auto-balanced by count (essays high, objective low) to 100.',
      builderMixHintNone: 'No curated pool in this bank — all questions AI-written; essays always AI + web.',
      builderTimeHint: 'Progress is saved automatically. The paper auto-submits when time runs out.',
      builderConfirm: 'Generate & Save Archive',
      builderDec: 'Decrease %s count',
      builderInc: 'Increase %s count',
      builderCreated: 'Generated “%s” and created an archive.',
      builderNoQuestions: 'Choose at least one question.',
      creatorFooter: 'Creator: Bilibili @几狐学 · 100% free · No re-upload or paid resale.',
      creatorButton: 'Creator statement',
      creatorTitle: 'Creator Statement',
      creatorByline: 'Creator: Bilibili @几狐学',
      creatorStatement: 'Created by Bilibili @几狐学. This software is 100% free. Re-uploading or paid resale is prohibited; violators will be held accountable.',
      creatorNote: 'This software is shared for free by its author. If you paid for it, please seek a refund from the seller.',
      creatorWarning: 'Do not re-upload, resell, charge for, or impersonate this work. Violators will be held accountable.',
      creatorBack: 'Back to Options',
      confirmDeleteTitle: 'Delete Archive',
      confirmDeleteBody: 'Delete “%s”?\nThis cannot be undone.',
      confirmRedoTitle: 'Redo Paper',
      confirmRedoBody: 'Redo “%s”?\nCurrent answers will be cleared.',
      confirmSubmitTitle: 'Submit Paper',
      confirmSubmitBody: 'Submit now?\nAnswered: %s, unanswered: %s.',
      submittedToast: 'Submitted: score %s / %s',
      timeUpToast: 'Time is up — your paper was submitted automatically.',
      questionProgress: 'Question %s / %s',
      submittedScore: 'Submitted · Score %s / %s',
      timeRemaining: 'Time left %s',
      reviewLabel: 'Answer Review',
      singleChoice: 'Multiple Choice',
      prevQuestion: 'Previous',
      nextQuestion: 'Next',
      alreadySubmitted: 'Submitted',
      backToArchives: 'Back to Archives',
      yourAnswer: 'Your answer: %s',
      correctAnswer: 'Correct answer: %s',
      notAnswered: 'Not answered',
      explanation: 'Explanation: %s',
      progressHint: 'Choose an option. Progress is saved automatically.',
      reviewHint: 'Green = correct answer; red = your wrong choice.',
      aiStatusConnected: 'AI connected',
      aiStatusDisconnected: 'AI offline',
      aiNotConnectedTitle: 'You are not connected to AI',
      aiNotConnectedDesc: 'Open this app and drag it into a DeepSeek chat;\nthe dedicated AI channel will connect automatically.',
      aiDragCardTitle: 'Drag me into DeepSeek',
      aiDragCardHint: 'Drag into a DeepSeek chat, then send',
      aiInstallHint: 'Or drop the desktop shortcut “我的地理” / the whole app folder into DeepSeek and ask it to install and enable it.\nLocal plugin path: %s',
      aiInstallHintFallback: 'Drop the whole app folder into DeepSeek and ask it to install and enable the dedicated AI channel.',
      aiRetry: 'Check again',
      aiCopyInstruction: 'Copy connect prompt',
      aiCopiedToast: 'Connect prompt copied. Paste it into DeepSeek and send.',
      aiConnectedToast: 'Connected to DeepSeek. You can now generate papers.',
      aiReconnectToast: 'AI channel connected automatically',
      aiCopyFailed: 'Copy failed. Drag the card or copy the path above.',
      builderGeneratingTitle: 'AI is writing your paper',
      gradingTitle: 'AI is grading',
      gradingHint: 'Grading subjective responses (including images) against your knowledge base and rubrics, then calculating per-question scores.',
      aiErrorTitle: 'Something went wrong with AI',
      aiGradeErrorTitle: 'AI grading failed',
      aiErrorHint: 'No archive was created or changed. Please try again.',
      aiRetryAction: 'Retry',
      aiBackAction: 'OK',
      builderRangeNote: 'Modules: Earth & Maps, Physical, Human, Regional',
      builderPointsNote: 'Points: choice 2 · short 5 · essay 10',
      builderTotalPoints: 'Total: %s Q · %s pts',
      builderAIHint: 'AI writes questions & rubrics; answers autosave; auto-submit.',
      pointEach: '%s pts each',
      shortAnswerLabel: 'Short Answer',
      essayLabel: 'Essay',
      answerPlaceholderShort: 'Type your short answer here…',
      answerAspectsHint: 'Hint: you can answer in %s aspects.',
      mainMusicLabel: 'Main menu music',
      mainMusicTapToPlay: 'Autoplay is blocked by the browser: click anywhere on the page to start the main menu music.',
      musicTrackLabel: 'Music track',
      musicTrackNormal: 'Default',
      musicTrackNewyear: 'New Year',
      musicTrackAutoToday: 'New Year (auto today)',
      musicTrackLockedToday: 'Today is January 1, so the New Year track plays automatically. Tracks can be switched in Settings on other days.',
      musicTrackHint: 'Switch between the default track and the New Year special; on January 1 the New Year track is used automatically.',
      answerPlaceholderEssay: 'Write your essay here…',
      imagesDropEmpty: 'Drop images here, or click to add (sent to AI with your answer)',
      imagesDropMore: 'Drop more / click to add (max %s)',
      imagesDropActive: 'Release to attach the image(s) for AI',
      imageLimitToast: 'Up to %s images per question.',
      imageOnlyToast: 'Only image files can be dropped (PNG / JPG / WebP / GIF).',
      imageReadError: 'Could not read this image or it is too large. Try another one.',
      imageRemoveLabel: 'Remove this image',
      imageReadyHint: '%s image(s) added; they will be sent to AI with your answer.',
      gradeImageNote: '%s image(s)',
      questionScore: 'Score: %s / %s pts',
      yourAnswerHeading: 'Your Answer',
      aiFeedback: 'AI feedback: %s',
      referenceAnswerHeading: 'Reference Answer',
      gradingCriteriaHeading: 'Grading Criteria',
      noAnswerText: '(No answer)',
      objectiveFeedbackWrong: 'Incorrect. The correct answer is %s.',
      objectiveFeedbackUnanswered: 'Not answered. The correct answer is %s.',
      resultTitle: 'Exam Result',
      resultScoreLine: 'Total: %s / %s points · %s%',
      resultListHint: 'Per-question scores — click a question to review it',
      resultRow: 'Q%s · %s · %s / %s pts',
      viewFullPaper: 'View Full Paper',
      backToResult: 'Back to Result',
      confirmSubmitSubjective: 'On submit, AI will grade term explanations, concept statements and essays against the knowledge base and produce per-question scores.',
      progressHintSubjective: 'Answers save automatically; AI grades them against the knowledge base after submission.',
      notConnectedReason: 'Connection: %s',
      aiTagline: 'Dedicated AI channel · scores stay in this app',
      aiGradedLabel: 'AI graded',
      judgmentLabel: 'True / False',
      fillLabel: 'Fill in the Blanks',
      termLabel: 'Term Explanation',
      conceptLabel: 'Concept Statement',
      chapterTag: 'Chapter %s · %s',
      kbSummary: 'Knowledge base: Human Geography · 709 anchors',
      builderSpecBadge: 'Bank template · 100 pts',
      builderColType: 'Type',
      builderColCount: 'Count',
      builderColScore: 'Points each (auto)',
      builderColSubtotal: 'Subtotal',
      builderGroupSummary: 'Class A %s · Class B %s · Class C %s  |  Total %s / 100',
      builderWeightSummary: 'Weights: key×%s other×%s | must×%s reading×%s reference×%s',
      builderResetTemplate: 'Reset template',
      builderWeightsButton: 'Weights & rules',
      builderScoreAria: '%s auto points each',
      builderTotalInvalid: 'Total must be exactly 100; currently %s.',
      builderKBHint: 'Curated items are reused; the rest are AI-written from the KB; essays always AI + web.',
      builderTooMany: 'Too many questions: %s selected, maximum is 40.',
      builderWeightsTitle: 'Content weights & authoring rules',
      builderWeightsHint: 'Affects selection only, not points or grading.',
      builderChapterWeightsHeading: 'Chapter weights (adjust individually; 0 excludes a chapter)',
      builderPriorityWeightsHeading: 'Knowledge-anchor priority weights',
      builderKeyChaptersNote: 'Default key chapters: 1, 2, 3, 4, 6, 7, 11 (×3); others ×1.',
      builderBackToTypes: 'Back to types & points',
      builderResetWeights: 'Reset default weights',
      builderWeightsInvalid: 'At least one chapter weight and one priority weight must be above 0.',
      builderChapterWeightAria: 'Chapter %s weight',
      builderPriorityWeightAria: '%s priority weight',
      knowledgeBasisHeading: 'Knowledge-base basis (authoring & grading)',
      policySourcesHeading: 'National strategy sources (web-verified)',
      kbPriorityMust: 'Must recall',
      kbPriorityReading: 'Reading',
      kbPriorityReference: 'Reference',
      fillAnswerHeading: 'Fill in the Blanks',
      fillInputAria: 'Answer for blank %s',
      fillInputPlaceholder: 'Type answer for blank %s',
      blankLabel: 'Blank %s',
      fillHint: 'Fill each blank; accepted synonyms are checked against fixed answers locally.',
      fillCorrectAnswers: 'Blank %s reference: %s',
      fillYourAnswer: 'Blank %s: %s',
      correctLabel: 'Correct',
      wrongLabel: 'Wrong',
      progressHintFill: 'Answers save automatically; fixed answers are scored locally.',
      builderGeneratingHint: 'Composing from the bank: curated items reused, the rest AI-written; essays web-checked. Please wait.',
      builderGeneratingHintFmt: 'Composing from the %s bank: %s% curated, the rest AI-written; essays web-checked. Please wait.',
      worldgenAria: 'Generating a new question-paper world',
      worldgenTitle: 'Creating a new world',
      worldgenSubTitle: 'Loading world · Building terrain',
      worldgenStageBuilding: 'Building terrain… %s%',
      worldgenStagePreparing: 'Preparing spawn area: %s%',
      worldgenStageFinishing: 'Loading terrain… %s%',
      worldgenStageDone: 'Joining world…',
      worldgenTip1: 'Tip: Think of the core concept before writing your answer.',
      worldgenTip2: 'Tip: Outline your essay points before expanding each one.',
      worldgenTip3: 'Tip: Eliminate obviously wrong options in multiple choice.',
      worldgenTip4: 'Tip: Reviewing a wrong answer is worth more than a new question.',
      worldgenTip5: 'Tip: Bank questions come from the curated pool; essays are always AI-written.',
      worldgenTip6: 'Tip: Keep DeepSeek Harness running while the world generates.',
      kbSummaryDynamic: 'Knowledge base: %s · %s anchors',
      myLibrariesButton: 'My Libraries',
      myLibrariesTitle: 'My Libraries',
      myLibrariesHint: 'Switching bank affects only new papers. Old archives stay and keep their own bank for grading.',
      myLibrariesActiveTag: 'In use',
      myLibrariesBuiltinTag: 'Built in',
      myLibrariesCount: '%s anchors · %s chapters',
      myLibrariesCuratedCount: 'curated %s',
      myLibrariesPriorities: 'must %s · reading %s · ref %s',
      myLibrariesCurrentTitle: 'Active question bank',
      myLibrariesGuidelineStatus: 'Guidelines: %s',
      myLibrariesTemplateStatus: 'Template: %s',
      myLibrariesMissing: 'missing',
      myLibrariesVersionLine: 'v%s · %s',
      myLibrariesViewGuidelines: 'View guidelines & template',
      myLibrariesRefresh: 'Refresh banks',
      myLibrariesRefreshing: 'Reading banks…',
      myLibrariesRefreshed: 'Refreshed: %s usable banks',
      myLibrariesRefreshError: 'Bank refresh failed: %s',
      myLibrariesSourceServer: 'Connected · live from knowledge/libraries/ (%s usable)',
      myLibrariesSourceCache: 'Offline · cached %s banks from last sync',
      myLibrariesSourceBundled: 'Bundled · %s bank (connect AI to discover new ones)',
      myLibrariesPathHint: 'Add a bank: drop its folder in knowledge/libraries/, then refresh.',
      myLibrariesInvalidShort: '%s bank(s) failed to load: %s',
      myLibrariesNone: 'No usable question banks',
      myLibrariesNoneHint: 'Put a bank folder into knowledge/libraries/ and press Refresh banks.',
      myLibrariesSwitchToast: 'Active question bank: %s',
      myLibrariesGuidelinesModalTitle: 'Guidelines & template · %s',
      myLibrariesGuidelinesHint: 'Loaded from this bank folder; generation and grading follow it',
      myLibrariesPrinciplesLabel: 'Authoring principles',
      myLibrariesTemplateLabel: 'Paper template',
      myLibrariesScopeLabel: 'Scope & progress',
      myLibrariesNoGuideline: '(This bank does not provide this document; built-in generic constraints apply.)',
      myLibrariesScrollUp: 'Scroll banks up',
      myLibrariesScrollDown: 'Scroll banks down',
      myLibrariesPage: '%s–%s / %s',
      archiveLibraryLabel: 'Bank: %s',
    },
  };

  function t(key, ...args) {
    let value = window.MC_LANG[state.locale] && window.MC_LANG[state.locale][key];
    if (value === undefined) value = window.MC_LANG.en_us[key];
    if (value === undefined) value = key;
    if (args.length) {
      let n = 0;
      value = value.replace(/%(\d+\$)?s/g, (m, pos) => {
        const idx = pos ? parseInt(pos, 10) - 1 : n++;
        return args[idx] === undefined ? m : String(args[idx]);
      });
    }
    return value;
  }

  function tx(key, ...args) {
    let value = (EXTRA_TEXT[state.locale] && EXTRA_TEXT[state.locale][key]) || EXTRA_TEXT.en_us[key] || key;
    if (args.length) {
      let n = 0;
      value = value.replace(/%(\d+\$)?s/g, (m, pos) => {
        const idx = pos ? parseInt(pos, 10) - 1 : n++;
        return args[idx] === undefined ? m : String(args[idx]);
      });
    }
    return value;
  }

  function langAttr() {
    return state.locale === 'zh_cn' ? 'zh-CN' : 'en';
  }

  /* ======================================================================
     Pixel font renderer
     ASCII + non-Latin European glyphs come from the game's bitmap atlases.
     All other glyphs (CJK, full-width punctuation, …) come from Unifont.
     Everything is rasterised into a 16px-tall source grid.  ASCII cells are
     doubled; Unifont is already 16px high.  Blitting the grid at 0.9375× maps
     one logical Minecraft font pixel to the 1.875× screenshot scale.
     ====================================================================== */
  const MCFont = (() => {
    const DATA = window.MC_FONT_DATA;
    const atlasSrc = {
      ascii: 'assets/mc/textures/font/ascii.png',
      nonlatin: 'assets/mc/textures/font/nonlatin_european.png',
    };
    const atlas = {};
    const glyphCache = new Map();
    const maskCache = new Map();
    const spriteCache = new Map();
    const tintCache = new Map();
    let ready = false;

    function loadImage(src) {
      return new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error('Unable to load ' + src));
        im.src = src;
      });
    }

    async function init() {
      const [a, b] = await Promise.all([loadImage(atlasSrc.ascii), loadImage(atlasSrc.nonlatin)]);
      atlas.ascii = a;
      atlas.nonlatin = b;
      ready = true;
    }

    function glyphInfo(ch) {
      if (ch === ' ') return { type: 'space', adv: 8 };   // 4 logical px (space.json)
      if (ch === '\u200c') return { type: 'space', adv: 0 };
      if (DATA.ascii[ch]) {
        const [r, c, adv] = DATA.ascii[ch];
        return { type: 'ascii', r, c, adv: adv * 2 };
      }
      if (DATA.nonlatin[ch]) {
        const [r, c, adv] = DATA.nonlatin[ch];
        return { type: 'nonlatin', r, c, adv: adv * 2 };
      }
      const hex = DATA.unifont[ch];
      if (hex) {
        const w = hex.length / 4;
        return { type: 'uni', hex, w, adv: w + 2 };
      }
      return { type: 'missing', adv: 16 };
    }

    function measureSource(text) {
      let w = 0;
      for (const ch of text) w += glyphInfo(ch).adv;
      return w;
    }

    function measureLogical(text) {
      return measureSource(text) / 2;
    }

    function uniGlyph(hex) {
      if (glyphCache.has(hex)) return glyphCache.get(hex);
      const width = hex.length / 4;
      const c = document.createElement('canvas');
      c.width = width;
      c.height = 16;
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      const perRow = width / 4;
      for (let r = 0; r < 16; r++) {
        const v = parseInt(hex.slice(r * perRow, (r + 1) * perRow), 16);
        for (let col = 0; col < width; col++) {
          if (v & (1 << (width - 1 - col))) x.fillRect(col, r, 1, 1);
        }
      }
      glyphCache.set(hex, c);
      return c;
    }

    function buildMask(text) {
      if (maskCache.has(text)) return maskCache.get(text);
      const total = measureSource(text);
      const c = document.createElement('canvas');
      c.width = Math.max(1, total + 2);
      c.height = 18;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      let pen = 0;
      for (const ch of text) {
        const g = glyphInfo(ch);
        if (g.type === 'ascii' || g.type === 'nonlatin') {
          const im = atlas[g.type];
          x.drawImage(im, g.c * 8, g.r * 8, 8, 8, pen, 0, 16, 16);
        } else if (g.type === 'uni') {
          x.drawImage(uniGlyph(g.hex), pen, 0);
        } else if (g.type === 'missing') {
          x.fillStyle = '#fff';
          x.fillRect(pen + 1, 1, 14, 14);
          x.clearRect(pen + 4, 4, 8, 8);
        }
        pen += g.adv;
      }
      const res = { canvas: c, totalAdv: total };
      maskCache.set(text, res);
      return res;
    }

    function tinted(mask, color) {
      const key = color + '|' + mask._id;
      // simple per-call tint; the browser caches canvases cheaply enough for UI-sized text
      const c = document.createElement('canvas');
      c.width = mask.width;
      c.height = mask.height;
      const x = c.getContext('2d');
      x.drawImage(mask, 0, 0);
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = color;
      x.fillRect(0, 0, c.width, c.height);
      return c;
    }

    function getSprite(text, opts = {}) {
      const color = opts.color || COL.white;
      const shadow = opts.shadow === null ? null : (opts.shadow || COL.whiteShadow);
      const key = text + '\u0000' + color + '\u0000' + (shadow || '');
      if (spriteCache.has(key)) return spriteCache.get(key);
      const m = buildMask(text);
      const out = document.createElement('canvas');
      out.width = m.canvas.width;
      out.height = m.canvas.height;
      const x = out.getContext('2d');
      if (shadow) x.drawImage(tinted(m.canvas, shadow), 2, 2);
      x.drawImage(tinted(m.canvas, color), 0, 0);
      const sp = { canvas: out, totalAdv: m.totalAdv };
      spriteCache.set(key, sp);
      return sp;
    }

    return { init, getSprite, measureSource, measureLogical, isReady: () => ready };
  })();

  function paintCanvas(el, text, opts = {}) {
    const sp = MCFont.getSprite(text, opts);
    if (el.width !== sp.canvas.width) el.width = sp.canvas.width;
    if (el.height !== sp.canvas.height) el.height = sp.canvas.height;
    const x = el.getContext('2d');
    x.clearRect(0, 0, el.width, el.height);
    x.drawImage(sp.canvas, 0, 0);
    el.style.width = (el.width * UNIT) + 'px';
    el.style.height = (el.height * UNIT) + 'px';
    el._advSource = sp.totalAdv;
    el.dataset.text = text;
    return sp;
  }

  function makeLabel(text, opts = {}) {
    const c = document.createElement('canvas');
    c.className = 'mc-label';
    c.setAttribute('aria-hidden', 'true');
    paintCanvas(c, text, opts);
    return c;
  }

  function attachButtonLabel(btn, text, opts = {}) {
    let lab = btn.querySelector(':scope > canvas.mc-label');
    if (!lab) {
      lab = document.createElement('canvas');
      lab.className = 'mc-label';
      lab.setAttribute('aria-hidden', 'true');
      btn.appendChild(lab);
    }
    const sp = paintCanvas(lab, text, opts);
    const w = parseFloat(btn.style.width) || 200;
    const h = parseFloat(btn.style.height) || 38;
    lab.style.left = ((w - sp.totalAdv * UNIT) / 2).toFixed(2) + 'px';
    lab.style.top = ((h - 16 * UNIT) / 2).toFixed(2) + 'px';
    btn.setAttribute('aria-label', text);
    return lab;
  }

  function attachWrappedButtonLabel(btn, text, opts = {}) {
    const w = parseFloat(btn.style.width) || 200;
    const h = parseFloat(btn.style.height) || 38;
    let lines = wrapTextLines(text, w - 24);
    if (lines.length > 1) {
      let totalSrc = 0;
      for (const ch of text) totalSrc += MCFont.measureSource(ch);
      const avgPx = (totalSrc * UNIT) / lines.length;
      const targetPx = Math.min(w - 24, Math.ceil((avgPx + 28) / UNIT) * UNIT);
      const balanced = wrapTextLines(text, targetPx);
      if (balanced.length === lines.length) lines = balanced;
    }
    if (lines.length <= 1) return attachButtonLabel(btn, text, opts);
    const old = btn.querySelector(':scope > canvas.mc-label');
    if (old) old.remove();
    const lineHeight = 21;
    const total = lines.length * lineHeight;
    lines.forEach((line, i) => {
      const c = makeLabel(line, opts);
      c.style.left = ((w - c._advSource * UNIT) / 2).toFixed(2) + 'px';
      c.style.top = ((h - total) / 2 + i * lineHeight).toFixed(2) + 'px';
      c.style.zIndex = '3';
      btn.appendChild(c);
    });
    btn.setAttribute('aria-label', text);
    return btn;
  }

  function addCentered(parent, text, cx, top, opts = {}, extraClass = 'sub-label') {
    const c = makeLabel(text, opts);
    if (extraClass) c.classList.add(extraClass);
    c.style.left = (cx - c._advSource * UNIT / 2).toFixed(2) + 'px';
    c.style.top = top + 'px';
    parent.appendChild(c);
    return c;
  }

  function repaintCentered(canvasEl, text, cx, top, opts = {}) {
    paintCanvas(canvasEl, text, opts);
    canvasEl.style.left = (cx - canvasEl._advSource * UNIT / 2).toFixed(2) + 'px';
    canvasEl.style.top = top + 'px';
  }

  function addLabel(parent, text, x, top, opts = {}, extraClass = 'sub-label') {
    const c = makeLabel(text, opts);
    if (extraClass) c.classList.add(extraClass);
    c.style.left = x + 'px';
    c.style.top = top + 'px';
    parent.appendChild(c);
    return c;
  }

  function addRightLabel(parent, text, rightX, top, opts = {}, extraClass = 'sub-label') {
    const c = makeLabel(text, opts);
    if (extraClass) c.classList.add(extraClass);
    c.style.left = (rightX - c._advSource * UNIT).toFixed(2) + 'px';
    c.style.top = top + 'px';
    parent.appendChild(c);
    return c;
  }

  function repaintRightLabel(canvasEl, text, rightX, top, opts = {}) {
    paintCanvas(canvasEl, text, opts);
    canvasEl.style.left = (rightX - canvasEl._advSource * UNIT).toFixed(2) + 'px';
    canvasEl.style.top = top + 'px';
  }

  function wrapTextLines(text, maxWidthPx) {
    const maxSrc = maxWidthPx / UNIT;
    const lines = [];
    let cur = '';
    let width = 0;
    for (const ch of text) {
      if (ch === '\n') { lines.push(cur); cur = ''; width = 0; continue; }
      const gw = MCFont.measureSource(ch);
      if (width + gw > maxSrc && cur) {
        // Keep an ASCII word together when possible; CJK wraps per character.
        const space = cur.lastIndexOf(' ');
        if (/[A-Za-z0-9]/.test(ch) && space > 0 && cur.length - space <= 18) {
          const rest = cur.slice(space + 1);
          lines.push(cur.slice(0, space));
          cur = rest + ch;
          width = MCFont.measureSource(cur);
        } else {
          lines.push(cur);
          cur = ch;
          width = gw;
        }
      } else {
        cur += ch;
        width += gw;
      }
    }
    if (cur || lines.length === 0) lines.push(cur);
    return lines;
  }

  function addWrappedText(parent, text, x, top, maxWidthPx, lineHeightPx = 23, opts = {}) {
    const lines = wrapTextLines(text, maxWidthPx);
    lines.forEach((line, idx) => addLabel(parent, line, x, top + idx * lineHeightPx, opts));
    return { lines: lines.length, height: lines.length * lineHeightPx };
  }

  function addWrappedCentered(parent, text, cx, top, maxWidthPx, lineHeightPx = 23, opts = {}) {
    const lines = wrapTextLines(text, maxWidthPx);
    lines.forEach((line, idx) => addCentered(parent, line, cx, top + idx * lineHeightPx, opts));
    return { lines: lines.length, height: lines.length * lineHeightPx };
  }

  /* ======================================================================
     WebGL2 cubemap panorama
     Face mapping matches Minecraft's panorama_0..5 files:
       0..3 = horizontal faces (centres at 0°, 90°, 180°, 270°, turning right)
       4 = up, 5 = down
     ====================================================================== */
  class PanoramaRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ok = false;
      this.ready = false;
      this.yaw = 0;
      this.fov = 85;
      this.pitch = -10;
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
      this.gl = gl;
      if (!gl) return;
      const vsSrc = `#version 300 es
        in vec2 aPos;
        out vec2 vNdc;
        void main(){ vNdc = aPos; gl_Position = vec4(aPos, 0.0, 1.0); }
      `;
      const fsSrc = `#version 300 es
        precision highp float;
        precision highp sampler2DArray;
        in vec2 vNdc;
        uniform sampler2DArray uFaces;
        uniform vec3 uFwd;
        uniform vec3 uRight;
        uniform vec3 uUp;
        uniform float uTanHalf;
        uniform float uAspect;
        out vec4 outColor;
        void main(){
          vec3 d = normalize(uFwd + uRight * (vNdc.x * uAspect * uTanHalf) + uUp * (vNdc.y * uTanHalf));
          bool hit = false;
          vec3 col = vec3(0.0);
          for(int i = 0; i < 4; i++) {
            float a = float(i) * 1.5707963267948966;
            vec3 fk = vec3(sin(a), 0.0, cos(a));
            vec3 rk = vec3(cos(a), 0.0, -sin(a));
            float z = dot(d, fk);
            if(z > 0.0 && !hit) {
              float u = dot(d, rk) / z;
              float v = d.y / z;
              if(abs(u) <= 1.0001 && abs(v) <= 1.0001) {
                col = texture(uFaces, vec3((u + 1.0) * 0.5, (v + 1.0) * 0.5, float(i))).rgb;
                hit = true;
              }
            }
          }
          if(!hit) {
            if(d.y > 0.0) {
              float t = 1.0 / d.y;
              float u = d.x * t;
              float v = -d.z * t;
              if(abs(u) <= 1.0001 && abs(v) <= 1.0001) {
                col = texture(uFaces, vec3((u + 1.0) * 0.5, (v + 1.0) * 0.5, 4.0)).rgb;
                hit = true;
              }
            } else if(d.y < 0.0) {
              float t = -1.0 / d.y;
              float u = d.x * t;
              float v = d.z * t;
              if(abs(u) <= 1.0001 && abs(v) <= 1.0001) {
                col = texture(uFaces, vec3((u + 1.0) * 0.5, (v + 1.0) * 0.5, 5.0)).rgb;
                hit = true;
              }
            }
          }
          if(!hit) col = vec3(0.43, 0.59, 0.95);
          outColor = vec4(col, 1.0);
        }
      `;

      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          throw new Error('Shader compile failed: ' + gl.getShaderInfoLog(sh));
        }
        return sh;
      };
      try {
        const prog = gl.createProgram();
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
        this.prog = prog;
        gl.useProgram(prog);
        this.loc = {
          faces: gl.getUniformLocation(prog, 'uFaces'),
          fwd: gl.getUniformLocation(prog, 'uFwd'),
          right: gl.getUniformLocation(prog, 'uRight'),
          up: gl.getUniformLocation(prog, 'uUp'),
          tanHalf: gl.getUniformLocation(prog, 'uTanHalf'),
          aspect: gl.getUniformLocation(prog, 'uAspect'),
        };
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(prog, 'aPos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        this.ok = true;
      } catch (err) {
        console.warn('[panorama] WebGL setup failed, using fallback image.', err);
        this.ok = false;
      }
    }

    loadImages(srcs) {
      return Promise.all(srcs.map(src => new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error('panorama face failed to load'));
        im.src = src;
      })));
    }

    async load(srcs) {
      if (!this.ok) return false;
      try {
        const imgs = await this.loadImages(srcs);
        const gl = this.gl;
        gl.useProgram(this.prog);
        gl.activeTexture(gl.TEXTURE0);
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, 1024, 1024, 6, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (let i = 0; i < 6; i++) {
          gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 1024, 1024, 1, gl.RGBA, gl.UNSIGNED_BYTE, imgs[i]);
        }
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
        gl.uniform1i(this.loc.faces, 0);
        this.ready = true;
        return true;
      } catch (err) {
        console.warn('[panorama] Unable to upload cubemap, keeping fallback.', err);
        this.ready = false;
        return false;
      }
    }

    resize(w, h) {
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }

    render() {
      if (!this.ok || !this.ready) return;
      const gl = this.gl;
      gl.useProgram(this.prog);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      const yaw = this.yaw * Math.PI / 180;
      const pitch = this.pitch * Math.PI / 180;
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      gl.uniform3f(this.loc.fwd, sy * cp, sp, cy * cp);
      gl.uniform3f(this.loc.right, cy, 0, -sy);
      gl.uniform3f(this.loc.up, -sy * sp, cp, -cy * sp);
      gl.uniform1f(this.loc.tanHalf, Math.tan(this.fov * Math.PI / 360));
      gl.uniform1f(this.loc.aspect, this.canvas.width / this.canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  /* ======================================================================
     Runtime state / dynamic UI
     ====================================================================== */
  let pano = null;
  let fitScale = 1;
  let bootTime = 0;
  let splashStart = 0;
  let splashIndex = 0;
  let splashWidthLogical = 136;
  let splashPhaseOffset = 0;
  let autoYaw = 0;
  let dragState = null;
  let toastTimer = 0;
  let tooltipOwner = null;
  let byeTimer = 0;
  const clickSound = new Audio('assets/mc/sounds/random/click.ogg');
  clickSound.preload = 'auto';

  function playClick() {
    if (!clickSound || !clickSound.src) return;
    try {
      const clip = clickSound.cloneNode(true);
      clip.volume = Math.max(0, Math.min(1, (state.options.master / 100))) * 0.55;
      const p = clip.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) { /* audio is optional */ }
  }

  /* Main-menu background music (mono MP3, trimmed/faded; only on main). */
  const MAIN_MUSIC_FADE_OUT_MS = 500;
  let mainMusicState = 'stopped'; // stopped | playing | stopping | blocked
  let loadedMusicTrack = 'normal';
  let lastNewYearMusicDay = null;
  let mainMusicAutoBlocked = false;
  let mainMusicGestureHooked = false;
  let mainMusicFadeTimer = 0;
  let mainMusicNoticeShown = false;
  let newYearGuestShown = false;

  function mainMusicTargetVolume() {
    if (!state.options.mainMusicOn) return 0;
    const master = Math.max(0, Math.min(100, Number(state.options.master) || 0));
    const music = Math.max(0, Math.min(100, Number(state.options.music) || 0));
    return Math.max(0, Math.min(1, (master / 100) * (music / 100)));
  }

  function isNewYearMusicDay(date = new Date()) {
    return date.getMonth() === 0 && date.getDate() === 1;
  }

  function effectiveMusicTrack() {
    if (isNewYearMusicDay()) return 'newyear';
    return state.options.musicTrack === 'newyear' ? 'newyear' : 'normal';
  }

  function saveMainMusicPrefs() {
    try {
      localStorage.setItem(MAIN_MUSIC_PREFS_KEY, JSON.stringify({
        mainMusicOn: !!state.options.mainMusicOn,
        music: Math.round(Number(state.options.music) || 0),
        musicTrack: state.options.musicTrack === 'newyear' ? 'newyear' : 'normal',
      }));
    } catch (_) { /* settings still work for this session */ }
  }

  function setMainMusicVolume(v) {
    if (!mainMusicEl) return;
    mainMusicEl.volume = Math.max(0, Math.min(1, Number(v) || 0));
  }

  function cancelMainMusicFade() {
    if (mainMusicFadeTimer) {
      clearInterval(mainMusicFadeTimer);
      mainMusicFadeTimer = 0;
    }
  }

  function shouldMainMusicPlay() {
    return state.screen === 'main' && !state.bye && !!state.options.mainMusicOn
      && mainMusicTargetVolume() > 0 && window.__MC_SPLASH_DONE === true;
  }

  function showMainMusicBlockedNotice() {
    if (mainMusicNoticeShown) return;
    mainMusicNoticeShown = true;
    try { showToast(tx('mainMusicTapToPlay'), 4200); } catch (_) {}
  }

  function hookMainMusicGestureUnlock() {
    if (mainMusicGestureHooked) return;
    mainMusicGestureHooked = true;
    const unlockFromClick = () => {
      if (!mainMusicAutoBlocked) return;
      mainMusicAutoBlocked = false;
      syncMainMenuMusic();
    };
    const unlockFromKey = () => {
      if (!mainMusicAutoBlocked) return;
      mainMusicAutoBlocked = false;
      setTimeout(syncMainMenuMusic, 0);
    };
    window.addEventListener('click', unlockFromClick);
    window.addEventListener('keydown', unlockFromKey);
  }

  function startMainMusic() {
    if (!mainMusicEl || !shouldMainMusicPlay()) return;
    cancelMainMusicFade();
    mainMusicState = 'playing';
    try { mainMusicEl.currentTime = 0; } catch (_) {}
    setMainMusicVolume(mainMusicTargetVolume());
    let playPromise;
    try { playPromise = mainMusicEl.play(); } catch (err) { playPromise = Promise.reject(err); }
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(() => {
        if (mainMusicState === 'playing' && shouldMainMusicPlay()) {
          setMainMusicVolume(mainMusicTargetVolume());
        }
      }).catch(err => {
        if (!shouldMainMusicPlay() || mainMusicState !== 'playing') return;
        const name = err && err.name;
        if (name === 'NotAllowedError' || name === 'SecurityError') {
          mainMusicState = 'blocked';
          mainMusicAutoBlocked = true;
          hookMainMusicGestureUnlock();
          showMainMusicBlockedNotice();
        } else {
          mainMusicState = 'stopped';
          console.warn('[main-music] play failed', err);
        }
      });
    }
  }

  function stopMainMusic() {
    if (!mainMusicEl) return;
    if (mainMusicState === 'blocked') { mainMusicState = 'stopped'; return; }
    if (mainMusicState !== 'playing') return;
    cancelMainMusicFade();
    if (mainMusicEl.paused) {
      try { mainMusicEl.currentTime = 0; } catch (_) {}
      setMainMusicVolume(0);
      mainMusicState = 'stopped';
      return;
    }
    mainMusicState = 'stopping';
    const from = Number(mainMusicEl.volume) || 0;
    const startedAt = performance.now();
    mainMusicFadeTimer = setInterval(() => {
      const t = Math.min(1, (performance.now() - startedAt) / MAIN_MUSIC_FADE_OUT_MS);
      const eased = t * t * (3 - 2 * t);
      setMainMusicVolume(from * (1 - eased));
      if (t >= 1) {
        clearInterval(mainMusicFadeTimer);
        mainMusicFadeTimer = 0;
        try { mainMusicEl.pause(); } catch (_) {}
        try { mainMusicEl.currentTime = 0; } catch (_) {}
        setMainMusicVolume(0);
        mainMusicState = 'stopped';
      }
    }, 25);
  }

  function ensureMusicTrackSource() {
    if (!mainMusicEl) return false;
    const next = effectiveMusicTrack();
    const nextEl = mainMusicEls[next] || mainMusicEls.normal;
    if (!nextEl || (next === loadedMusicTrack && mainMusicEl === nextEl)) return false;
    cancelMainMusicFade();
    if (mainMusicEl) {
      try { mainMusicEl.pause(); } catch (_) {}
      try { mainMusicEl.currentTime = 0; } catch (_) {}
      mainMusicEl.volume = 0;
    }
    mainMusicState = 'stopped';
    mainMusicEl = nextEl;
    loadedMusicTrack = next;
    setMainMusicVolume(0);
    return true;
  }

  function syncMainMenuMusic() {
    if (!mainMusicEl) return;
    lastNewYearMusicDay = isNewYearMusicDay();
    ensureMusicTrackSource();
    if (shouldMainMusicPlay()) {
      if (mainMusicAutoBlocked) return;
      if (mainMusicState !== 'playing') startMainMusic();
    } else {
      mainMusicAutoBlocked = false;
      if (mainMusicState === 'playing' || mainMusicState === 'stopping') stopMainMusic();
      else if (mainMusicState === 'blocked') mainMusicState = 'stopped';
    }
  }

  function applyMainMusicVolume() {
    if (!mainMusicEl || mainMusicState !== 'playing') return;
    setMainMusicVolume(mainMusicTargetVolume());
  }

  function shouldShowNewYearGuest() {
    return isNewYearMusicDay() && state.screen === 'main' && !state.bye && window.__MC_SPLASH_DONE === true;
  }

  function syncNewYearGuest() {
    if (!newYearGuestEl) return;
    const show = shouldShowNewYearGuest();
    if (show === newYearGuestShown) return;
    newYearGuestShown = show;
    newYearGuestEl.classList.remove('is-in');
    if (show) {
      // commit the off-screen transform before sliding in on the next frame
      void newYearGuestEl.offsetWidth;
      requestAnimationFrame(() => {
        if (newYearGuestShown && shouldShowNewYearGuest()) newYearGuestEl.classList.add('is-in');
      });
    }
  }

  function checkMainMusicDateRollover() {
    const nowNewYear = isNewYearMusicDay();
    if (lastNewYearMusicDay === null) { lastNewYearMusicDay = nowNewYear; return; }
    if (nowNewYear === lastNewYearMusicDay) return;
    lastNewYearMusicDay = nowNewYear;
    syncMainMenuMusic();
    if (state.screen === 'options' && !state.modalType) {
      const trackBtn = document.querySelector('[data-action="toggle-music-track"]');
      if (trackBtn) attachButtonLabel(trackBtn, musicTrackButtonText());
    }
    syncNewYearGuest();
  }

  lastNewYearMusicDay = isNewYearMusicDay();
  setInterval(checkMainMusicDateRollover, 20000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkMainMusicDateRollover();
  });

  function applyBlurVar() {
    const px = (state.accessibility.menuBlur / 100) * 3; // 45% → 1.35px (reference sub-screen look)
    stage.style.setProperty('--menu-blur', px.toFixed(2) + 'px');
  }

  function fitStage() {
    const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H) || 1;
    fitScale = s;
    stage.style.transform = 'scale(' + s + ')';
    if (pano) {
      const dpr = window.devicePixelRatio || 1;
      const quality = Math.max(0.6, Math.min(2.5, s * dpr));
      pano.resize(Math.max(1, Math.round(STAGE_W * quality)), Math.max(1, Math.round(STAGE_H * quality)));
    }
  }

  function showToast(message, ms = 2300) {
    toastEl.innerHTML = '';
    const c = makeLabel(message, { color: COL.white, shadow: COL.whiteShadow });
    c.style.position = 'static';
    toastEl.appendChild(c);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    toastTimer = 0;
    toastEl.classList.remove('show');
  }

  function showTooltip(btn) {
    const key = btn.dataset.tooltipKey;
    if (!key) return;
    tooltipOwner = btn;
    tooltipEl.innerHTML = '';
    const c = makeLabel(t(key), { color: COL.white, shadow: COL.whiteShadow });
    c.style.position = 'static';
    tooltipEl.appendChild(c);
    tooltipEl.hidden = false;
    const bx = parseFloat(btn.style.left) || 0;
    const by = parseFloat(btn.style.top) || 0;
    const bw = parseFloat(btn.style.width) || 0;
    const bh = parseFloat(btn.style.height) || 0;
    const tw = tooltipEl.offsetWidth;
    const th = tooltipEl.offsetHeight;
    let left = bx + bw / 2 - tw / 2;
    left = Math.max(4, Math.min(STAGE_W - 4 - tw, left));
    let top = by - th - 7;
    if (top < 4) top = by + bh + 7;
    tooltipEl.style.left = left.toFixed(1) + 'px';
    tooltipEl.style.top = top.toFixed(1) + 'px';
  }

  function hideTooltip() {
    tooltipEl.hidden = true;
    tooltipOwner = null;
  }

  function refreshTooltip() {
    if (tooltipOwner && !tooltipOwner.hidden && document.contains(tooltipOwner)) showTooltip(tooltipOwner);
  }

  /* ======================================================================
     Main screen
     ====================================================================== */
  const MAIN_BUTTONS = [
    ['#btn-singleplayer', 'menu.singleplayer'],
    ['#btn-multiplayer', 'menu.multiplayer'],
    ['#btn-libraries', 'myLibrariesButton'],
    ['#btn-options', 'menu.options'],
    ['#btn-quit', 'menu.quit'],
  ];

  function setSplash(text, resetsPulse = true) {
    const wrap = $('#splash-wrap');
    const cv = $('#splash');
    const sp = MCFont.getSprite(text, { color: COL.yellow, shadow: COL.yellowShadow });
    cv.width = sp.canvas.width;
    cv.height = sp.canvas.height;
    cv.getContext('2d').drawImage(sp.canvas, 0, 0);
    cv.style.width = (cv.width * UNIT) + 'px';
    cv.style.height = (cv.height * UNIT) + 'px';
    const advCss = sp.totalAdv * UNIT;
    wrap.style.width = advCss + 'px';
    wrap.style.height = (16 * UNIT) + 'px';
    wrap.style.left = (627 - advCss / 2) + 'px';
    wrap.style.top = (121 - 8 * UNIT) + 'px';
    wrap.dataset.splash = text;
    wrap.setAttribute('aria-label', text + ' · 点击更换闪烁标语');
    splashWidthLogical = sp.totalAdv / 2;
    if (resetsPulse) {
      splashStart = performance.now();
      // f = (1.8 - 0.1|sin|) / (width + 32) * 100.  Start at f = 1.05 so the
      // first frame matches the reference screenshot's captured pulse phase.
      const target = 1.05;
      let a = (1.8 - target * (splashWidthLogical + 32) / 100) / 0.1;
      a = Math.max(0, Math.min(1, a));
      splashPhaseOffset = Math.asin(a);
    }
  }

  function nextSplash() {
    const list = window.MC_SPLASHES;
    if (!list || list.length < 2) return;
    let i = splashIndex;
    while (i === splashIndex) i = Math.floor(Math.random() * list.length);
    splashIndex = i;
    setSplash(list[i]);
  }

  function refreshMainLabels() {
    for (const [sel, key] of MAIN_BUTTONS) attachButtonLabel($(sel), key === 'myLibrariesButton' ? tx(key) : t(key));
    $('#btn-singleplayer').setAttribute('aria-label', t('menu.singleplayer'));
    $('#btn-multiplayer').setAttribute('aria-label', t('menu.multiplayer'));
    $('#btn-libraries').setAttribute('aria-label', tx('myLibrariesButton'));
    $('#btn-options').setAttribute('aria-label', t('menu.options'));
    $('#btn-quit').setAttribute('aria-label', t('menu.quit'));
    $('#btn-language').setAttribute('aria-label', t('narrator.button.language'));
    $('#btn-accessibility').setAttribute('aria-label', t('narrator.button.accessibility'));
    document.documentElement.lang = langAttr();

    const v = $('#version-label');
    paintCanvas(v, 'Minecraft 1.21.10', {});
    v.style.left = '4px';
    v.style.top = '430px';
    v.setAttribute('aria-label', 'Minecraft 1.21.10');

    const cr = $('#copyright-label');
    paintCanvas(cr, t('title.credits'), {});
    const rightMargin = 4;
    cr.style.left = (STAGE_W - rightMargin - cr._advSource * UNIT).toFixed(2) + 'px';
    cr.style.top = '430px';
    cr.setAttribute('aria-label', t('title.credits'));

    const cf = $('#creator-footer');
    if (cf) {
      paintCanvas(cf, tx('creatorFooter'), { color: '#ffe36e', shadow: '#4a3b08' });
      cf.style.left = (STAGE_W / 2 - cf._advSource * UNIT / 2).toFixed(2) + 'px';
      cf.style.top = '406px';
      cf.setAttribute('aria-label', tx('creatorFooter'));
      cf.title = tx('creatorFooter');
    }
    refreshTooltip();
  }

  function initMainEvents() {
    $('#btn-singleplayer').addEventListener('click', () => openScreen('singleplayer', 'main'));
    $('#btn-multiplayer').addEventListener('click', () => openScreen('multiplayer', 'main'));
    $('#btn-libraries').addEventListener('click', () => {
      openScreen('libraries', 'main');
      if (GeoAI.isConnected()) syncLibrariesFromServer();
    });
    $('#btn-options').addEventListener('click', () => openScreen('options', 'main'));
    $('#btn-quit').addEventListener('click', quitGame);
    $('#btn-language').addEventListener('click', () => openScreen('language', 'main'));
    $('#btn-accessibility').addEventListener('click', () => openScreen('accessibility', 'main'));
    const cf = $('#creator-footer');
    if (cf) {
      cf.addEventListener('click', e => {
        e.stopPropagation();
        playClick();
        openScreen('creator', 'main');
      });
      cf.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          playClick();
          openScreen('creator', 'main');
        }
      });
    }

    for (const sel of ['#btn-language', '#btn-accessibility']) {
      const b = $(sel);
      b.addEventListener('pointerenter', () => showTooltip(b));
      b.addEventListener('pointerleave', () => hideTooltip());
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) showTooltip(b); });
      b.addEventListener('blur', () => hideTooltip());
    }

    $('#splash-wrap').addEventListener('click', e => {
      e.stopPropagation();
      nextSplash();
    });

    // Drag the panorama to look around (main menu only).
    const canvas = $('#panorama');
    canvas.addEventListener('pointerdown', e => {
      if (state.screen !== 'main' || state.bye || e.button !== 0) return;
      dragState = { id: e.pointerId, x: e.clientX, yaw: autoYaw };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      canvas.style.cursor = 'grabbing';
      hideTooltip();
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', e => {
      if (!dragState || e.pointerId !== dragState.id) return;
      const dx = (e.clientX - dragState.x) / fitScale;
      autoYaw = dragState.yaw - dx * 0.085;
    });
    const endDrag = e => {
      if (!dragState) return;
      if (e && e.pointerId !== dragState.id) return;
      dragState = null;
      canvas.style.cursor = '';
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('lostpointercapture', () => { dragState = null; canvas.style.cursor = ''; });
  }

  /* ======================================================================
     Screen switching & shared sub-screen helpers
     ====================================================================== */
  function hideSub() {
    sub.hidden = true;
    sub.innerHTML = '';
    sub.classList.remove('enter');
  }

  function openScreen(name, returnTo = 'main') {
    if (state.modalType) closeModal();
    if (state._cleanup) { state._cleanup(); state._cleanup = null; }
    examTimerCanvas = null;
    examImageDropHandler = null;
    hideTooltip();
    hideToast();
    if (name === 'main') {
      state.screen = 'main';
      state.returnTo = 'main';
      stage.dataset.screen = 'main';
      mainScreen.hidden = false;
      sub.classList.remove('exam-mode');
      hideSub();
      syncMainMenuMusic();
      syncNewYearGuest();
      return;
    }
    state.screen = name;
    state.returnTo = returnTo;
    stage.dataset.screen = name;
    syncMainMenuMusic();
    syncNewYearGuest();
    mainScreen.hidden = true;
    sub.hidden = false;
    sub.innerHTML = '';
    sub.classList.remove('enter', 'exam-mode');
    if (name === 'options') renderOptions();
    else if (name === 'accessibility') renderAccessibility();
    else if (name === 'language') renderLanguage();
    else if (name === 'creator') renderCreator();
    else if (name === 'singleplayer') renderSingleplayer();
    else if (name === 'multiplayer') renderMultiplayer();
    else if (name === 'libraries') renderLibraries();
    else if (name === 'exam') renderExam();
    else if (name === 'exam-result') renderExamResult();
    // restart CSS fade-in without forcing layout on the main screen
    void sub.offsetWidth;
    sub.classList.add('enter');
  }

  function focusFirst(btn) {
    try { btn.focus({ preventScroll: true }); } catch (_) {}
  }

  function addButton(parent, cfg) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mc-btn' + (cfg.cls ? ' ' + cfg.cls : '');
    if (cfg.id) b.id = cfg.id;
    b.style.left = cfg.x + 'px';
    b.style.top = cfg.y + 'px';
    b.style.width = cfg.w + 'px';
    b.style.height = cfg.h + 'px';
    b.disabled = !!cfg.disabled;
    if (cfg.ariaLabel) b.setAttribute('aria-label', cfg.ariaLabel);
    parent.appendChild(b);
    if (cfg.text !== undefined) {
      attachButtonLabel(b, cfg.text, cfg.disabled ? { color: COL.disabled, shadow: COL.disabledShadow } : {});
    }
    if (cfg.onClick) b.addEventListener('click', cfg.onClick);
    return b;
  }

  function title(subEl, text) {
    return addCentered(subEl, text, 400, 27, { color: COL.white, shadow: COL.whiteShadow });
  }

  function toggleText(key, on) {
    return on ? t('options.on.composed', t(key)) : t('options.off.composed', t(key));
  }

  function addPanel(parent, x, y, w, h, cls = '') {
    const d = document.createElement('div');
    d.className = 'sub-panel ' + cls;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    d.style.width = w + 'px';
    d.style.height = h + 'px';
    parent.appendChild(d);
    return d;
  }

  /* ------------------------------- sliders ------------------------------ */
  function addSlider(parent, cfg) {
    const wrap = document.createElement('div');
    wrap.className = 'mc-slider';
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'slider');
    wrap.style.left = cfg.x + 'px';
    wrap.style.top = cfg.y + 'px';
    wrap.style.width = cfg.w + 'px';
    wrap.style.height = (cfg.h || 38) + 'px';
    const handle = document.createElement('div');
    handle.className = 'handle';
    wrap.appendChild(handle);
    const lab = document.createElement('canvas');
    lab.className = 'mc-label';
    lab.setAttribute('aria-hidden', 'true');
    wrap.appendChild(lab);
    parent.appendChild(wrap);

    let value = cfg.get();

    function paint() {
      const sp = paintCanvas(lab, cfg.label(value), { color: COL.white, shadow: COL.whiteShadow });
      const w = parseFloat(wrap.style.width), h = parseFloat(wrap.style.height);
      lab.style.left = ((w - sp.totalAdv * UNIT) / 2).toFixed(2) + 'px';
      lab.style.top = ((h - 16 * UNIT) / 2).toFixed(2) + 'px';
      const ratio = (value - cfg.min) / (cfg.max - cfg.min);
      handle.style.left = (7.5 + ratio * (w - 15)).toFixed(2) + 'px';
      wrap.setAttribute('aria-valuemin', String(cfg.min));
      wrap.setAttribute('aria-valuemax', String(cfg.max));
      wrap.setAttribute('aria-valuenow', String(value));
      wrap.setAttribute('aria-valuetext', cfg.label(value));
      wrap.setAttribute('aria-label', cfg.label(value));
    }

    function setValue(v) {
      v = Math.max(cfg.min, Math.min(cfg.max, v));
      if (cfg.step) v = Math.round(v / cfg.step) * cfg.step;
      if (v === value) { paint(); return; }
      value = v;
      cfg.set(value);
      paint();
    }

    function valueFromX(clientX) {
      const r = wrap.getBoundingClientRect();
      if (!r.width) return value;
      const hw = 15 * (r.width / parseFloat(wrap.style.width));
      const usable = Math.max(1, r.width - hw);
      const ratio = Math.max(0, Math.min(1, (clientX - r.left - hw / 2) / usable));
      return cfg.min + ratio * (cfg.max - cfg.min);
    }

    let dragging = false;
    wrap.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      dragging = true;
      wrap.classList.add('dragging');
      try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
      wrap.focus({ preventScroll: true });
      playClick();
      setValue(valueFromX(e.clientX));
    });
    wrap.addEventListener('pointermove', e => { if (dragging) setValue(valueFromX(e.clientX)); });
    const stop = e => {
      if (!dragging) return;
      dragging = false;
      wrap.classList.remove('dragging');
      try { wrap.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    wrap.addEventListener('pointerup', stop);
    wrap.addEventListener('pointercancel', stop);
    wrap.addEventListener('lostpointercapture', () => { dragging = false; wrap.classList.remove('dragging'); });
    wrap.addEventListener('keydown', e => {
      let handled = true;
      const big = cfg.step || 1;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setValue(value - big);
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setValue(value + big);
      else if (e.key === 'Home') setValue(cfg.min);
      else if (e.key === 'End') setValue(cfg.max);
      else if (e.key === 'PageDown') setValue(value - big * 5);
      else if (e.key === 'PageUp') setValue(value + big * 5);
      else handled = false;
      if (handled) { e.preventDefault(); playClick(); }
    });
    paint();
    return { el: wrap, setValue, getValue: () => value, repaint: paint };
  }

  /* ----------------------------- options ------------------------------- */
  function graphicsLabel() {
    return t('options.generic_value', t('options.graphics'), t('options.graphics.' + state.options.graphics));
  }
  function particlesLabel() {
    return t('options.generic_value', t('options.particles'), t('options.particles.' + state.options.particles));
  }
  function mainMusicToggleText() {
    const label = tx('mainMusicLabel');
    return state.options.mainMusicOn ? t('options.on.composed', label) : t('options.off.composed', label);
  }
  function musicTrackButtonText() {
    let value;
    if (isNewYearMusicDay()) value = tx('musicTrackAutoToday');
    else value = state.options.musicTrack === 'newyear' ? tx('musicTrackNewyear') : tx('musicTrackNormal');
    return t('options.generic_value', tx('musicTrackLabel'), value);
  }

  function renderOptions() {
    title(sub, t('options.title'));
    const L = 118, R = 412, W = 270, H = 38;
    const rows = [64, 106, 148, 190, 232, 274, 316];

    addSlider(sub, {
      x: L, y: rows[0], w: W, h: H, min: 30, max: 110, step: 1,
      get: () => state.options.fov,
      set: v => { state.options.fov = v; },
      label: v => t('options.generic_value', t('options.fov'), v),
    });
    addSlider(sub, {
      x: R, y: rows[0], w: W, h: H, min: 2, max: 32, step: 1,
      get: () => state.options.renderDistance,
      set: v => { state.options.renderDistance = v; },
      label: v => t('options.generic_value', t('options.renderDistance'), v),
    });
    addSlider(sub, {
      x: L, y: rows[1], w: W, h: H, min: 0, max: 100, step: 1,
      get: () => state.options.master,
      set: v => { state.options.master = v; applyMainMusicVolume(); },
      label: v => t('options.generic_value', t('soundCategory.master'), v + '%'),
    });
    addSlider(sub, {
      x: R, y: rows[1], w: W, h: H, min: 0, max: 100, step: 1,
      get: () => state.options.music,
      set: v => { state.options.music = v; saveMainMusicPrefs(); applyMainMusicVolume(); },
      label: v => t('options.generic_value', tx('mainMusicLabel'), v + '%'),
    });

    const btnGraphics = addButton(sub, {
      x: L, y: rows[2], w: W, h: H, text: graphicsLabel(),
      onClick: () => {
        const order = ['fast', 'fancy', 'fabulous'];
        const i = order.indexOf(state.options.graphics);
        state.options.graphics = order[(i + 1) % order.length];
        attachButtonLabel(btnGraphics, graphicsLabel());
      },
    });
    const btnParticles = addButton(sub, {
      x: R, y: rows[2], w: W, h: H, text: particlesLabel(),
      onClick: () => {
        const order = ['all', 'decreased', 'minimal'];
        const i = order.indexOf(state.options.particles);
        state.options.particles = order[(i + 1) % order.length];
        attachButtonLabel(btnParticles, particlesLabel());
      },
    });

    const btnBob = addButton(sub, {
      x: L, y: rows[3], w: W, h: H, text: toggleText('options.viewBobbing', state.options.viewBobbing),
      onClick: () => {
        state.options.viewBobbing = !state.options.viewBobbing;
        attachButtonLabel(btnBob, toggleText('options.viewBobbing', state.options.viewBobbing));
      },
    });
    const btnJump = addButton(sub, {
      x: R, y: rows[3], w: W, h: H, text: toggleText('options.autoJump', state.options.autoJump),
      onClick: () => {
        state.options.autoJump = !state.options.autoJump;
        attachButtonLabel(btnJump, toggleText('options.autoJump', state.options.autoJump));
      },
    });

    addButton(sub, {
      x: L, y: rows[4], w: W, h: H, text: t('options.language'),
      onClick: () => openScreen('language', 'options'),
    });
    addButton(sub, {
      x: R, y: rows[4], w: W, h: H, text: t('options.accessibility'),
      onClick: () => openScreen('accessibility', 'options'),
    });
    addButton(sub, {
      x: L, y: rows[5], w: W, h: H, text: t('options.video'),
      onClick: () => showToast(tx('demoFeature')),
    });
    addButton(sub, {
      x: R, y: rows[5], w: W, h: H, text: t('options.controls'),
      onClick: () => showToast(tx('demoFeature')),
    });
    const mainMusicBtn = addButton(sub, {
      x: L, y: rows[6], w: W, h: H, text: mainMusicToggleText(),
      onClick: () => {
        state.options.mainMusicOn = !state.options.mainMusicOn;
        mainMusicBtn.setAttribute('aria-pressed', String(state.options.mainMusicOn));
        saveMainMusicPrefs();
        attachButtonLabel(mainMusicBtn, mainMusicToggleText());
        syncMainMenuMusic();
      },
    });
    mainMusicBtn.setAttribute('aria-pressed', String(state.options.mainMusicOn));
    mainMusicBtn.dataset.action = 'toggle-main-music';
    const musicTrackBtn = addButton(sub, {
      x: R, y: rows[6], w: W, h: H, text: musicTrackButtonText(),
      onClick: () => {
        if (isNewYearMusicDay()) {
          showToast(tx('musicTrackLockedToday'));
          return;
        }
        state.options.musicTrack = state.options.musicTrack === 'newyear' ? 'normal' : 'newyear';
        saveMainMusicPrefs();
        attachButtonLabel(musicTrackBtn, musicTrackButtonText());
        syncMainMenuMusic();
      },
    });
    musicTrackBtn.dataset.action = 'toggle-music-track';
    musicTrackBtn.title = tx('musicTrackHint');

    addButton(sub, {
      x: 265, y: 358, w: 270, h: 30, text: tx('creatorButton'),
      onClick: () => openScreen('creator', 'options'),
    }).dataset.action = 'creator-open';

    const done = addButton(sub, {
      x: 265, y: 390, w: 270, h: 38, text: t('gui.done'),
      onClick: () => openScreen('main'),
    });
    done.setAttribute('aria-keyshortcuts', 'Escape');
  }

  /* ---------------------------- creator -------------------------------- */
  function renderCreator() {
    title(sub, tx('creatorTitle'));
    addPanel(sub, 78, 60, 644, 300, 'creator-panel');
    addCentered(sub, tx('creatorByline'), 400, 82, { color: '#ffe36e', shadow: '#4a3b08' });
    const en = state.locale === 'en_us';
    const stmt = addWrappedCentered(sub, tx('creatorStatement'), 400, 116, 620, en ? 27 : 28,
      { color: COL.white, shadow: COL.whiteShadow });
    let yy = 116 + stmt.height + 8;
    addCentered(sub, en ? 'FREE · DO NOT RE-UPLOAD · NO PAID RESALE' : '完全免费 · 拒绝盗搬 · 拒绝二次收费',
      400, yy, { color: '#9df5a0', shadow: '#173c19' });
    yy += 30;
    const note = addWrappedCentered(sub, tx('creatorNote'), 400, yy, 620, 22,
      { color: COL.hint, shadow: COL.hintShadow });
    yy += note.height + 5;
    addWrappedCentered(sub, tx('creatorWarning'), 400, yy, 620, 22,
      { color: '#ffe36e', shadow: '#4a3b08' });
    const back = addButton(sub, {
      x: 265, y: 390, w: 270, h: 38,
      text: state.returnTo === 'options' ? tx('creatorBack') : tx('backButton'),
      onClick: () => openScreen(state.returnTo || 'main'),
    });
    back.dataset.action = 'creator-back';
    back.setAttribute('aria-keyshortcuts', 'Escape');
  }

  /* --------------------------- accessibility --------------------------- */
  function narratorLabel() {
    return t('options.generic_value', t('options.narrator'), t('options.narrator.' + state.accessibility.narrator));
  }

  function renderAccessibility() {
    title(sub, t('options.accessibility.title'));
    const X = 210, W = 380, H = 38;
    let y = 64;

    const btnNarrator = addButton(sub, {
      x: X, y, w: W, h: H, text: narratorLabel(),
      onClick: () => {
        const order = ['off', 'all', 'chat', 'system'];
        const i = order.indexOf(state.accessibility.narrator);
        state.accessibility.narrator = order[(i + 1) % order.length];
        attachButtonLabel(btnNarrator, narratorLabel());
      },
    });
    y += 42;

    const btnCaptions = addButton(sub, {
      x: X, y, w: W, h: H, text: toggleText('options.showSubtitles', state.accessibility.subtitles),
      onClick: () => {
        state.accessibility.subtitles = !state.accessibility.subtitles;
        attachButtonLabel(btnCaptions, toggleText('options.showSubtitles', state.accessibility.subtitles));
      },
    });
    y += 42;

    const btnBob = addButton(sub, {
      x: X, y, w: W, h: H, text: toggleText('options.viewBobbing', state.options.viewBobbing),
      onClick: () => {
        state.options.viewBobbing = !state.options.viewBobbing;
        attachButtonLabel(btnBob, toggleText('options.viewBobbing', state.options.viewBobbing));
      },
    });
    y += 42;

    addSlider(sub, {
      x: X, y, w: W, h: H, min: 0, max: 100, step: 1,
      get: () => state.accessibility.menuBlur,
      set: v => { state.accessibility.menuBlur = v; applyBlurVar(); },
      label: v => t('options.generic_value', t('options.accessibility.menu_background_blurriness'), v + '%'),
    });
    y += 42;

    addSlider(sub, {
      x: X, y, w: W, h: H, min: 0, max: 200, step: 5,
      get: () => state.accessibility.panoramaSpeed,
      set: v => { state.accessibility.panoramaSpeed = v; },
      label: v => t('options.generic_value', t('options.accessibility.panorama_speed'), v + '%'),
    });
    y += 42;

    addButton(sub, {
      x: X, y, w: W, h: H, text: t('options.accessibility.link'),
      onClick: () => showToast(tx('demoFeature')),
    });

    const back = addButton(sub, {
      x: X, y: 390, w: W, h: H, text: t('gui.done'),
      onClick: () => openScreen(state.returnTo || 'main'),
    });
    back.setAttribute('aria-keyshortcuts', 'Escape');
  }

  /* ------------------------------ language ------------------------------ */
  function renderLanguage() {
    title(sub, t('options.language.title'));
    addPanel(sub, 130, 62, 540, 142);
    const languages = [
      { code: 'zh_cn', name: tx('langZh') },
      { code: 'en_us', name: tx('langEn') },
    ];
    languages.forEach((lang, i) => {
      const b = addButton(sub, {
        x: 142, y: 74 + i * 44, w: 516, h: 38, text: lang.name,
        cls: 'lang-row' + (state.locale === lang.code ? ' selected' : ''),
        onClick: () => {
          if (state.locale === lang.code) return;
          state.locale = lang.code;
          hideTooltip();
          refreshMainLabels();
          openScreen('language', state.returnTo);
        },
      });
      b.setAttribute('aria-pressed', state.locale === lang.code ? 'true' : 'false');
      b.dataset.locale = lang.code;
    });
    addCentered(sub, tx('languageHint'), 400, 222, { color: COL.hint, shadow: COL.hintShadow });
    const back = addButton(sub, {
      x: 265, y: 390, w: 270, h: 38, text: t('gui.done'),
      onClick: () => openScreen(state.returnTo || 'main'),
    });
    back.dataset.action = 'language-done';
    back.setAttribute('aria-keyshortcuts', 'Escape');
  }

  /* -------------------- 套题存档 / 地理套题 exam system ------------------- */
  const ARCHIVE_STORAGE_KEY = 'my-geography.archives.v1';
  const MAX_IMAGES_PER_ANSWER = 4;
  const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  const POINT_BY_TYPE = { choice: 2, judgment: 2, fill: 2, term: 5, concept: 5, essay: 10, short: 5 };
  const MAX_COUNTS = { choice: 30, judgment: 20, fill: 20, term: 12, concept: 10, essay: 5 };
  const DEFAULT_COUNTS = { choice: 10, judgment: 5, fill: 5, term: 4, concept: 2, essay: 1 };
  const DEFAULT_PER_SCORE = { choice: 1.5, judgment: 1.5, fill: 1.5, term: 5, concept: 5, essay: 40 };
  const HGK_GROUPS = { A: ['choice', 'judgment', 'fill'], B: ['term', 'concept'], C: ['essay'] };
  const HGK_TYPE_ORDER = ['choice', 'judgment', 'fill', 'term', 'concept', 'essay'];
  const MAX_TOTAL_QUESTIONS = 40;
  let examTimerCanvas = null;
  let lastTimerShown = -1;
  let lastTimerSaveAt = 0;
  let examAutoSubmitting = false;
  let pendingAIConnect = null;
  let examImageDropHandler = null;
  let aiOperationBusy = false;
  let lastAIStateConnected = false;
  let worldGenSession = null;

  /* ------------------------- image persistence -------------------------- */
  const imageMem = new Map();
  const imageStore = (() => {
    let dbPromise = null;
    function open() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) { reject(new Error('IndexedDB unavailable')); return; }
        const req = indexedDB.open('my-geography-images', 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('images')) db.createObjectStore('images');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
      }).catch(err => { dbPromise = null; throw err; });
      return dbPromise;
    }
    async function put(id, dataUrl) {
      imageMem.set(id, dataUrl);
      try {
        const db = await open();
        await new Promise((resolve, reject) => {
          const tx = db.transaction('images', 'readwrite');
          tx.objectStore('images').put(dataUrl, id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
        return true;
      } catch (err) {
        console.warn('[GeoAI] image DB unavailable; keeping inline fallback', err);
        return false;
      }
    }
    async function get(id) {
      if (imageMem.has(id)) return imageMem.get(id);
      try {
        const db = await open();
        const value = await new Promise((resolve, reject) => {
          const tx = db.transaction('images', 'readonly');
          const req = tx.objectStore('images').get(id);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        });
        if (value) imageMem.set(id, value);
        return value || null;
      } catch (_) { return null; }
    }
    async function removeMany(ids) {
      for (const id of ids) imageMem.delete(id);
      if (!ids.length) return;
      try {
        const db = await open();
        await new Promise(resolve => {
          const tx = db.transaction('images', 'readwrite');
          const st = tx.objectStore('images');
          ids.forEach(id => st.delete(id));
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } catch (_) { /* best effort */ }
    }
    return { put, get, removeMany };
  })();

  function newImageId() {
    return 'img-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function archiveImageIds(ar) {
    const ids = [];
    for (const ans of ar.answers || []) {
      if (ans && typeof ans === 'object' && Array.isArray(ans.images)) {
        for (const img of ans.images) if (img && img.id) ids.push(img.id);
      }
    }
    return ids;
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      if (file.size > 30 * 1024 * 1024) { reject(new Error('too-large')); return; }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        try {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (!w || !h) throw new Error('empty-image');
          const maxDim = 1280;
          if (Math.max(w, h) > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
          }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const g = canvas.getContext('2d');
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, w, h);
          g.drawImage(img, 0, 0, w, h);
          let q = 0.84;
          let dataUrl = canvas.toDataURL('image/jpeg', q);
          while (dataUrl.length > 1600000 && q > 0.5) {
            q -= 0.1;
            dataUrl = canvas.toDataURL('image/jpeg', q);
          }
          resolve({ dataUrl, width: w, height: h, mime: 'image/jpeg', size: dataUrl.length });
        } catch (err) { reject(err); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode-failed')); };
      img.src = url;
    });
  }

  async function hydrateImageThumbs(root) {
    if (!root) return;
    const imgs = Array.from(root.querySelectorAll('img[data-image-id]'));
    await Promise.all(imgs.map(async img => {
      if (img.dataset.loaded === '1' || img.getAttribute('src')) { img.dataset.loaded = '1'; return; }
      const url = await imageStore.get(img.dataset.imageId);
      if (url) { img.src = url; img.dataset.loaded = '1'; }
    }));
  }

  /* ---------------------- archive model & migration --------------------- */
  /* --------------------------- question-bank registry -------------------- */
  const LIBRARY_CACHE_KEY = 'my-geography.libraries.v1';
  let LIBRARY_REGISTRY = { list: [], byId: new Map(), defaultId: null, source: 'bundled', at: 0, error: null };
  let HUMAN_KB = {
    id: null, folder: '', title: '', shortTitle: '', version: '', description: '',
    valid: false, errors: [], warnings: [], isDefault: false,
    meta: { chapters: [], template: null, priorityWeights: { must: 3, reading: 2, reference: 1 } },
    entries: [], byId: new Map(), byChapter: new Map(), chapterIndex: new Map(),
    guidelines: { principlesFile: '', templateFile: '', scopeFile: '', principles: '', template: '', scope: '' },
  };

  function defaultPriorityWeights() { return { must: 3, reading: 2, reference: 1 }; }
  function deriveEssayReferenceChapters(meta, chapters) {
    if (Array.isArray(meta.essayReferenceChapters) && meta.essayReferenceChapters.length) {
      return meta.essayReferenceChapters.map(Number).filter(Number.isFinite);
    }
    const themes = Array.isArray(meta.essayThemes) ? meta.essayThemes : [];
    if (themes.length) {
      const sets = themes.map(t => new Set((t.chapters || []).map(Number)));
      const common = chapters.map(c => Number(c.chapter)).filter(n => sets.every(s => s.has(n)));
      if (common.length) return common;
    }
    return chapters.length ? [Number(chapters[chapters.length - 1].chapter)] : [];
  }
  function normalizeClientLibrary(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const meta = { ...(raw.meta && typeof raw.meta === 'object' ? raw.meta : {}) };
    const entries = Array.isArray(raw.entries) ? raw.entries : [];
    const chapters = Array.isArray(meta.chapters) ? meta.chapters.slice().sort((a, b) => Number(a.chapter) - Number(b.chapter)) : [];
    const byId = new Map();
    const byChapter = new Map();
    for (const e of entries) {
      if (!e || e.id == null) continue;
      e.id = String(e.id);
      e.chapter = Number(e.chapter);
      byId.set(e.id, e);
      if (!byChapter.has(e.chapter)) byChapter.set(e.chapter, []);
      byChapter.get(e.chapter).push(e);
    }
    for (const rows of byChapter.values()) rows.sort((a, b) => String(a.id).localeCompare(String(b.id)));
    const id = String(raw.id || meta.id || raw.folder || '').trim();
    const title = String(raw.title || meta.title || id || '题库').trim();
    meta.id = id;
    meta.title = title;
    meta.shortTitle = String(raw.shortTitle || meta.shortTitle || title).trim();
    meta.version = String(raw.version || meta.version || '1');
    meta.description = String(raw.description || meta.description || '');
    meta.essayReferenceChapters = deriveEssayReferenceChapters(meta, chapters);
    if (!Array.isArray(meta.essayThemes)) {
      meta.essayThemes = (Array.isArray(meta.essayTopics) ? meta.essayTopics : []).map(t => ({
        id: t.id, title: t.title, chapters: t.chapters || [],
        searchQuery: t.searchQuery || `site:gov.cn ${t.title} 政策 2025`,
        focus: t.focus || '结合真实的国家战略或重要观念，运用前面章节的知识，联系综合章节的视角展开论述，并举例说明。',
      }));
    }
    if (!meta.template || typeof meta.template !== 'object') {
      meta.template = {
        name: `${meta.shortTitle}标准题组模板（可调）`, totalScore: 100, timeLimit: 120,
        typeCounts: { choice: 10, judgment: 5, fill: 5, term: 4, concept: 2, essay: 1 },
        perScore: { choice: 1.5, judgment: 1.5, fill: 1.5, term: 5, concept: 5, essay: 40 },
      };
    }
    if (!meta.priorityWeights) meta.priorityWeights = defaultPriorityWeights();
    if (!meta.keyChapters) meta.keyChapters = chapters.filter(c => c.key).map(c => Number(c.chapter));
    const rawGuideline = raw.guidelines && typeof raw.guidelines === 'object' ? raw.guidelines : {};
    const guidelines = {
      principlesFile: rawGuideline.principlesFile || meta.principlesFile || meta.principles || '',
      templateFile: rawGuideline.templateFile || meta.templateFile || '',
      scopeFile: rawGuideline.scopeFile || meta.scopeFile || '',
      principles: rawGuideline.principles || rawGuideline.principlesText || '',
      template: rawGuideline.template || rawGuideline.templateText || '',
      scope: rawGuideline.scope || rawGuideline.scopeText || '',
    };
    const valid = raw.valid !== false && entries.length > 0 && chapters.length > 0;
    return {
      id, folder: String(raw.folder || id), title, shortTitle: meta.shortTitle, version: meta.version, description: meta.description,
      source: String(raw.source || meta.source || ''), valid, errors: Array.isArray(raw.errors) ? raw.errors.slice() : [],
      warnings: Array.isArray(raw.warnings) ? raw.warnings.slice() : [], isDefault: !!raw.isDefault,
      entries, byId, byChapter, chapterIndex: new Map(chapters.map((c, i) => [Number(c.chapter), i])),
      meta, chapters, guidelines,
      template: meta.template, priorityWeights: meta.priorityWeights,
      essayReferenceChapters: meta.essayReferenceChapters, essayThemes: meta.essayThemes,
      _raw: raw,
    };
  }
  function readLibraryCache() {
    try {
      const raw = localStorage.getItem(LIBRARY_CACHE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.libraries)) return null;
      return data;
    } catch (_) { return null; }
  }
  function writeLibraryCache() {
    try {
      localStorage.setItem(LIBRARY_CACHE_KEY, JSON.stringify({
        activeId: state.activeLibraryId || null,
        savedAt: Date.now(),
        source: LIBRARY_REGISTRY.source,
        libraries: LIBRARY_REGISTRY.list.map(l => l._raw).filter(Boolean),
      }));
    } catch (err) { console.warn('[libraries] unable to cache libraries', err); }
  }
  function bundledLibraryRaws() {
    if (Array.isArray(window.KB_LIBRARIES) && window.KB_LIBRARIES.length) return window.KB_LIBRARIES.slice();
    const raw = window.HUMAN_GEO_KB;
    if (!raw) return [];
    const meta = raw.meta || {};
    return [{
      id: meta.id || 'human-geography-v1', folder: 'human-geography',
      title: meta.title || '人文地理学知识库', shortTitle: meta.shortTitle || '人文地理学', version: meta.version || '',
      description: meta.description || '', valid: true, isDefault: true, isDefaultId: meta.id, entries: raw.entries || [], meta,
      guidelines: {
        principlesFile: meta.principlesFile || meta.principles || '', templateFile: meta.templateFile || '', scopeFile: meta.scopeFile || '',
        principles: meta.principlesText || '', template: meta.templateText || '', scope: meta.scopeText || '',
      },
    }];
  }
  function installLibraryRegistry(rawList, opts = {}) {
    const list = [];
    const byId = new Map();
    for (const raw of rawList || []) {
      let lib;
      try { lib = normalizeClientLibrary(raw); } catch (_) { lib = null; }
      if (!lib || !lib.id || byId.has(lib.id)) continue;
      list.push(lib); byId.set(lib.id, lib);
    }
    const valid = list.filter(l => l.valid);
    const preferred = opts.preferredId || state.activeLibraryId || null;
    const active = valid.find(l => l.id === preferred) || valid.find(l => l.isDefault) || valid[0] || null;
    LIBRARY_REGISTRY = {
      list, byId, defaultId: (valid.find(l => l.isDefault) || valid[0] || {}).id || null,
      source: opts.source || 'bundled', at: Date.now(), error: null,
    };
    if (active) { HUMAN_KB = active; state.activeLibraryId = active.id; }
    else { state.activeLibraryId = null; }
    if (opts.persist !== false) writeLibraryCache();
    return active;
  }
  function initLibraryRegistry() {
    const cache = readLibraryCache();
    let rawList = bundledLibraryRaws();
    let source = 'bundled';
    let preferred = null;
    if (cache) {
      preferred = cache.activeId || null;
      const map = new Map();
      for (const l of cache.libraries || []) if (l && (l.id || (l.meta && l.meta.id))) map.set(l.id || l.meta.id, l);
      for (const b of rawList) if (b && (b.id || (b.meta && b.meta.id))) map.set(b.id || b.meta.id, b);
      rawList = Array.from(map.values());
      source = 'cache';
    }
    installLibraryRegistry(rawList, { source, preferredId: preferred, persist: false });
  }
  function activeLibrary() { return HUMAN_KB; }
  function libraryById(id) { return LIBRARY_REGISTRY.byId.get(String(id || '')) || null; }
  function libraryShortName(lib) {
    const l = lib || HUMAN_KB;
    return (l && (l.shortTitle || l.title)) || '题库';
  }
  function libraryCuratedCount(lib) {
    const pool = lib && lib.meta && lib.meta.curatedPool;
    const n = Number(pool && pool.count != null ? pool.count : (lib && lib.curatedCount));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }
  function setActiveLibrary(id) {
    const lib = libraryById(id);
    if (!lib || !lib.valid) return false;
    if (state.activeLibraryId === lib.id) return true;
    state.activeLibraryId = lib.id;
    HUMAN_KB = lib;
    state.lastPlan = null;
    writeLibraryCache();
    return true;
  }
  async function syncLibrariesFromServer(opts = {}) {
    if (state.librarySyncing) return { ok: false, busy: true };
    state.librarySyncing = true;
    let result;
    try {
      const res = await GeoAI.getLibraries();
      if (!res || !Array.isArray(res.libraries)) throw new Error('题库列表为空');
      installLibraryRegistry(res.libraries, { source: 'server', preferredId: state.activeLibraryId, persist: true });
      LIBRARY_REGISTRY.at = Date.now();
      LIBRARY_REGISTRY.error = null;
      writeLibraryCache();
      const validCount = LIBRARY_REGISTRY.list.filter(l => l.valid).length;
      result = { ok: true, count: validCount, invalid: LIBRARY_REGISTRY.list.length - validCount };
    } catch (err) {
      LIBRARY_REGISTRY.error = err && err.message ? err.message : String(err);
      result = { ok: false, error: LIBRARY_REGISTRY.error };
    }
    state.librarySyncing = false;
    if (state.screen === 'libraries' && opts.rerender !== false) openScreen('libraries', 'main');
    if (opts.announce) {
      if (result.ok) showToast(tx('myLibrariesRefreshed', result.count));
      else showToast(tx('myLibrariesRefreshError', result.error));
    }
    return result;
  }

  const HGK_TYPES = ['choice', 'judgment', 'fill', 'term', 'concept', 'essay'];
  const QUESTION_TYPES = new Set(['choice', 'judgment', 'fill', 'term', 'concept', 'essay', 'short']);
  function questionType(q) {
    const t = q && q.type;
    return QUESTION_TYPES.has(t) ? t : 'choice';
  }
  function isObjectiveType(type) { return type === 'choice' || type === 'judgment' || type === 'fill'; }
  function defaultPoints(type) {
    return ({ choice: 2, judgment: 2, fill: 2, term: 5, concept: 5, essay: 10, short: 5 })[type] || 2;
  }
  function fmtScore(value) {
    const n = Math.round((Number(value) || 0) * 10) / 10;
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }
  function typeLabel(type) {
    if (type === 'judgment') return tx('judgmentLabel');
    if (type === 'fill') return tx('fillLabel');
    if (type === 'term') return tx('termLabel');
    if (type === 'concept') return tx('conceptLabel');
    if (type === 'short') return tx('shortAnswerLabel');
    if (type === 'essay') return tx('essayLabel');
    return tx('singleChoice');
  }
  function typeLabelForMode(type, modeId) {
    const m = examModeDef(modeId);
    if (state.locale === 'en_us' && m && m.id === 'postgrad' && type === 'concept') return tx('shortAnswerLabel');
    return (m && m.typeLabels && m.typeLabels[type]) || typeLabel(type);
  }
  function kbEntry(id, archive = null) {
    if (id == null) return null;
    const key = String(id);
    if (archive && archive.library_snapshot && Array.isArray(archive.library_snapshot.entries)) {
      const hit = archive.library_snapshot.entries.find(e => e && String(e.id) === key);
      if (hit) return hit;
    }
    const archiveLib = archive && archive.library_id ? libraryById(archive.library_id) : null;
    if (archiveLib && archiveLib.byId.has(key)) return archiveLib.byId.get(key);
    if (HUMAN_KB.byId.has(key)) return HUMAN_KB.byId.get(key);
    for (const lib of LIBRARY_REGISTRY.list) if (lib.byId.has(key)) return lib.byId.get(key);
    return null;
  }
  function kbChapterTitle(chapter, archive = null) {
    const find = chapters => (chapters || []).find(x => Number(x.chapter) === Number(chapter));
    if (archive && archive.library_snapshot) {
      const c = find(archive.library_snapshot.chapters);
      if (c) return c.title || '';
    }
    if (archive && archive.library_id) {
      const lib = libraryById(archive.library_id);
      const own = lib ? find(lib.meta.chapters) : null;
      if (own) return own.title || '';
    }
    const c = find(HUMAN_KB.meta.chapters);
    if (c) return c.title || '';
    for (const lib of LIBRARY_REGISTRY.list) {
      const other = find(lib.meta.chapters);
      if (other) return other.title || '';
    }
    return '';
  }
  function questionContextLabel(q) {
    if (q && q.chapter != null) return tx('chapterTag', String(q.chapter), q.chapter_title || kbChapterTitle(q.chapter) || '');
    return moduleDisplayName(q && q.module);
  }
  function defaultCuratedRatio(lib) {
    if (!libraryCuratedCount(lib)) return 0;
    const meta = (lib && lib.meta) || {};
    const raw = meta.curatedMixRatio != null ? meta.curatedMixRatio
      : (meta.curatedMinRatio != null ? meta.curatedMinRatio : 0.5);
    const n = Number(raw);
    return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0.5;
  }
  function examModeList(lib = HUMAN_KB) {
    const raw = lib && lib.meta && Array.isArray(lib.meta.examModes) ? lib.meta.examModes : [];
    if (raw.length) return raw;
    const tpl = (lib && lib.meta && lib.meta.template) || {};
    return [{
      id: 'final', label: tx('builderModeFinal'), useChapterWeights: true, curatedMix: true,
      typeCounts: tpl.typeCounts || {}, scoreWeights: tpl.perScore || {}, timeLimit: tpl.timeLimit || 120,
      priorityWeights: (lib && lib.meta && lib.meta.priorityWeights) || null,
    }];
  }
  function examModeDef(id) {
    const list = examModeList();
    return list.find(m => m.id === id) || list.find(m => m.id === (HUMAN_KB.meta && HUMAN_KB.meta.defaultExamMode)) || list[0];
  }
  // v2.11.0: the six type weights come from the library template's per-question
  // scores (for Human Geography: 1.5 / 1.5 / 1.5 / 5 / 5 / 40). Changing only
  // question counts rescales those weights to exactly 100 points, so essays
  // stay expensive and choice/judgment/fill stay cheap without any manual math.
  // v2.12.0: each exam mode can carry its own weight set (考研版: 6/10/15).
  function builderScoreWeights(modeId = 'final') {
    const mode = examModeDef(modeId);
    const tpl = (HUMAN_KB.meta && HUMAN_KB.meta.template) || {};
    const src = (mode && (mode.scoreWeights || mode.perScore)) || tpl.perScore || {};
    const out = {};
    for (const t of HGK_TYPE_ORDER) {
      const n = Number(src[t]);
      out[t] = Number.isFinite(n) && n > 0 ? n : DEFAULT_PER_SCORE[t];
    }
    return out;
  }
  function computeAutoScorePlan(typeCounts, modeId = 'final') {
    const weights = builderScoreWeights(modeId);
    const flatTypes = [];
    let totalWeight = 0;
    for (const t of HGK_TYPE_ORDER) {
      const n = Math.max(0, Math.round(Number(typeCounts && typeCounts[t]) || 0));
      for (let i = 0; i < n; i++) { flatTypes.push(t); totalWeight += weights[t]; }
    }
    const byType = {};
    const typeTenths = {};
    for (const t of HGK_TYPE_ORDER) { byType[t] = []; typeTenths[t] = 0; }
    if (!flatTypes.length || totalWeight <= 0) {
      return { byType, flatTenths: [], typeTenths, totalTenths: 0 };
    }
    const ideals = flatTypes.map(t => (1000 * weights[t]) / totalWeight);
    const tenths = ideals.map(v => Math.floor(v + 1e-9));
    const remainders = ideals.map((v, i) => v - tenths[i]);
    const left = 1000 - tenths.reduce((a, b) => a + b, 0);
    const order = ideals.map((_, i) => i).sort((a, b) => (remainders[b] - remainders[a]) || (a - b));
    for (let k = 0; k < left; k++) tenths[order[k % order.length]] += 1;
    for (let i = 0; i < flatTypes.length; i++) {
      const t = flatTypes[i];
      byType[t].push(tenths[i]);
      typeTenths[t] += tenths[i];
    }
    return { byType, flatTenths: tenths, typeTenths, totalTenths: tenths.reduce((a, b) => a + b, 0) };
  }
  function defaultBuilderPlan(modeId = null) {
    const meta = HUMAN_KB.meta || {};
    const tpl = meta.template || {};
    const modes = examModeList(HUMAN_KB);
    const fallbackMode = meta.defaultExamMode || (modes[0] && modes[0].id) || 'final';
    const mode = modes.find(m => m.id === modeId) || modes.find(m => m.id === fallbackMode) || modes[0] || {};
    const counts = {};
    const perScore = {};
    for (const t of HGK_TYPE_ORDER) {
      const mc = mode.typeCounts && mode.typeCounts[t] != null ? +mode.typeCounts[t] : (tpl.typeCounts || {})[t];
      const mw = mode.scoreWeights && mode.scoreWeights[t] != null ? +mode.scoreWeights[t] : (tpl.perScore || {})[t];
      counts[t] = Math.max(0, Math.min(MAX_COUNTS[t], Number.isFinite(mc) ? Math.round(mc) : DEFAULT_COUNTS[t]));
      perScore[t] = Number.isFinite(mw) ? Math.round(mw * 10) / 10 : DEFAULT_PER_SCORE[t];
    }
    const chapters = Array.isArray(meta.chapters) && meta.chapters.length ? meta.chapters : [];
    const chapterWeights = chapters.map(c => mode.useChapterWeights === false ? 1 : (c && Number.isFinite(+c.defaultWeight) ? +c.defaultWeight : 1));
    const pw = mode.priorityWeights || meta.priorityWeights || {};
    return {
      examMode: mode.id || 'final',
      libraryId: HUMAN_KB.id || null,
      template: tpl.name || HUMAN_KB.id || '',
      typeCounts: counts,
      perScore,
      timeLimit: Number.isFinite(+mode.timeLimit) ? +mode.timeLimit : (Number.isFinite(+tpl.timeLimit) ? +tpl.timeLimit : 120),
      chapterWeights,
      priorityWeights: {
        must: Number.isFinite(+pw.must) ? +pw.must : 3,
        reading: Number.isFinite(+pw.reading) ? +pw.reading : 2,
        reference: Number.isFinite(+pw.reference) ? +pw.reference : 1,
      },
      curatedRatio: mode.curatedMix === false ? 0 : defaultCuratedRatio(HUMAN_KB),
    };
  }
  function coerceBuilderPlan(input) {
    const modes = examModeList(HUMAN_KB);
    const wantedMode = input && input.examMode && modes.some(m => m.id === input.examMode) ? input.examMode : null;
    const base = defaultBuilderPlan(wantedMode);
    const mode = examModeDef(base.examMode);
    if (!input || typeof input !== 'object' || !input.typeCounts || input.typeCounts.term == null || input.typeCounts.concept == null) return base;
    if (input.libraryId && base.libraryId && input.libraryId !== base.libraryId) return base;
    for (const t of HGK_TYPE_ORDER) {
      base.typeCounts[t] = Math.max(0, Math.min(MAX_COUNTS[t], Math.round(Number(input.typeCounts[t]) || 0)));
      const ps = Number(input.perScore && input.perScore[t]);
      if (Number.isFinite(ps) && ps > 0) base.perScore[t] = Math.round(Math.min(100, ps) * 10) / 10;
    }
    if (Number.isFinite(+input.timeLimit)) base.timeLimit = Math.max(5, Math.min(240, Math.round(+input.timeLimit / 5) * 5));
    if (mode.useChapterWeights !== false && Array.isArray(input.chapterWeights) && input.chapterWeights.length === base.chapterWeights.length) {
      base.chapterWeights = input.chapterWeights.map(w => Math.max(0, Math.min(10, Number.isFinite(+w) ? +w : 1)));
    }
    if (input.priorityWeights && typeof input.priorityWeights === 'object') {
      for (const p of ['must', 'reading', 'reference']) {
        if (Number.isFinite(+input.priorityWeights[p])) base.priorityWeights[p] = Math.max(0, Math.min(10, +input.priorityWeights[p]));
      }
    }
    if (mode.curatedMix !== false && input.curatedRatio != null && Number.isFinite(+input.curatedRatio)) {
      base.curatedRatio = Math.max(0, Math.min(1, Math.round(+input.curatedRatio * 100) / 100));
    }
    return base;
  }
  function kbPriorityLabel(priority) {
    if (priority === 'must') return tx('kbPriorityMust');
    if (priority === 'reading') return tx('kbPriorityReading');
    if (priority === 'reference') return tx('kbPriorityReference');
    return priority || '';
  }
  function moduleDisplayName(key) {
    const bank = window.MY_GEO_BANK;
    if (!bank) return '';
    let mod = null;
    if (typeof key === 'number') mod = bank.modules[key];
    else mod = bank.modules.find(m => m.id === key);
    if (!mod) return typeof key === 'string' ? key : '';
    return state.locale === 'en_us' ? mod.nameEn : mod.name;
  }
  function answerLetter(idx) { return idx === null || idx === undefined ? tx('notAnswered') : String.fromCharCode(65 + idx); }
  function normalizeSubjectiveValue(ans) {
    if (ans && typeof ans === 'object' && !Array.isArray(ans)) {
      return {
        text: typeof ans.text === 'string' ? ans.text : '',
        images: Array.isArray(ans.images) ? ans.images.filter(i => i && typeof i === 'object') : [],
      };
    }
    if (typeof ans === 'string') return { text: ans, images: [] };
    return { text: '', images: [] };
  }
  function ensureSubjectiveAnswer(ar, idx) {
    const cur = ar.answers[idx];
    if (cur && typeof cur === 'object' && !Array.isArray(cur)) {
      if (typeof cur.text !== 'string') cur.text = '';
      if (!Array.isArray(cur.images)) cur.images = [];
      return cur;
    }
    const next = { text: typeof cur === 'string' ? cur : '', images: [] };
    ar.answers[idx] = next;
    return next;
  }
  function getSubjectiveAnswer(ar, idx) { return normalizeSubjectiveValue(ar.answers[idx]); }
  function normalizeFillBlanks(q) {
    let raw = q && Array.isArray(q.blanks) ? q.blanks : null;
    if (!raw) {
      if (q && Array.isArray(q.answers)) raw = q.answers.map(a => ({ answers: Array.isArray(a) ? a : [String(a || '')] }));
      else raw = [{ answers: [String(q && (q.answer || q.answerText) || '')] }];
    }
    return raw.map(b => {
      let answers;
      if (typeof b === 'string') answers = [b];
      else if (Array.isArray(b)) answers = b;
      else if (b && typeof b === 'object') answers = b.answers || b.acceptableAnswers || b.acceptedAnswers || b.accepted || [b.answer || ''];
      else answers = [''];
      if (typeof answers === 'string') answers = [answers];
      answers = answers.map(String).map(s => s.trim()).filter(Boolean);
      return { answers: answers.length ? answers : [''], ...(b && typeof b === 'object' && b.hint ? { hint: String(b.hint) } : {}) };
    });
  }
  function normalizeFillValue(ans, count) {
    let arr = [];
    if (ans && typeof ans === 'object' && Array.isArray(ans.blanks)) arr = ans.blanks;
    else if (Array.isArray(ans)) arr = ans;
    arr = arr.map(v => typeof v === 'string' ? v : (v == null ? '' : String(v)));
    while (arr.length < count) arr.push('');
    return { blanks: arr.slice(0, count) };
  }
  function ensureFillAnswer(ar, idx) {
    const n = normalizeFillBlanks(ar.questions[idx]).length;
    const cur = normalizeFillValue(ar.answers[idx], n);
    ar.answers[idx] = cur;
    return cur;
  }
  function getFillAnswer(ar, idx) {
    return normalizeFillValue(ar.answers[idx], normalizeFillBlanks(ar.questions[idx]).length);
  }
  function normCompareText(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\s\u3000，。；：、,.!?！？;:（）()“”"'‘’《》<>【】\[\]—\-_/\\]/g, '');
  }
  function blankIsCorrect(blank, value) {
    const v = normCompareText(value);
    if (!v) return false;
    return (blank.answers || []).some(a => normCompareText(a) === v);
  }
  function isQuestionAnswered(q, ans) {
    const t = questionType(q);
    if (t === 'choice' || t === 'judgment') return typeof ans === 'number' && ans >= 0 && ans < Math.max(2, (q.options || []).length);
    if (t === 'fill') return normalizeFillValue(ans, normalizeFillBlanks(q).length).blanks.some(v => v.trim().length > 0);
    const a = normalizeSubjectiveValue(ans);
    return a.text.trim().length > 0 || a.images.length > 0;
  }
  function answeredCount(ar) {
    return ar.questions.reduce((n, q, i) => n + (isQuestionAnswered(q, ar.answers[i]) ? 1 : 0), 0);
  }
  function archiveTotalPoints(ar) {
    return (ar.questions || []).reduce((sum, q) => sum + (typeof q.points === 'number' && q.points > 0 ? q.points : defaultPoints(questionType(q))), 0);
  }

  function makeObjectiveResultItem(q, i, ans) {
    const type = questionType(q);
    if (type === 'fill') {
      const blanks = normalizeFillBlanks(q);
      const vals = normalizeFillValue(ans, blanks.length).blanks;
      const marks = blanks.map((b, bi) => blankIsCorrect(b, vals[bi]));
      const nCorrect = marks.filter(Boolean).length;
      const score = blanks.length ? Math.round((q.points * nCorrect / blanks.length) * 10) / 10 : 0;
      return {
        index: i, score, maxScore: q.points, correct: marks.every(Boolean),
        chosen: vals.slice(), blankCorrect: marks, feedback: '', gradedBy: 'local',
      };
    }
    const chosen = typeof ans === 'number' ? ans : null;
    const correct = chosen === q.answer;
    return {
      index: i, score: correct ? q.points : 0, maxScore: q.points,
      correct, chosen, feedback: '', gradedBy: 'local',
    };
  }

  function computeLegacyResults(ar) {
    const items = ar.questions.map((q, i) => {
      if (isObjectiveType(questionType(q))) return makeObjectiveResultItem(q, i, ar.answers[i]);
      return { index: i, score: 0, maxScore: q.points, correct: null, feedback: '', gradedBy: 'local' };
    });
    const totalPoints = archiveTotalPoints(ar);
    const score = Math.round(items.reduce((s, it) => s + it.score, 0) * 10) / 10;
    return {
      score, totalPoints, percentage: totalPoints ? Math.round((score / totalPoints) * 1000) / 10 : 0,
      items, gradedAt: ar.submittedAt || ar.updatedAt || Date.now(), model: ar.model || null,
    };
  }

  // Older generated papers could contain "图中""如下图" etc. even though the
  // app never attaches figures. New generations are rejected server-side; for
  // existing archives strip those deictic references on load so they remain
  // answerable after a refresh.
  const LEGACY_FIGURE_REF_PATTERNS = [
    /从(?:上|下)?图(?:中)?(?:可以看出|可知|可见|显示)[，,：:]?\s*/g,
    /(?:如|见|附|看|读|据|根据|结合|参看|参见)(?:上|下|附)?图\s*[0-9A-Za-z一二三四五六七八九十]*\s*(?:所示|中|内|里|例)?[，,：:]?\s*/g,
    /(?:上|下|附)图\s*[0-9A-Za-z一二三四五六七八九十]*\s*(?:所示|中|内|里|例)?[，,：:]?\s*/g,
    /图\s*[0-9A-Za-z一二三四五六七八九十]+\s*(?:所示|中|内)?[，,：:]?\s*/g,
    /第[一二三四五六七八九十0-9]+图[，,：:]?\s*/g,
    /图(?:所示|中|内|里|例)[，,：:]?\s*/g,
    /(?:如|见|附|根据|据|参看|参见|结合|看|读)(?:上|下|附)?表\s*[0-9A-Za-z一二三四五六七八九十]*\s*(?:所示|中|内|里)?[，,：:]?\s*/g,
    /(?:上|下|附)表\s*[0-9A-Za-z一二三四五六七八九十]*\s*(?:所示|中|内|里)?[，,：:]?\s*/g,
    /表\s*[0-9A-Za-z一二三四五六七八九十]+\s*(?:所示|中|内)?[，,：:]?\s*/g,
    /第[一二三四五六七八九十0-9]+表[，,：:]?\s*/g,
    /表(?:所示|中|内|里)[，,：:]?\s*/g,
    /表格(?:中|内|里|所示)?[，,：:]?\s*/g,
    /\b(?:figure|fig\.?|diagram|chart|table)\s*(?:\d+|[A-Z])\b[.,:]?\s*/gi,
  ];
  function cleanLegacyFigureReferences(text) {
    let s = String(text == null ? '' : text);
    const original = s;
    for (const re of LEGACY_FIGURE_REF_PATTERNS) { re.lastIndex = 0; s = s.replace(re, ''); }
    if (s === original) return { text: s, changed: false };
    s = s.replace(/[ \t]{2,}/g, ' ').replace(/\s+([，。；：！？、])/g, '$1').replace(/^[，,：:；;。\s]+/, '').trim();
    return { text: s, changed: true };
  }
  function repairLegacyFigureReferences(q) {
    let changed = false;
    const stem = cleanLegacyFigureReferences(q.stem);
    if (stem.changed && stem.text.length >= 4) { q.stem = stem.text; q.question = q.stem; changed = true; }
    for (const key of ['requirements', 'explain', 'referenceAnswer']) {
      if (!q[key]) continue;
      const r = cleanLegacyFigureReferences(q[key]);
      if (r.changed && r.text) { q[key] = r.text; changed = true; }
    }
    if (Array.isArray(q.options) && q.options.length) {
      const next = q.options.map(o => cleanLegacyFigureReferences(o));
      if (next.some(x => x.changed) && next.every(x => x.text)) {
        const trimmed = next.map(x => x.text);
        if (new Set(trimmed).size === trimmed.length) { q.options = trimmed; changed = true; }
      }
    }
    if (Array.isArray(q.gradingCriteria) && q.gradingCriteria.length) {
      const next = q.gradingCriteria.map(c => cleanLegacyFigureReferences(c));
      if (next.some(x => x.changed)) { q.gradingCriteria = next.map(x => x.text || '按知识库要点作答。'); changed = true; }
    }
    if (Array.isArray(q.blanks)) {
      for (const b of q.blanks) {
        if (b && typeof b.hint === 'string' && b.hint) {
          const r = cleanLegacyFigureReferences(b.hint);
          if (r.changed) { b.hint = r.text; changed = true; }
        }
      }
    }
    if (changed) { q.figure_ref_sanitized = true; q.updatedAt = Date.now(); }
    return changed;
  }

  function normalizeArchive(raw, i) {
    const a = raw;
    if (typeof a.number !== 'number') a.number = i + 1;
    if (!a.plan || typeof a.plan !== 'object') a.plan = { counts: [0, 0, 0, 0], timeLimit: 45 };
    if (typeof a.plan.timeLimit !== 'number' || !isFinite(a.plan.timeLimit)) a.plan.timeLimit = 45;
    if (!a.library_id || typeof a.library_id !== 'string') {
      a.library_id = (a.library_snapshot && a.library_snapshot.id) || a.libraryId || LIBRARY_REGISTRY.defaultId || 'human-geography-v1';
    }
    if (!a.library_title) {
      const lib = LIBRARY_REGISTRY.byId.get(a.library_id);
      a.library_title = (a.library_snapshot && a.library_snapshot.title) || (lib && lib.title) || '';
    }
    if (!a.library_version) {
      const lib = LIBRARY_REGISTRY.byId.get(a.library_id);
      a.library_version = (a.library_snapshot && a.library_snapshot.version) || (lib && lib.version) || '';
    }
    if (!a.library_snapshot || !Array.isArray(a.library_snapshot.entries) || !a.library_snapshot.entries.length) a.library_snapshot = null;
    const bank = window.MY_GEO_BANK;
    if (!a.plan.typeCounts || typeof a.plan.typeCounts !== 'object') {
      const tc = {};
      for (const q of a.questions) { const t = questionType(q); tc[t] = (tc[t] || 0) + 1; }
      a.plan.typeCounts = tc;
    }
    a.questions.forEach((q, qi) => {
      if (!q.type) q.type = 'choice';
      q.type = questionType(q);
      if (typeof q.points !== 'number' || !(q.points > 0)) q.points = defaultPoints(q.type);
      if (typeof q.score !== 'number') q.score = q.points;
      if (!Array.isArray(q.reference_ids)) q.reference_ids = Array.isArray(raw.reference_ids) ? raw.reference_ids.slice() : [];
      if (q.chapter == null && q.reference_ids.length) {
        const e = kbEntry(q.reference_ids[0], a);
        if (e) q.chapter = e.chapter;
      }
      if (q.chapter != null) {
        q.chapter = Number(q.chapter);
        if (!q.chapter_title) q.chapter_title = kbChapterTitle(q.chapter, a);
      } else if (typeof q.module === 'number') {
        const mod = bank && bank.modules[q.module];
        q.module = mod ? mod.id : 'earth';
      } else if (typeof q.module !== 'string' || (bank && !bank.modules.some(m => m.id === q.module))) {
        if (bank && bank.modules && bank.modules.length) q.module = bank.modules[qi % bank.modules.length].id;
      }
      if (!q.question_id) q.question_id = 'HGQ-' + String(a.number).padStart(2, '0') + '-' + String(qi + 1).padStart(2, '0');
      q.stem = String(q.stem || q.question || '');
      q.question = q.stem;
      q.explain = typeof q.explain === 'string' ? q.explain : '';
      if (q.type === 'choice') {
        if (!Array.isArray(q.options)) q.options = [];
        if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.options.length) q.answer = 0;
        if (!Array.isArray(q.options) || q.options.length < 2) q.options = ['正确选项', '错误选项'];
      } else if (q.type === 'judgment') {
        q.options = ['正确', '错误'];
        if (q.answer === true || q.answer === '正确' || q.answer === 'T' || q.answer === 'true') q.answer = 0;
        else if (q.answer === false || q.answer === '错误' || q.answer === 'F' || q.answer === 'false') q.answer = 1;
        else q.answer = q.answer === 0 || q.answer === 1 ? q.answer : 0;
      } else if (q.type === 'fill') {
        q.blanks = normalizeFillBlanks(q);
      } else {
        if (Array.isArray(q.rubric) && (!Array.isArray(q.gradingCriteria) || !q.gradingCriteria.length)) q.gradingCriteria = q.rubric.slice();
        if (typeof q.referenceAnswer !== 'string') q.referenceAnswer = '';
        if (!Array.isArray(q.gradingCriteria)) q.gradingCriteria = [];
      }
      repairLegacyFigureReferences(q);
    });
    if (!Array.isArray(a.answers) || a.answers.length !== a.questions.length) {
      a.answers = Array(a.questions.length).fill(null);
    }
    a.answers = a.answers.map((ans, qi) => {
      const q = a.questions[qi];
      const t = questionType(q);
      if (t === 'choice' || t === 'judgment') {
        const max = Math.max(2, (q.options || []).length);
        return typeof ans === 'number' && ans >= 0 && ans < max ? ans : null;
      }
      if (t === 'fill') return normalizeFillValue(ans, normalizeFillBlanks(q).length);
      return normalizeSubjectiveValue(ans);
    });
    if (!['new', 'in_progress', 'submitted'].includes(a.status)) a.status = 'new';
    if (typeof a.remainingSeconds !== 'number' || !isFinite(a.remainingSeconds)) {
      a.remainingSeconds = a.plan.timeLimit * 60;
    }
    if (typeof a.currentIndex !== 'number' || a.currentIndex < 0 || a.currentIndex >= a.questions.length) a.currentIndex = 0;
    a.totalPoints = archiveTotalPoints(a);
    a.title = typeof a.title === 'string' ? a.title : '';
    if (a.status === 'submitted') {
      if (!a.results || !Array.isArray(a.results.items) || a.results.items.length !== a.questions.length) {
        a.results = computeLegacyResults(a);
      }
      a.score = a.results.score;
      a.totalPoints = a.results.totalPoints;
    } else {
      a.results = null;
      a.score = null;
    }
    if (a.questions.some(q => q.figure_ref_sanitized)) a.figure_ref_repaired = true;
    return a;
  }

  function loadArchives() {
    try {
      const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
      if (!raw) return [];
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return [];
      return list
        .filter(a => a && typeof a.id === 'string' && a.plan && Array.isArray(a.questions) && a.questions.length)
        .map((a, i) => normalizeArchive(a, i));
    } catch (err) {
      console.warn('[archives] unable to read saved archives', err);
      return [];
    }
  }

  function saveArchives() {
    try {
      localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(state.archives));
    } catch (err) {
      console.warn('[archives] unable to save archives', err);
    }
  }

  function getArchive(id) { return state.archives.find(a => a.id === id) || null; }
  function getSelectedArchive() { return getArchive(state.selectedArchiveId); }
  function getActiveArchive() { return getArchive(state.activeExamId); }
  function archiveName(ar) { return tx('paperName', String(ar.number).padStart(2, '0')); }

  function archiveStatusText(ar) {
    if (ar.status === 'submitted') return tx('statusSubmitted', fmtScore(ar.score == null ? 0 : ar.score), fmtScore(archiveTotalPoints(ar)));
    if (ar.status === 'in_progress') return tx('statusProgress', answeredCount(ar), ar.questions.length);
    return tx('statusNew');
  }
  function archiveRowText(ar) {
    const modeTag = ar.plan && ar.plan.examMode === 'postgrad' ? '[' + tx('builderModePostgrad') + '] ' : '';
    return modeTag + archiveName(ar) + '  ·  ' + tx('archiveMeta', ar.questions.length, ar.plan.timeLimit, archiveStatusText(ar));
  }

  function nextArchiveNumber() {
    let maxNum = 0;
    for (const a of state.archives) if (typeof a.number === 'number' && a.number > maxNum) maxNum = a.number;
    return maxNum + 1;
  }

  function buildArchiveLibrarySnapshot(lib, questions) {
    if (!lib) return null;
    const ids = new Set();
    for (const q of questions || []) for (const id of (q.reference_ids || [])) ids.add(String(id));
    return {
      id: lib.id, title: lib.title, shortTitle: lib.shortTitle, version: lib.version, folder: lib.folder,
      chapters: (lib.meta.chapters || []).map(c => ({ ...c })),
      principlesFile: lib.guidelines ? lib.guidelines.principlesFile : '',
      templateFile: lib.guidelines ? lib.guidelines.templateFile : '',
      capturedAt: Date.now(),
      entries: (lib.entries || []).filter(e => ids.has(String(e.id))).map(e => ({
        id: e.id, chapter: e.chapter, topic: e.topic || '', kind: e.kind || '', priority: e.priority, text: e.text,
      })),
    };
  }

  function createArchiveFromAIPaper(paper, plan, meta) {
    const number = nextArchiveNumber();
    const lib = (plan && plan.libraryId && libraryById(plan.libraryId))
      || (meta && meta.library && libraryById(meta.library.id))
      || HUMAN_KB;
    const libChapter = n => {
      const c = ((lib && lib.meta && lib.meta.chapters) || []).find(x => Number(x.chapter) === Number(n));
      return c ? c.title : '';
    };
    const questions = (paper.questions || []).map((raw, i) => {
      const type = questionType(raw);
      const refIds = Array.isArray(raw.reference_ids) ? raw.reference_ids.map(String) : [];
      const anchor = refIds.length ? ((lib && lib.byId.get(refIds[0])) || kbEntry(refIds[0])) : null;
      const chapter = raw.chapter != null ? Number(raw.chapter) : (anchor ? anchor.chapter : null);
      const pts = typeof raw.points === 'number' ? raw.points : (typeof raw.score === 'number' ? raw.score : (plan && plan.perScore && plan.perScore[type] != null ? Number(plan.perScore[type]) : defaultPoints(type)));
      const q = {
        type,
        question_id: raw.question_id || ('HGQ-' + String(number).padStart(2, '0') + '-' + String(i + 1).padStart(2, '0')),
        chapter,
        chapter_title: raw.chapter_title || (chapter != null ? libChapter(chapter) : ''),
        topic: raw.topic || (anchor ? anchor.topic : ''),
        stem: String(raw.stem || raw.question || ''),
        question: String(raw.stem || raw.question || ''),
        points: pts,
        score: pts,
        reference_ids: refIds,
        primary_priority: raw.primary_priority || (anchor ? anchor.priority : ''),
        requirements: typeof raw.requirements === 'string' ? raw.requirements : '',
        explain: typeof raw.explain === 'string' ? raw.explain : '',
      };
      if (type === 'choice') {
        q.options = Array.isArray(raw.options) ? raw.options.map(String) : [];
        q.answer = typeof raw.answer === 'number' ? raw.answer : 0;
      } else if (type === 'judgment') {
        q.options = ['正确', '错误'];
        q.answer = raw.answer === true || raw.answer === '正确' || raw.answer === 'T' || raw.answer === 'true' ? 0
          : (raw.answer === false || raw.answer === '错误' || raw.answer === 'F' || raw.answer === 'false' ? 1 : (raw.answer === 1 ? 1 : 0));
      } else if (type === 'fill') {
        q.blanks = normalizeFillBlanks(raw);
      } else {
        q.referenceAnswer = String(raw.referenceAnswer || '');
        q.gradingCriteria = Array.isArray(raw.gradingCriteria) ? raw.gradingCriteria.map(String)
          : (Array.isArray(raw.rubric) ? raw.rubric.map(String) : []);
        if (raw.web_sources && Array.isArray(raw.web_sources)) q.web_sources = raw.web_sources.slice(0, 5);
        if (raw.theme_title) q.theme_title = String(raw.theme_title);
      }
      return q;
    });
    const counts = plan && plan.typeCounts ? { ...plan.typeCounts } : {};
    const perScore = plan && plan.perScore ? { ...plan.perScore } : {};
    const timeLimit = plan && plan.timeLimit ? plan.timeLimit : 120;
    const librarySnapshot = buildArchiveLibrarySnapshot(lib, questions);
    const ar = {
      id: 'paper-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      number,
      title: paper.title || '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      source: 'ai',
      provider: meta && meta.provider ? meta.provider : null,
      model: meta && meta.model ? meta.model : null,
      library_id: lib && lib.id ? lib.id : null,
      library_title: lib && lib.title ? lib.title : '',
      library_version: lib && lib.version ? lib.version : '',
      library_snapshot: librarySnapshot,
      plan: {
        examMode: (plan && plan.examMode) || 'final',
        template: (plan && plan.template) || (lib && lib.meta && lib.meta.template && lib.meta.template.name) || (lib && lib.id) || '', totalScore: 100,
        typeCounts: counts, perScore, timeLimit,
        chapterWeights: Array.isArray(plan && plan.chapterWeights) ? plan.chapterWeights.slice() : null,
        priorityWeights: plan && plan.priorityWeights ? { ...plan.priorityWeights } : null,
        seed: plan && plan.seed != null ? plan.seed : null,
      },
      generation: meta && meta.generation ? meta.generation : null,
      questions,
      answers: Array(questions.length).fill(null),
      currentIndex: 0,
      status: 'new',
      remainingSeconds: timeLimit * 60,
      score: null,
      totalPoints: questions.reduce((s, q) => s + q.points, 0),
      results: null,
      startedAt: null,
      submittedAt: null,
    };
    state.archives.unshift(ar);
    state.selectedArchiveId = ar.id;
    state.archiveScroll = 0;
    saveArchives();
    return ar;
  }

  /* -------------------------- archive actions --------------------------- */
  function enterArchive(id) {
    const ar = getArchive(id);
    if (!ar) return;
    state.activeExamId = id;
    state.selectedArchiveId = id;
    if (ar.status === 'submitted') {
      openScreen('exam-result', 'singleplayer');
      return;
    }
    if (ar.status === 'new') {
      ar.status = 'in_progress';
      ar.startedAt = Date.now();
      ar.remainingSeconds = ar.plan.timeLimit * 60;
      ar.currentIndex = 0;
      ar.updatedAt = Date.now();
      state.autoSubmitBlockedId = null;
      saveArchives();
    }
    openScreen('exam', 'singleplayer');
  }

  function redoArchive(ar) {
    const ids = archiveImageIds(ar);
    if (ids.length) imageStore.removeMany(ids);
    ar.answers = Array(ar.questions.length).fill(null);
    ar.currentIndex = 0;
    ar.status = 'new';
    ar.score = null;
    ar.totalPoints = archiveTotalPoints(ar);
    ar.results = null;
    ar.startedAt = null;
    ar.submittedAt = null;
    ar.remainingSeconds = ar.plan.timeLimit * 60;
    ar.updatedAt = Date.now();
    state.selectedArchiveId = ar.id;
    state.autoSubmitBlockedId = null;
    saveArchives();
    enterArchive(ar.id);
  }

  function finalizeArchive(ar, aiMap, meta) {
    const items = ar.questions.map((q, i) => {
      const type = questionType(q);
      if (isObjectiveType(type)) return makeObjectiveResultItem(q, i, ar.answers[i]);
      const ai = aiMap && aiMap[i];
      if (ai) {
        const n = Number(ai.score);
        const score = Math.max(0, Math.min(q.points, Number.isFinite(n) ? Math.round(n * 10) / 10 : 0));
        return {
          index: i, score, maxScore: q.points, correct: null,
          feedback: String(ai.feedback || ''), gradedBy: 'ai',
        };
      }
      return { index: i, score: 0, maxScore: q.points, correct: null, feedback: '', gradedBy: 'local' };
    });
    const totalPoints = archiveTotalPoints(ar);
    const score = Math.round(items.reduce((s, it) => s + it.score, 0) * 10) / 10;
    ar.results = {
      score, totalPoints,
      percentage: totalPoints > 0 ? Math.round((score / totalPoints) * 1000) / 10 : 0,
      items, gradedAt: Date.now(), model: meta && meta.model ? meta.model : (ar.model || null),
    };
    ar.score = score;
    ar.totalPoints = totalPoints;
    ar.status = 'submitted';
    ar.submittedAt = Date.now();
    ar.updatedAt = Date.now();
    ar.remainingSeconds = Math.max(0, ar.remainingSeconds || 0);
    state.autoSubmitBlockedId = null;
    saveArchives();
    return ar.results;
  }

  function goAfterSubmit(ar, results, opts = {}) {
    const wasExam = !!opts.wasExam;
    if (wasExam || state.screen === 'exam') openScreen('exam-result', 'singleplayer');
    else if (state.screen === 'singleplayer') openScreen('singleplayer');
    else openScreen('singleplayer');
    if (opts.auto) showToast(tx('timeUpToast'));
    else showToast(tx('submittedToast', fmtScore(results.score), fmtScore(results.totalPoints)));
  }

  async function submitArchiveFlow(ar, opts = {}) {
    if (!ar || ar.status === 'submitted' || aiOperationBusy) return;
    const wasExam = state.screen === 'exam' && state.activeExamId === ar.id;
    const subjective = [];
    for (let i = 0; i < ar.questions.length; i++) {
      const q = ar.questions[i];
      if (isObjectiveType(questionType(q))) continue;
      const ans = getSubjectiveAnswer(ar, i);
      if (ans.text.trim() || ans.images.length) subjective.push(i);
    }
    if (!subjective.length) {
      const results = finalizeArchive(ar, {}, { model: ar.model });
      goAfterSubmit(ar, results, { wasExam, auto: !!opts.auto });
      return;
    }
    aiOperationBusy = true;
    let probe;
    try { probe = await GeoAI.ensureConnected(); }
    catch (err) { probe = { connected: false, reachable: false, reason: null }; }
    if (!probe.connected) {
      aiOperationBusy = false;
      if (opts.auto) state.autoSubmitBlockedId = ar.id;
      openAINotConnectedModal({
        pending: { kind: 'submit', archiveId: ar.id, auto: !!opts.auto },
        reason: probe.reachable ? probe.reason : null,
      });
      return;
    }
    openAIBusyModal(tx('gradingTitle'), tx('gradingHint'));
    try {
      const items = [];
      for (const qi of subjective) {
        const q = ar.questions[qi];
        const ans = getSubjectiveAnswer(ar, qi);
        const images = [];
        for (const im of ans.images) {
          const u = await imageStore.get(im.id) || im.dataUrl || null;
          if (u) images.push(u);
        }
        items.push({
          index: qi, type: questionType(q), module: q.module,
          moduleName: moduleDisplayName(q.module), stem: q.stem,
          chapter: q.chapter, chapter_title: q.chapter_title || kbChapterTitle(q.chapter, ar),
          reference_ids: Array.isArray(q.reference_ids) ? q.reference_ids : [],
          primary_priority: q.primary_priority || '',
          referenceAnswer: q.referenceAnswer || '',
          gradingCriteria: Array.isArray(q.gradingCriteria) ? q.gradingCriteria : [],
          maxScore: q.points, text: ans.text, images,
        });
      }
      const gradePayload = { items, libraryId: ar.library_id || LIBRARY_REGISTRY.defaultId || null };
      if (ar.library_snapshot && Array.isArray(ar.library_snapshot.entries) && ar.library_snapshot.entries.length) {
        gradePayload.librarySnapshot = {
          id: ar.library_snapshot.id || ar.library_id, title: ar.library_snapshot.title || ar.library_title || '',
          version: ar.library_snapshot.version || ar.library_version || '',
          entries: ar.library_snapshot.entries,
        };
      }
      const res = await GeoAI.gradeExam(gradePayload);
      if (!res || !Array.isArray(res.results)) throw Object.assign(new Error('AI 批改结果为空'), { code: 'AI_BAD_OUTPUT' });
      const aiMap = {};
      for (const r of res.results) if (r && Number.isInteger(r.index)) aiMap[r.index] = r;
      for (const qi of subjective) {
        if (!aiMap[qi]) throw Object.assign(new Error('AI 批改结果不完整，请重试'), { code: 'AI_BAD_OUTPUT' });
      }
      const results = finalizeArchive(ar, aiMap, { model: res.model || ar.model });
      aiOperationBusy = false;
      closeModal();
      goAfterSubmit(ar, results, { wasExam, auto: !!opts.auto });
    } catch (err) {
      aiOperationBusy = false;
      closeModal();
      if (err.code === 'AI_NOT_CONNECTED' || err.code === 'AI_NOT_AVAILABLE' || err.code === 'UNAUTHORIZED') {
        if (opts.auto) state.autoSubmitBlockedId = ar.id;
        openAINotConnectedModal({
          pending: { kind: 'submit', archiveId: ar.id, auto: !!opts.auto },
          reason: err.code === 'AI_NOT_CONNECTED' ? null : err.message,
        });
      } else {
        openAIErrorModal(tx('aiGradeErrorTitle'), (err.message || 'AI 批改失败') + '\n' + tx('aiErrorHint'),
          () => submitArchiveFlow(ar, { auto: !!opts.auto }));
      }
    }
  }

  /* ---------------------------- AI badges -------------------------------- */
  function aiBadgeText() { return GeoAI.isConnected() ? tx('aiStatusConnected') : tx('aiStatusDisconnected'); }
  function paintAIBadge(canvas) {
    const connected = GeoAI.isConnected();
    paintCanvas(canvas, connected ? tx('aiStatusConnected') : tx('aiStatusDisconnected'),
      connected ? { color: '#9df5a0', shadow: '#173c19' } : { color: '#ffb4a7', shadow: '#4a1714' });
    const right = Number(canvas.dataset.aiRight || 770);
    canvas.style.left = (right - canvas._advSource * UNIT).toFixed(2) + 'px';
    canvas.style.top = (canvas.dataset.aiTop || '16') + 'px';
    canvas.title = aiBadgeText();
  }
  function makeAIBadge(parent, right = 770, top = 16) {
    const c = document.createElement('canvas');
    c.className = 'mc-label sub-label ai-badge';
    c.setAttribute('aria-hidden', 'true');
    c.dataset.aiRight = String(right);
    c.dataset.aiTop = String(top);
    paintAIBadge(c);
    parent.appendChild(c);
    return c;
  }
  function refreshAIBadges() {
    document.querySelectorAll('canvas.ai-badge').forEach(paintAIBadge);
  }

  function getLocalAppDir() {
    if (window.MC_DESKTOP && window.MC_DESKTOP.pluginRoot) return window.MC_DESKTOP.pluginRoot;
    if (location.protocol !== 'file:') return '';
    try {
      let p = decodeURIComponent(location.pathname || '');
      if (/^\/[A-Za-z]:\//.test(p)) p = p.slice(1).replace(/\//g, '\\');
      else if (/^[A-Za-z]:\//.test(p)) p = p.replace(/\//g, '\\');
      else { const k = p.lastIndexOf('/'); return k > 0 ? p.slice(0, k) : ''; }
      const k = p.lastIndexOf('\\');
      return k > 0 ? p.slice(0, k) : p;
    } catch (_) { return ''; }
  }

  function buildAIConnectPayload() {
    const dir = getLocalAppDir();
    const target = dir || '（MY GEOGRAPHY 应用所在文件夹）';
    const desktop = window.MC_DESKTOP;
    const shortcut = desktop && desktop.shortcutPath
      ? '（也可以把桌面快捷方式「我的地理」直接拖进对话；它的目标「' + desktop.exePath + '」就在该文件夹内，--dsh-plugin-root 参数也指向这里。）'
      : '';
    return '请把本地文件夹「' + target + '」作为 DeepSeek Harness 插件组合包安装并启用。' + shortcut + '它包含 package.json、ai-channel/cordis.patch.yml 和 token；这是 MY GEOGRAPHY 的专用 AI 通道，启用后会在 127.0.0.1:17890 提供服务，并通过 DeepSeek 账号模型出题和批改（成绩只在应用里显示）。请使用插件安装工具直接完成安装并启用，然后确认 http://127.0.0.1:17890/api/status 可访问；不要只在聊天里解释安装步骤。';
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) { /* try fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (_) { return false; }
  }

  /* ----------------------------- modals --------------------------------- */
  function createModalBase(kind, dismissible = true) {
    const old = document.getElementById('exam-modal');
    if (old) old.remove();
    hideToast();
    const modal = document.createElement('div');
    modal.id = 'exam-modal';
    modal.className = 'exam-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    const bg = document.createElement('div');
    bg.className = 'exam-modal-backdrop';
    modal.appendChild(bg);
    const panel = document.createElement('div');
    panel.className = 'sub-panel exam-modal-panel';
    modal.appendChild(panel);
    stage.appendChild(modal);
    state.modalType = kind;
    sub.inert = true;
    mainScreen.inert = true;
    if (dismissible) bg.addEventListener('click', closeModal);
    return { modal, panel, bg };
  }

  function closeModal() {
    if (worldGenSession) { try { worldGenSession.stop(); } catch (_) {} worldGenSession = null; }
    const m = document.getElementById('exam-modal');
    if (m) m.remove();
    if (state.modalType === 'ai-connect') pendingAIConnect = null;
    state.modalType = null;
    sub.inert = false;
    mainScreen.inert = false;
  }

  function openConfirm(cfg) {
    const { modal } = createModalBase('confirm');
    const panel = modal.querySelector('.exam-modal-panel');
    panel.style.left = '150px'; panel.style.top = '82px'; panel.style.width = '500px'; panel.style.height = '272px';
    addCentered(modal, cfg.titleText, 400, 104, { color: COL.white, shadow: COL.whiteShadow });
    addWrappedCentered(modal, cfg.bodyText, 400, 144, 440, 24, { color: COL.hint, shadow: COL.hintShadow });
    addButton(modal, {
      x: 175, y: 294, w: 190, h: 38, text: t('gui.cancel'), onClick: closeModal,
    });
    addButton(modal, {
      x: 435, y: 294, w: 190, h: 38, text: cfg.confirmText,
      onClick: () => { closeModal(); cfg.onConfirm(); },
    });
  }

  function openAIBusyModal(titleText, hintText) {
    const { modal } = createModalBase('ai-busy', false);
    const panel = modal.querySelector('.exam-modal-panel');
    panel.style.left = '150px'; panel.style.top = '132px'; panel.style.width = '500px'; panel.style.height = '200px';
    addCentered(modal, titleText, 400, 156, { color: COL.white, shadow: COL.whiteShadow });
    addWrappedCentered(modal, hintText, 400, 190, 440, 23, { color: COL.hint, shadow: COL.hintShadow });
    const spinner = document.createElement('div');
    spinner.className = 'ai-spinner';
    spinner.style.left = '392px';
    spinner.style.top = '260px';
    modal.appendChild(spinner);
    return modal;
  }

  // v2.11.0: Minecraft-style "world generation" loading screen for paper
  // generation. The API has no progress events, so the bar is time-eased and
  // jumps to 100% only after the real request resolves.
  function worldGenEstimateMs(plan) {
    const r = Math.max(0, Math.min(1, Number(plan && plan.curatedRatio) || 0));
    if (r >= 0.98) return 15000;
    if (r >= 0.45) return 30000;
    if (r >= 0.2) return 36000;
    return 85000;
  }

  function openWorldGenModal(plan) {
    if (worldGenSession) { try { worldGenSession.stop(); } catch (_) {} worldGenSession = null; }
    const { modal, panel } = createModalBase('worldgen', false);
    modal.classList.add('worldgen-modal');
    modal.setAttribute('aria-label', tx('worldgenAria'));
    if (panel) panel.remove();
    const layer = document.createElement('div');
    layer.className = 'worldgen-layer';
    modal.appendChild(layer);

    const titleEl = addCentered(layer, tx('worldgenTitle'), 400, 142, { color: '#ffffff', shadow: '#2f2f2f' });
    titleEl.style.transform = 'scale(1.45)';
    titleEl.style.transformOrigin = 'center top';
    addCentered(layer, tx('worldgenSubTitle'), 400, 181, { color: '#e2e2e2', shadow: '#2d2d2d' });
    const bar = document.createElement('div');
    bar.className = 'worldgen-bar';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-valuenow', '0');
    bar.setAttribute('aria-label', tx('worldgenAria'));
    layer.appendChild(bar);
    const fill = document.createElement('div');
    fill.className = 'worldgen-fill';
    bar.appendChild(fill);
    const stageEl = addCentered(layer, tx('worldgenStageBuilding', 0), 400, 243, { color: '#ffffff', shadow: '#2e2e2e' });
    const tips = ['worldgenTip1', 'worldgenTip2', 'worldgenTip3', 'worldgenTip4', 'worldgenTip5', 'worldgenTip6'];
    let tipIndex = Math.floor(Math.random() * tips.length);
    const tipEl = addCentered(layer, tx(tips[tipIndex]), 400, 397, { color: '#ffe36e', shadow: '#3a2f08' });

    let stopped = false;
    let lastPct = -1;
    const start = performance.now();
    const expected = worldGenEstimateMs(plan);
    function stageText(p) {
      if (p >= 99.5) return tx('worldgenStageDone');
      if (p >= 90) return tx('worldgenStageFinishing', Math.round(p));
      if (p >= 28) return tx('worldgenStagePreparing', Math.round(p));
      return tx('worldgenStageBuilding', Math.round(p));
    }
    function paint(p) {
      p = Math.max(0, Math.min(100, p));
      fill.style.width = p.toFixed(1) + '%';
      bar.setAttribute('aria-valuenow', String(Math.round(p)));
      const rounded = Math.round(p);
      if (rounded !== lastPct) {
        lastPct = rounded;
        repaintCentered(stageEl, stageText(p), 400, 243, { color: '#ffffff', shadow: '#2e2e2e' });
      }
    }
    let tipShown = tipIndex;
    function tick() {
      if (stopped) return;
      const elapsed = performance.now() - start;
      let p;
      if (elapsed < expected * 0.82) p = 5 + 80 * Math.pow(elapsed / (expected * 0.82), 0.85);
      else p = 85 + 10 * (1 - Math.exp(-(elapsed - expected * 0.82) / 18000));
      if (p > 96) p = 96;
      paint(p);
      const nextTip = Math.floor(elapsed / 6500);
      if (nextTip > tipShown) {
        tipShown = nextTip;
        tipIndex = (tipIndex + 1) % tips.length;
        repaintCentered(tipEl, tx(tips[tipIndex]), 400, 397, { color: '#ffe36e', shadow: '#3a2f08' });
      }
    }
    paint(0);
    const timer = setInterval(tick, 90);
    worldGenSession = {
      stop() { stopped = true; clearInterval(timer); },
      finish() {
        return new Promise(resolve => {
          if (stopped) { resolve(); return; }
          stopped = true;
          clearInterval(timer);
          paint(100);
          repaintCentered(stageEl, tx('worldgenStageDone'), 400, 243, { color: '#ffffff', shadow: '#2e2e2e' });
          setTimeout(resolve, 480);
        });
      },
    };
    return worldGenSession;
  }

  function openAIErrorModal(titleText, bodyText, onRetry) {
    const { modal } = createModalBase('ai-error');
    const panel = modal.querySelector('.exam-modal-panel');
    const hasRetry = typeof onRetry === 'function';
    const bodyLines = wrapTextLines(String(bodyText == null ? '' : bodyText), 440).length;
    if (bodyLines <= 4) {
      panel.style.left = '150px'; panel.style.top = '120px'; panel.style.width = '500px'; panel.style.height = '250px';
      addCentered(modal, titleText, 400, 144, { color: COL.white, shadow: COL.whiteShadow });
      addWrappedCentered(modal, bodyText, 400, 180, 440, 24, { color: COL.hint, shadow: COL.hintShadow });
      if (hasRetry) {
        addButton(modal, { x: 172, y: 298, w: 190, h: 38, text: tx('aiBackAction'), onClick: closeModal });
        const retry = addButton(modal, {
          x: 438, y: 298, w: 190, h: 38, text: tx('aiRetryAction'),
          onClick: () => { closeModal(); onRetry(); },
        });
        retry.dataset.action = 'ai-error-retry';
      } else {
        addButton(modal, { x: 305, y: 298, w: 190, h: 38, text: tx('aiBackAction'), onClick: closeModal });
      }
    } else {
      // Long diagnostics (provider errors, HTTP details) must scroll inside the
      // dialog instead of running behind the action buttons.
      panel.style.left = '110px'; panel.style.top = '78px'; panel.style.width = '580px'; panel.style.height = '342px';
      addCentered(modal, titleText, 400, 100, { color: COL.white, shadow: COL.whiteShadow });
      const scroller = addScroller(modal, 128, 134, 552, 196);
      const info = addWrappedText(scroller, bodyText, 0, 0, 540, 23, { color: COL.hint, shadow: COL.hintShadow });
      addScrollTail(scroller, info.height);
      if (hasRetry) {
        addButton(modal, { x: 172, y: 360, w: 190, h: 38, text: tx('aiBackAction'), onClick: closeModal });
        const retry = addButton(modal, {
          x: 438, y: 360, w: 190, h: 38, text: tx('aiRetryAction'),
          onClick: () => { closeModal(); onRetry(); },
        });
        retry.dataset.action = 'ai-error-retry';
      } else {
        addButton(modal, { x: 305, y: 360, w: 190, h: 38, text: tx('aiBackAction'), onClick: closeModal });
      }
    }
    return modal;
  }

  function openAINotConnectedModal(opts = {}) {
    pendingAIConnect = opts.pending || null;
    const { modal } = createModalBase('ai-connect');
    const panel = modal.querySelector('.exam-modal-panel');
    panel.style.left = '80px'; panel.style.top = '42px'; panel.style.width = '640px'; panel.style.height = '352px';
    addCentered(modal, tx('aiNotConnectedTitle'), 400, 62, { color: '#ffe36e', shadow: '#4a3b08' });
    let desc = tx('aiNotConnectedDesc');
    if (opts.reason) desc += '\n' + tx('notConnectedReason', opts.reason);
    const descInfo = addWrappedCentered(modal, desc, 400, 96, 520, 24, { color: COL.hint, shadow: COL.hintShadow });
    let y = 96 + descInfo.height + 6;

    const card = document.createElement('div');
    card.id = 'ai-connect-card';
    card.className = 'ai-connect-card';
    card.draggable = true;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', tx('aiDragCardTitle') + ' — ' + tx('aiDragCardHint'));
    card.title = tx('aiDragCardHint');
    card.style.left = '190px';
    card.style.top = y + 'px';
    card.style.width = '420px';
    card.style.height = '72px';
    const l1 = makeLabel(tx('aiDragCardTitle'), { color: COL.white, shadow: COL.whiteShadow });
    l1.classList.add('mc-label');
    l1.style.left = ((420 - l1._advSource * UNIT) / 2).toFixed(2) + 'px';
    l1.style.top = '13px';
    card.appendChild(l1);
    const l2 = makeLabel(tx('aiDragCardHint'), { color: '#d5e8ff', shadow: '#22334a' });
    l2.classList.add('mc-label');
    l2.style.left = ((420 - l2._advSource * UNIT) / 2).toFixed(2) + 'px';
    l2.style.top = '43px';
    card.appendChild(l2);
    const payload = buildAIConnectPayload();
    card.addEventListener('dragstart', e => {
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData('text/plain', payload);
      card.classList.add('dragging');
    });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
    const copyPrompt = async () => {
      const ok = await copyToClipboard(payload);
      showToast(ok ? tx('aiCopiedToast') : tx('aiCopyFailed'));
    };
    card.addEventListener('click', copyPrompt);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copyPrompt(); }
    });
    modal.appendChild(card);
    y += 72 + 10;

    const dir = getLocalAppDir();
    const hint = dir ? tx('aiInstallHint', dir) : tx('aiInstallHintFallback');
    const hintInfo = addWrappedCentered(modal, hint, 400, y, 560, 21, { color: '#bdbdbd', shadow: '#2c2c2c' });

    const copyBtn = addButton(modal, {
      x: 150, y: 342, w: 220, h: 38, text: tx('aiCopyInstruction'), onClick: copyPrompt,
    });
    copyBtn.dataset.action = 'ai-copy';
    const retryBtn = addButton(modal, {
      x: 430, y: 342, w: 220, h: 38, text: tx('aiRetry'), onClick: async () => {
        const st = await GeoAI.ensureConnected();
        if (st.connected) return; // onChange closes the modal and resumes the pending action
        const p = pendingAIConnect;
        openAINotConnectedModal({ pending: p, reason: st.reachable ? st.reason : null });
        showToast(tx('aiStatusDisconnected'));
      },
    });
    retryBtn.dataset.action = 'ai-retry';
    return modal;
  }

  function confirmDelete(ar) {
    openConfirm({
      titleText: tx('confirmDeleteTitle'),
      bodyText: tx('confirmDeleteBody', archiveName(ar)),
      confirmText: tx('deletePaper'),
      onConfirm: () => {
        const ids = archiveImageIds(ar);
        if (ids.length) imageStore.removeMany(ids);
        state.archives = state.archives.filter(a => a.id !== ar.id);
        if (state.activeExamId === ar.id) state.activeExamId = null;
        if (state.selectedArchiveId === ar.id) state.selectedArchiveId = state.archives.length ? state.archives[0].id : null;
        state.archiveScroll = Math.max(0, Math.min(state.archiveScroll, Math.max(0, state.archives.length - 4)));
        state.autoSubmitBlockedId = null;
        saveArchives();
        openScreen('singleplayer');
      },
    });
  }

  function confirmRedo(ar) {
    openConfirm({
      titleText: tx('confirmRedoTitle'),
      bodyText: tx('confirmRedoBody', archiveName(ar)),
      confirmText: tx('redoPaper'),
      onConfirm: () => redoArchive(ar),
    });
  }

  function confirmSubmit(ar) {
    const total = ar.questions.length;
    const answered = answeredCount(ar);
    let body = tx('confirmSubmitBody', answered, total - answered);
    if (ar.questions.some(q => !isObjectiveType(questionType(q)))) body += '\n' + tx('confirmSubmitSubjective');
    openConfirm({
      titleText: tx('confirmSubmitTitle'),
      bodyText: body,
      confirmText: tx('submitPaper'),
      onConfirm: () => submitArchiveFlow(ar, {}),
    });
  }

  /* ---------------------------- My Libraries ----------------------------- */
  function fitCanvasLabel(text, maxWidthPx) {
    const s = String(text == null ? '' : text);
    if (!s) return s;
    const width = t => { let w = 0; for (const ch of t) w += MCFont.measureSource(ch); return w * UNIT; };
    if (width(s) <= maxWidthPx) return s;
    const chars = Array.from(s);
    while (chars.length > 1 && width(chars.join('') + '…') > maxWidthPx) chars.pop();
    return chars.join('') + '…';
  }

  function markdownForDisplay(md) {
    const lines = String(md || '').replace(/\r\n/g, '\n').split('\n').map(line => {
      let l = line;
      if (/^\s*#{1,6}\s*/.test(l)) l = l.replace(/^\s*#{1,6}\s*/, '').trim();
      if (/^\s*>\s?/.test(l)) l = l.replace(/^\s*>\s?/, '');
      l = l.replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
      return l.replace(/\s+$/, '');
    });
    const out = [];
    for (const l of lines) {
      if (!l.trim() && out.length && !out[out.length - 1].trim()) continue;
      out.push(l);
    }
    return out.join('\n').trim();
  }

  function openGuidelinesModal(lib) {
    const { modal } = createModalBase('guidelines');
    addPanel(modal, 20, 12, 760, 426, 'builder-panel');
    addCentered(modal, tx('myLibrariesGuidelinesModalTitle', libraryShortName(lib)), 400, 24, { color: COL.white, shadow: COL.whiteShadow });
    addCentered(modal, tx('myLibrariesGuidelinesHint'), 400, 48, { color: COL.hint, shadow: COL.hintShadow });
    const scroller = addScroller(modal, 34, 72, 732, 310);
    let y = 2;
    const sections = [
      [tx('myLibrariesPrinciplesLabel'), lib.guidelines.principles, tx('myLibrariesNoGuideline')],
      [tx('myLibrariesTemplateLabel'), lib.guidelines.template, tx('myLibrariesNoGuideline')],
      [tx('myLibrariesScopeLabel'), lib.guidelines.scope, ''],
    ];
    for (const [heading, text, fallback] of sections) {
      if (!text && !fallback) continue;
      addLabel(scroller, heading, 2, y, { color: COL.yellow, shadow: COL.yellowShadow });
      y += 26;
      const clean = text ? markdownForDisplay(text) : '';
      const info = addWrappedText(scroller, clean || fallback, 2, y, 710, 21, { color: COL.hint, shadow: COL.hintShadow });
      y += info.height + 14;
    }
    addScrollTail(scroller, y);
    addButton(modal, { x: 300, y: 390, w: 200, h: 38, text: tx('backButton'), onClick: closeModal });
  }

  function renderLibraries() {
    title(sub, tx('myLibrariesTitle'));
    makeAIBadge(sub, 770, 16);
    const valid = LIBRARY_REGISTRY.list.filter(l => l.valid);
    const invalid = LIBRARY_REGISTRY.list.filter(l => !l.valid);
    addCentered(sub, tx('myLibrariesHint'), 400, 59, { color: COL.hint, shadow: COL.hintShadow });
    addPanel(sub, 38, 84, 352, 252, 'library-list-panel');
    addPanel(sub, 402, 84, 360, 252, 'library-detail-panel');

    if (!valid.length) {
      addCentered(sub, tx('myLibrariesNone'), 400, 170, { color: COL.white, shadow: COL.whiteShadow });
      addCentered(sub, tx('myLibrariesNoneHint'), 400, 200, { color: COL.hint, shadow: COL.hintShadow });
    } else {
      if (!valid.some(l => l.id === state.activeLibraryId)) {
        state.activeLibraryId = valid[0].id;
        HUMAN_KB = valid[0];
      }
      const maxVisible = 4;
      const total = valid.length;
      const maxScroll = Math.max(0, total - maxVisible);
      state.libraryScroll = Math.max(0, Math.min(state.libraryScroll, maxScroll));
      const start = state.libraryScroll;
      for (let k = 0; k < Math.min(maxVisible, total - start); k++) {
        const lib = valid[start + k];
        const active = lib.id === state.activeLibraryId;
        const rowY = 94 + k * 54;
        const b = addButton(sub, {
          x: 48, y: rowY, w: 332, h: 50, cls: 'archive-row library-row' + (active ? ' selected' : ''), ariaLabel: lib.title,
          onClick: () => {
            const changed = lib.id !== state.activeLibraryId;
            if (!setActiveLibrary(lib.id)) return;
            openScreen('libraries');
            if (changed) showToast(tx('myLibrariesSwitchToast', libraryShortName(lib)));
          },
        });
        b.dataset.libraryId = lib.id;
        b.title = lib.title;
        const tl = makeLabel(fitCanvasLabel(lib.shortTitle || lib.title, 290), { color: COL.white, shadow: COL.whiteShadow });
        tl.style.left = '14px'; tl.style.top = '5px'; b.appendChild(tl);
        const curatedN = libraryCuratedCount(lib);
        const metaText = tx('myLibrariesCount', lib.entries.length, lib.chapters.length)
          + (curatedN ? '  ·  ' + tx('myLibrariesCuratedCount', curatedN) : '')
          + (active ? '  ·  ' + tx('myLibrariesActiveTag') : (lib.isDefault ? '  ·  ' + tx('myLibrariesBuiltinTag') : ''));
        const ml = makeLabel(fitCanvasLabel(metaText, 290), { color: active ? '#ffe36e' : COL.hint, shadow: active ? '#4a3b08' : COL.hintShadow });
        ml.style.left = '14px'; ml.style.top = '27px'; b.appendChild(ml);
      }
      if (total > maxVisible) {
        const up = addButton(sub, {
          x: 58, y: 306, w: 26, h: 22, text: '▲',
          onClick: () => { state.libraryScroll = Math.max(0, state.libraryScroll - 1); openScreen('libraries'); },
        });
        const down = addButton(sub, {
          x: 90, y: 306, w: 26, h: 22, text: '▼',
          onClick: () => { state.libraryScroll = Math.min(maxScroll, state.libraryScroll + 1); openScreen('libraries'); },
        });
        const paintArrow = (b, ch, disabled, aria) => {
          b.disabled = disabled;
          attachButtonLabel(b, ch, disabled ? { color: COL.disabled, shadow: COL.disabledShadow } : {});
          b.setAttribute('aria-label', aria);
        };
        paintArrow(up, '▲', state.libraryScroll <= 0, tx('myLibrariesScrollUp'));
        paintArrow(down, '▼', state.libraryScroll >= maxScroll, tx('myLibrariesScrollDown'));
        addLabel(sub, tx('myLibrariesPage', start + 1, Math.min(start + maxVisible, total), total), 150, 309, { color: COL.hint, shadow: COL.hintShadow });
      }

      const current = valid.find(l => l.id === state.activeLibraryId) || valid[0];
      addLabel(sub, tx('myLibrariesCurrentTitle'), 416, 94, { color: COL.yellow, shadow: COL.yellowShadow });
      addLabel(sub, fitCanvasLabel(current.title, 330), 416, 118, { color: COL.white, shadow: COL.whiteShadow });
      let y = 141;
      if (current.description) {
        const desc = current.description.length > 150 ? current.description.slice(0, 149) + '…' : current.description;
        const info = addWrappedText(sub, desc, 416, y, 330, 19, { color: COL.hint, shadow: COL.hintShadow });
        y += info.height + 3;
      }
      const currentCurated = libraryCuratedCount(current);
      const countLine = tx('myLibrariesCount', current.entries.length, current.chapters.length)
        + (currentCurated ? ' · ' + tx('myLibrariesCuratedCount', currentCurated) : '');
      addLabel(sub, fitCanvasLabel(countLine, 330), 416, y, { color: COL.hint, shadow: COL.hintShadow }); y += 20;
      addLabel(sub, fitCanvasLabel(tx('myLibrariesPriorities', current.meta.priorities.must || 0, current.meta.priorities.reading || 0, current.meta.priorities.reference || 0), 330), 416, y, { color: COL.hint, shadow: COL.hintShadow }); y += 20;
      const gp = current.guidelines.principlesFile;
      const gt = current.guidelines.templateFile;
      addLabel(sub, fitCanvasLabel(tx('myLibrariesGuidelineStatus', gp || tx('myLibrariesMissing')), 332), 416, y,
        { color: gp ? '#9df5a0' : '#ffb4a7', shadow: gp ? '#173c19' : '#4a1714' }); y += 20;
      addLabel(sub, fitCanvasLabel(tx('myLibrariesTemplateStatus', gt || tx('myLibrariesMissing')), 332), 416, y,
        { color: gt ? '#9df5a0' : '#ffb4a7', shadow: gt ? '#173c19' : '#4a1714' }); y += 20;
      addLabel(sub, fitCanvasLabel(tx('myLibrariesVersionLine', current.version, current.folder), 332), 416, y, { color: COL.hint, shadow: COL.hintShadow });
      const gb = addButton(sub, {
        x: 416, y: 300, w: 332, h: 30, text: tx('myLibrariesViewGuidelines'),
        onClick: () => openGuidelinesModal(current),
      });
      gb.dataset.action = 'library-guidelines';
    }

    // Status, folder path, invalid-package warning, and footer actions.
    let sourceText;
    if (LIBRARY_REGISTRY.source === 'server') sourceText = tx('myLibrariesSourceServer', valid.length);
    else if (LIBRARY_REGISTRY.source === 'cache') sourceText = tx('myLibrariesSourceCache', valid.length);
    else sourceText = tx('myLibrariesSourceBundled', valid.length);
    addCentered(sub, sourceText, 400, 342, { color: LIBRARY_REGISTRY.source === 'server' ? '#9df5a0' : COL.hint, shadow: LIBRARY_REGISTRY.source === 'server' ? '#173c19' : COL.hintShadow });
    addCentered(sub, tx('myLibrariesPathHint'), 400, 362, { color: COL.hint, shadow: COL.hintShadow });
    if (invalid.length) {
      const first = invalid[0];
      const msg = tx('myLibrariesInvalidShort', invalid.length, first.folder + ': ' + ((first.errors && first.errors[0]) || '—'));
      addCentered(sub, fitCanvasLabel(msg, 720), 400, 381, { color: '#ff9a9a', shadow: '#4a1515' }).title = invalid.map(l => l.folder + ': ' + (l.errors || []).join('; ')).join('\n');
    }
    const refreshBtn = addButton(sub, {
      x: 40, y: 398, w: 230, h: 34, text: state.librarySyncing ? tx('myLibrariesRefreshing') : tx('myLibrariesRefresh'), disabled: state.librarySyncing,
      onClick: async () => {
        if (state.librarySyncing) return;
        const pending = syncLibrariesFromServer({ announce: true });
        openScreen('libraries');
        await pending;
      },
    });
    refreshBtn.dataset.action = 'library-refresh';
    addButton(sub, { x: 530, y: 398, w: 230, h: 34, text: tx('backButton'), onClick: () => openScreen('main') }).dataset.action = 'library-back';
  }


  /* ------------------------- archive list screen ------------------------ */
  function requestOpenBuilder() {
    if (aiOperationBusy) return;
    if (!HUMAN_KB || !HUMAN_KB.valid) {
      showToast(tx('myLibrariesNone'));
      openScreen('libraries');
      return;
    }
    GeoAI.ensureConnected().then(st => {
      if (st.connected) openBuilderModal();
      else openAINotConnectedModal({ pending: { kind: 'builder' }, reason: st.reachable ? st.reason : null });
    }).catch(() => {
      openAINotConnectedModal({ pending: { kind: 'builder' } });
    });
  }

  function renderSingleplayer() {
    title(sub, tx('archiveTitle'));
    makeAIBadge(sub, 770, 16);
    addPanel(sub, 160, 62, 480, 202);
    if (!state.archives.length) {
      state.selectedArchiveId = null;
      addCentered(sub, tx('noArchives'), 400, 130, { color: COL.white, shadow: COL.whiteShadow });
      addCentered(sub, tx('noArchivesHint'), 400, 162, { color: COL.hint, shadow: COL.hintShadow });
    } else {
      if (!getSelectedArchive()) state.selectedArchiveId = state.archives[0].id;
      const maxVisible = 4;
      const total = state.archives.length;
      const maxScroll = Math.max(0, total - maxVisible);
      state.archiveScroll = Math.max(0, Math.min(state.archiveScroll, maxScroll));
      const start = state.archiveScroll;
      for (let k = 0; k < Math.min(maxVisible, total - start); k++) {
        const ar = state.archives[start + k];
        const row = addButton(sub, {
          x: 172, y: 70 + k * 40, w: 456, h: 36,
          text: archiveRowText(ar),
          cls: 'archive-row' + (ar.id === state.selectedArchiveId ? ' selected' : ''),
          onClick: () => {
            state.selectedArchiveId = ar.id;
            openScreen('singleplayer');
          },
        });
        row.dataset.archiveId = ar.id;
        row.title = ar.library_title ? (archiveName(ar) + ' · ' + tx('archiveLibraryLabel', ar.library_title)) : archiveName(ar);
      }
      if (total > maxVisible) {
        const up = addButton(sub, {
          x: 174, y: 233, w: 30, h: 26, text: '▲',
          onClick: () => { state.archiveScroll = Math.max(0, state.archiveScroll - 1); openScreen('singleplayer'); },
        });
        const down = addButton(sub, {
          x: 210, y: 233, w: 30, h: 26, text: '▼',
          onClick: () => { state.archiveScroll = Math.min(maxScroll, state.archiveScroll + 1); openScreen('singleplayer'); },
        });
        const paintArrow = (b, ch, disabled, aria) => {
          b.disabled = disabled;
          attachButtonLabel(b, ch, disabled ? { color: COL.disabled, shadow: COL.disabledShadow } : {});
          b.setAttribute('aria-label', aria);
        };
        paintArrow(up, '▲', state.archiveScroll <= 0, tx('archiveScrollUp'));
        paintArrow(down, '▼', state.archiveScroll >= maxScroll, tx('archiveScrollDown'));
        addCentered(sub, (start + 1) + '–' + Math.min(start + maxVisible, total) + ' / ' + total, 400, 239, { color: COL.hint, shadow: COL.hintShadow });
      }
    }

    const sel = getSelectedArchive();

    addButton(sub, {
      x: 150, y: 288, w: 230, h: 38, text: tx('enterSelected'), disabled: !sel,
      onClick: () => { const a = getSelectedArchive(); if (a) enterArchive(a.id); },
    });
    addButton(sub, {
      x: 420, y: 288, w: 230, h: 38, text: tx('createNewPaper'),
      onClick: requestOpenBuilder,
    });
    addButton(sub, {
      x: 171, y: 332, w: 110, h: 38, text: tx('redoPaper'), disabled: !sel,
      onClick: () => { const a = getSelectedArchive(); if (a) confirmRedo(a); },
    });
    addButton(sub, {
      x: 287, y: 332, w: 110, h: 38, text: tx('submitPaper'), disabled: !sel || sel.status === 'submitted',
      onClick: () => { const a = getSelectedArchive(); if (a) confirmSubmit(a); },
    });
    addButton(sub, {
      x: 403, y: 332, w: 110, h: 38, text: tx('deletePaper'), disabled: !sel,
      onClick: () => { const a = getSelectedArchive(); if (a) confirmDelete(a); },
    });
    addButton(sub, {
      x: 519, y: 332, w: 110, h: 38, text: tx('backButton'),
      onClick: () => openScreen('main'),
    });
  }

  /* ---------------------- "生成新的套题" builder ------------------------ */
  async function runAIGeneration(plan) {
    if (aiOperationBusy) return;
    aiOperationBusy = true;
    const worldGen = openWorldGenModal(plan);
    try {
      const res = await GeoAI.generatePaper(plan);
      if (!res || !res.paper || !Array.isArray(res.paper.questions) || !res.paper.questions.length) {
        throw Object.assign(new Error('AI 返回的试卷为空'), { code: 'AI_BAD_OUTPUT' });
      }
      const ar = createArchiveFromAIPaper(res.paper, plan, res.meta || {});
      await worldGen.finish();
      aiOperationBusy = false;
      closeModal();
      openScreen('singleplayer');
      showToast(tx('builderCreated', archiveName(ar)));
    } catch (err) {
      aiOperationBusy = false;
      closeModal();
      if (err.code === 'AI_NOT_CONNECTED' || err.code === 'AI_NOT_AVAILABLE' || err.code === 'UNAUTHORIZED') {
        openAINotConnectedModal({
          pending: { kind: 'builder' },
          reason: err.code === 'AI_NOT_CONNECTED' ? null : err.message,
        });
      } else {
        openAIErrorModal(tx('aiErrorTitle'), (err.message || 'AI 请求失败') + '\n' + tx('aiErrorHint'),
          () => runAIGeneration(plan));
      }
    }
  }

  function addNumberInput(parent, cfg) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.className = 'exam-num-input';
    inp.min = String(cfg.min != null ? cfg.min : 0);
    inp.max = String(cfg.max != null ? cfg.max : 100);
    inp.step = String(cfg.step != null ? cfg.step : 0.1);
    inp.value = cfg.value;
    inp.setAttribute('aria-label', cfg.aria || '');
    inp.setAttribute('inputmode', 'decimal');
    inp.style.left = cfg.x + 'px';
    inp.style.top = cfg.y + 'px';
    inp.style.width = cfg.w + 'px';
    inp.style.height = cfg.h + 'px';
    inp.addEventListener('input', () => {
      const raw = inp.value.trim();
      const parsed = raw === '' ? 0 : Number(raw);
      if (cfg.onInput) cfg.onInput(Number.isFinite(parsed) ? parsed : 0);
    });
    if (cfg.onBlur) inp.addEventListener('blur', () => cfg.onBlur(inp));
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    parent.appendChild(inp);
    return inp;
  }
  function addAutoScoreCell(parent, cfg) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'exam-num-input';
    inp.readOnly = true;
    inp.tabIndex = -1;
    inp.style.left = cfg.x + 'px';
    inp.style.top = cfg.y + 'px';
    inp.style.width = cfg.w + 'px';
    inp.style.height = cfg.h + 'px';
    inp.style.cursor = 'default';
    inp.value = cfg.value || '';
    inp.setAttribute('aria-label', cfg.aria || '');
    parent.appendChild(inp);
    return inp;
  }

  function chapterWeightsHelpText(chapters) {
    const groups = new Map();
    for (const c of chapters || []) {
      const w = fmtScore(c.defaultWeight != null ? c.defaultWeight : 1);
      if (!groups.has(w)) groups.set(w, []);
      groups.get(w).push(c.chapter);
    }
    const en = state.locale === 'en_us';
    const parts = Array.from(groups.entries()).map(([w, chs]) =>
      en ? `Ch ${chs.join(', ')} ×${w}` : `第${chs.join(', ')}章×${w}`);
    return (en ? 'Defaults: ' : '默认：') + parts.join(en ? '; ' : '；') + (en ? '; 0 excludes a chapter.' : '；0 表示不出该章。');
  }

  function openWeightsModal(draft) {
    const { modal } = createModalBase('weights');
    const lib = HUMAN_KB;
    const isPostgrad = draft.examMode === 'postgrad';
    addPanel(modal, 40, 20, 720, 410, 'builder-panel');
    addCentered(modal, tx('builderWeightsTitle'), 400, 34, { color: COL.white, shadow: COL.whiteShadow });
    addCentered(modal, libraryShortName(lib) + ' · ' + tx('builderWeightsHint'), 400, 60, { color: COL.hint, shadow: COL.hintShadow });
    const chapterInputs = [];
    let prioHeadingY = 330, prioLabelY = 356, prioInputY = 350;
    if (isPostgrad) {
      addCentered(modal, tx('builderPostgradNoChaptersTitle'), 400, 128, { color: COL.yellow, shadow: COL.yellowShadow });
      addWrappedCentered(modal, tx('builderPostgradNoChaptersBody'), 400, 166, 620, 24, { color: COL.hint, shadow: COL.hintShadow });
      prioHeadingY = 244; prioLabelY = 278; prioInputY = 272;
    } else {
      addLabel(modal, tx('builderChapterWeightsHeading'), 58, 84, { color: COL.yellow, shadow: COL.yellowShadow });
      addLabel(modal, chapterWeightsHelpText(lib.meta.chapters || []), 58, 105, { color: COL.hint, shadow: COL.hintShadow });

      // Chapter list (2 columns); scrolls if a dropped-in bank has more than 12 chapters.
      const chapters = (lib.meta && lib.meta.chapters) || [];
      const chTitle = n => {
        const c = chapters.find(x => Number(x.chapter) === n);
        return c ? String(c.title || '').replace(/（[^）]*）/g, '').trim() : '';
      };
      const scroller = document.createElement('div');
      scroller.className = 'exam-scroll';
      scroller.tabIndex = -1;
      scroller.style.left = '40px'; scroller.style.top = '126px';
      scroller.style.width = '720px'; scroller.style.height = '200px';
      modal.appendChild(scroller);
      const nCh = chapters.length;
      const rows = Math.max(1, Math.ceil(nCh / 2));
      const step = 32;
      for (let idx = 0; idx < nCh; idx++) {
        const c = chapters[idx];
        const n = Number(c.chapter);
        const col = idx < rows ? 0 : 1;
        const row = idx < rows ? idx : idx - rows;
        const lx = col === 0 ? 18 : 354;
        const ix = col === 0 ? 260 : 628;
        const yy = 8 + row * step;
        const title = chTitle(n);
        addLabel(scroller, state.locale === 'en_us' ? ('Chapter ' + n) : tx('chapterTag', String(n), title), lx, yy + 5, { color: COL.white, shadow: COL.whiteShadow });
        const inp = addNumberInput(scroller, {
          x: ix, y: yy, w: 52, h: 28, min: 0, max: 10, step: 1,
          value: fmtScore(draft.chapterWeights[idx] != null ? draft.chapterWeights[idx] : 1),
          aria: tx('builderChapterWeightAria', n),
          onInput: v => { draft.chapterWeights[idx] = Math.max(0, Math.min(10, Math.round(v))); },
          onBlur: el => { el.value = fmtScore(draft.chapterWeights[idx]); },
        });
        chapterInputs.push(inp);
      }
      if (rows > 6) addScrollTail(scroller, 8 + rows * step - 40);
      addLabel(modal, tx('builderPriorityWeightsHeading'), 58, 330, { color: COL.yellow, shadow: COL.yellowShadow });
    }
    if (isPostgrad) addLabel(modal, tx('builderPriorityWeightsHeading'), 58, prioHeadingY, { color: COL.yellow, shadow: COL.yellowShadow });
    const prioInputs = {};
    const prioMeta = [
      ['must', 74, 180], ['reading', 282, 404], ['reference', 500, 650],
    ];
    const enPrio = state.locale === 'en_us';
    for (const [key, lx, ix] of prioMeta) {
      addLabel(modal, enPrio ? key : (key + ' ' + kbPriorityLabel(key)), lx, prioLabelY, { color: COL.white, shadow: COL.whiteShadow });
      prioInputs[key] = addNumberInput(modal, {
        x: ix, y: prioInputY, w: 56, h: 28, min: 0, max: 10, step: 1,
        value: fmtScore(draft.priorityWeights[key]),
        aria: tx('builderPriorityWeightAria', key),
        onInput: v => { draft.priorityWeights[key] = Math.max(0, Math.min(10, Math.round(v))); },
        onBlur: el => { el.value = fmtScore(draft.priorityWeights[key]); },
      });
    }

    addButton(modal, {
      x: 100, y: 386, w: 210, h: 38, text: tx('builderResetWeights'),
      onClick: () => {
        const d = defaultBuilderPlan(draft.examMode);
        if (!isPostgrad) {
          draft.chapterWeights = d.chapterWeights.slice();
          chapterInputs.forEach((inp, i) => { inp.value = fmtScore(draft.chapterWeights[i]); });
        }
        draft.priorityWeights = { ...d.priorityWeights };
        for (const key of Object.keys(prioInputs)) prioInputs[key].value = fmtScore(draft.priorityWeights[key]);
      },
    });
    addButton(modal, {
      x: 440, y: 386, w: 230, h: 38, text: tx('builderBackToTypes'),
      onClick: () => {
        const anyCh = isPostgrad ? true : draft.chapterWeights.some(v => Number(v) > 0);
        const anyPr = ['must', 'reading', 'reference'].some(k => Number(draft.priorityWeights[k]) > 0);
        if (!anyCh || !anyPr) { showToast(tx('builderWeightsInvalid')); return; }
        openBuilderModal(draft);
      },
    }).dataset.action = 'weights-back';
  }

  function openBuilderModal(initialDraft = null) {
    const lib = HUMAN_KB;
    const draft = coerceBuilderPlan(initialDraft || state.lastPlan || null);
    const { modal } = createModalBase('builder');
    addPanel(modal, 20, 12, 760, 426, 'builder-panel');
    addCentered(modal, tx('builderTitle'), 400, 24, { color: COL.white, shadow: COL.whiteShadow });
    makeAIBadge(modal, 760, 24);
    const modeChoices = examModeList(lib);
    const modeButtons = {};
    if (modeChoices.length > 1) {
      addLabel(modal, tx('builderExamModeLabel'), 28, 21, { color: COL.hint, shadow: COL.hintShadow });
      let mx = 100;
      for (const m of modeChoices) {
        const mw = m.id === 'postgrad' ? 80 : 104;
        const ml = state.locale === 'en_us'
          ? (m.id === 'final' ? tx('builderModeFinal') : (m.id === 'postgrad' ? tx('builderModePostgrad') : m.label))
          : (m.label || m.id);
        const mb = addButton(modal, {
          x: mx, y: 15, w: mw, h: 27, text: ml,
          onClick: () => {
            if (draft.examMode === m.id) return;
            const d = defaultBuilderPlan(m.id);
            draft.examMode = m.id;
            draft.typeCounts = { ...d.typeCounts };
            draft.perScore = { ...d.perScore };
            draft.timeLimit = d.timeLimit;
            draft.chapterWeights = d.chapterWeights.slice();
            draft.priorityWeights = { ...d.priorityWeights };
            draft.curatedRatio = d.curatedRatio;
            slider.setValue(draft.timeLimit);
            mixSlider.setValue(Math.round(draft.curatedRatio * 100));
            paintModeButtons();
            refresh();
          },
        });
        mb.dataset.action = 'builder-mode-' + m.id;
        mb.dataset.modeLabel = ml;
        if (m.description) mb.title = m.description;
        modeButtons[m.id] = mb;
        mx += mw + 6;
      }
    }
    addLabel(modal, tx('kbSummaryDynamic', libraryShortName(lib), lib.entries.length), 36, 48, { color: '#9df5a0', shadow: '#173c19' });
    addRightLabel(modal, tx('builderSpecBadge'), 764, 48, { color: '#ffe36e', shadow: '#4a3b08' });
    addLabel(modal, tx('builderColType'), 40, 72, { color: '#bdbdbd', shadow: '#303030' });
    addCentered(modal, tx('builderColCount'), 329, 72, { color: '#bdbdbd', shadow: '#303030' });
    addCentered(modal, tx('builderColScore'), 451, 72, { color: '#bdbdbd', shadow: '#303030' });
    addRightLabel(modal, tx('builderColSubtotal'), 752, 72, { color: '#bdbdbd', shadow: '#303030' });

    const rowTops = [88, 118, 148, 178, 208, 238];
    const rows = HGK_TYPE_ORDER.map((key, i) => ({
      key,
      group: key === 'choice' || key === 'judgment' || key === 'fill' ? 'A' : (key === 'term' || key === 'concept' ? 'B' : 'C'),
      name: typeLabelForMode(key, draft.examMode),
      top: rowTops[i],
    }));
    const minusBtns = [], plusBtns = [], countLabels = [], scoreInputs = [], subLabels = [], rowLabels = [];
    rows.forEach(row => {
      rowLabels.push(addLabel(modal, row.group + ' · ' + row.name, 40, row.top + 6, { color: COL.white, shadow: COL.whiteShadow }));
      minusBtns.push(addButton(modal, {
        x: 288, y: row.top, w: 28, h: 28, text: '-',
        onClick: () => { if (draft.typeCounts[row.key] > 0) { draft.typeCounts[row.key]--; refresh(); } },
      }));
      countLabels.push(addCentered(modal, String(draft.typeCounts[row.key]), 329, row.top + 6, { color: COL.white, shadow: COL.whiteShadow }));
      plusBtns.push(addButton(modal, {
        x: 352, y: row.top, w: 28, h: 28, text: '+',
        onClick: () => { if (draft.typeCounts[row.key] < MAX_COUNTS[row.key]) { draft.typeCounts[row.key]++; refresh(); } },
      }));
      scoreInputs.push(addAutoScoreCell(modal, {
        x: 414, y: row.top, w: 74, h: 28,
        value: fmtScore(draft.perScore[row.key]),
        aria: tx('builderScoreAria', row.name),
      }));
      subLabels.push(addRightLabel(modal, '', 752, row.top + 6, { color: COL.hint, shadow: COL.hintShadow }));
    });

    const summaryLabel = addCentered(modal, '', 400, 272, { color: COL.white, shadow: COL.whiteShadow });
    const weightLabel = addCentered(modal, '', 400, 292, { color: COL.hint, shadow: COL.hintShadow });
    const hasCuratedBase = libraryCuratedCount(lib) > 0;
    const mixSlider = addSlider(modal, {
      x: 40, y: 310, w: 348, h: 38, min: 0, max: 100, step: 5,
      get: () => draft.examMode === 'postgrad' || !hasCuratedBase ? 0 : Math.round((Number(draft.curatedRatio) || 0) * 100),
      set: v => { if (draft.examMode === 'postgrad' || !hasCuratedBase) return; draft.curatedRatio = Math.round(v) / 100; },
      label: v => draft.examMode === 'postgrad' ? tx('builderCuratedMixPostgrad')
        : (hasCuratedBase ? tx('builderCuratedMixLabel', v, 100 - v) : tx('builderCuratedMixNone')),
    });
    const slider = addSlider(modal, {
      x: 412, y: 310, w: 348, h: 38, min: 5, max: 240, step: 5,
      get: () => draft.timeLimit,
      set: v => { draft.timeLimit = v; },
      label: v => tx('builderTime', v),
    });
    const hintLabel = addCentered(modal, tx('builderKBHint'), 400, 350, { color: COL.hint, shadow: COL.hintShadow });

    const resetBtn = addButton(modal, {
      x: 24, y: 374, w: 150, h: 38, text: tx('builderResetTemplate'),
      onClick: () => {
        const d = defaultBuilderPlan(draft.examMode);
        draft.typeCounts = { ...d.typeCounts };
        draft.perScore = { ...d.perScore };
        draft.chapterWeights = d.chapterWeights.slice();
        draft.priorityWeights = { ...d.priorityWeights };
        draft.timeLimit = d.timeLimit;
        draft.curatedRatio = d.curatedRatio;
        slider.setValue(draft.timeLimit);
        mixSlider.setValue(Math.round(draft.curatedRatio * 100));
        paintModeButtons();
        refresh();
      },
    });
    const weightsBtn = addButton(modal, {
      x: 180, y: 374, w: 150, h: 38, text: tx('builderWeightsButton'),
      onClick: () => openWeightsModal(draft),
    });
    weightsBtn.dataset.action = 'builder-weights';
    resetBtn.dataset.action = 'builder-reset';
    addButton(modal, {
      x: 336, y: 374, w: 130, h: 38, text: t('gui.cancel'), onClick: closeModal,
    }).dataset.action = 'builder-cancel';
    const confirmBtn = addButton(modal, {
      x: 472, y: 374, w: 292, h: 38, text: tx('builderConfirm'),
      onClick: () => {
        if (confirmBtn.disabled || aiOperationBusy) return;
        const auto = computeAutoScorePlan(draft.typeCounts, draft.examMode);
        const totalCount = HGK_TYPE_ORDER.reduce((s, t) => s + draft.typeCounts[t], 0);
        if (auto.totalTenths !== 1000 || totalCount < 1 || totalCount > MAX_TOTAL_QUESTIONS) return;
        const perScore = {};
        for (const t of HGK_TYPE_ORDER) {
          const n = draft.typeCounts[t] || 0;
          perScore[t] = n > 0
            ? Math.round(auto.typeTenths[t] / n) / 10
            : (Number(draft.perScore[t]) || DEFAULT_PER_SCORE[t]);
        }
        const plan = {
          examMode: draft.examMode,
          libraryId: lib.id || null,
          template: (lib.meta && lib.meta.template && lib.meta.template.name) || (lib.id || ''),
          totalScore: 100,
          typeCounts: { ...draft.typeCounts },
          perScore,
          slotScores: auto.flatTenths.map(v => v / 10),
          timeLimit: draft.timeLimit,
          chapterWeights: draft.chapterWeights.slice(),
          priorityWeights: { ...draft.priorityWeights },
          curatedRatio: draft.curatedRatio,
        };
        state.lastPlan = plan;
        closeModal();
        runAIGeneration(plan);
      },
    });
    confirmBtn.dataset.action = 'builder-confirm';

    function paintModeButtons() {
      for (const [id, btn] of Object.entries(modeButtons)) {
        const active = draft.examMode === id;
        btn.classList.toggle('mode-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        attachButtonLabel(btn, btn.dataset.modeLabel || id,
          active ? { color: '#ffe36e', shadow: '#4a3b08' } : {});
      }
    }

    function refresh() {
      const isPostgrad = draft.examMode === 'postgrad';
      const auto = computeAutoScorePlan(draft.typeCounts, draft.examMode);
      let totalTenths = 0, totalCount = 0;
      const groupTenths = { A: 0, B: 0, C: 0 };
      rows.forEach((row, i) => {
        const count = draft.typeCounts[row.key];
        row.name = typeLabelForMode(row.key, draft.examMode);
        paintCanvas(rowLabels[i], row.group + ' · ' + row.name, { color: COL.white, shadow: COL.whiteShadow });
        const tenths = auto.typeTenths[row.key] || 0;
        totalTenths += tenths; totalCount += count;
        for (const g of Object.keys(HGK_GROUPS)) if (HGK_GROUPS[g].includes(row.key)) groupTenths[g] += tenths;
        const scores = auto.byType[row.key] || [];
        let scoreText = '—';
        if (count > 0 && scores.length) {
          const mn = Math.min(...scores), mx = Math.max(...scores);
          scoreText = mn === mx ? fmtScore(mn / 10) : (fmtScore(mn / 10) + '–' + fmtScore(mx / 10));
        }
        scoreInputs[i].value = scoreText;
        scoreInputs[i].setAttribute('aria-label', tx('builderScoreAria', row.name) + ' ' + scoreText);
        repaintCentered(countLabels[i], String(count), 329, row.top + 6, { color: COL.white, shadow: COL.whiteShadow });
        repaintRightLabel(subLabels[i], '= ' + fmtScore(tenths / 10) + (state.locale === 'en_us' ? ' pts' : ' 分'), 752, row.top + 6,
          { color: '#d7d7d7', shadow: '#2f2f2f' });
        const setStep = (btn, ch, disabled, aria) => {
          btn.disabled = disabled;
          attachButtonLabel(btn, ch, disabled ? { color: COL.disabled, shadow: COL.disabledShadow } : {});
          btn.setAttribute('aria-label', aria);
        };
        setStep(minusBtns[i], '-', count <= 0, tx('builderDec', row.name));
        setStep(plusBtns[i], '+', count >= MAX_COUNTS[row.key], tx('builderInc', row.name));
      });
      const total = totalTenths / 10;
      const scoreValid = totalTenths === 1000;
      const countValid = totalCount >= 1 && totalCount <= MAX_TOTAL_QUESTIONS;
      const summary = tx('builderGroupSummary', fmtScore(groupTenths.A / 10), fmtScore(groupTenths.B / 10), fmtScore(groupTenths.C / 10), fmtScore(total));
      repaintCentered(summaryLabel, summary, 400, 272,
        scoreValid && countValid ? { color: '#9df5a0', shadow: '#173c19' } : { color: '#ff9a9a', shadow: '#4a1515' });
      const libChapters = (HUMAN_KB.meta && HUMAN_KB.meta.chapters) || [];
      const keyChapters = (HUMAN_KB.meta && Array.isArray(HUMAN_KB.meta.keyChapters) && HUMAN_KB.meta.keyChapters.length)
        ? HUMAN_KB.meta.keyChapters.map(Number) : libChapters.filter(c => c.key).map(c => Number(c.chapter));
      const range = arr => { if (!arr.length) return '—'; const mn = Math.min(...arr), mx = Math.max(...arr); return mn === mx ? fmtScore(mn) : (fmtScore(mn) + '–' + fmtScore(mx)); };
      let ws;
      if (isPostgrad) {
        ws = tx('builderPostgradWeightSummary', fmtScore(draft.priorityWeights.must), fmtScore(draft.priorityWeights.reading), fmtScore(draft.priorityWeights.reference));
      } else {
        const kw = keyChapters.map(n => draft.chapterWeights[libChapters.findIndex(c => Number(c.chapter) === n)]).filter(v => v != null);
        const ow = libChapters.filter(c => !keyChapters.includes(Number(c.chapter))).map(c => draft.chapterWeights[libChapters.findIndex(x => Number(x.chapter) === Number(c.chapter))]).filter(v => v != null);
        ws = tx('builderWeightSummary', range(kw), range(ow), fmtScore(draft.priorityWeights.must), fmtScore(draft.priorityWeights.reading), fmtScore(draft.priorityWeights.reference));
      }
      repaintCentered(weightLabel, ws, 400, 292, { color: COL.hint, shadow: COL.hintShadow });
      // Repaint the mix slider so its label reflects the current type counts
      // while the draft value itself stays unchanged.
      if (isPostgrad) draft.curatedRatio = 0;
      mixSlider.setValue(isPostgrad ? 0 : Math.round((Number(draft.curatedRatio) || 0) * 100));
      const mixLocked = isPostgrad || !hasCuratedBase;
      mixSlider.el.classList.toggle('is-disabled', mixLocked);
      mixSlider.el.tabIndex = mixLocked ? -1 : 0;
      mixSlider.el.style.opacity = mixLocked ? '0.62' : '';
      mixSlider.el.setAttribute('aria-disabled', mixLocked ? 'true' : 'false');
      confirmBtn.disabled = !scoreValid || !countValid || aiOperationBusy;
      attachButtonLabel(confirmBtn, tx('builderConfirm'), confirmBtn.disabled ? { color: COL.disabled, shadow: COL.disabledShadow } : {});
      confirmBtn.setAttribute('aria-label', tx('builderConfirm'));
      const nonEssayCount = HGK_TYPE_ORDER.filter(t => t !== 'essay').reduce((s, t) => s + (draft.typeCounts[t] || 0), 0);
      const hasCuratedPool = hasCuratedBase && !isPostgrad;
      const bankCount = hasCuratedPool ? Math.round(nonEssayCount * (Number(draft.curatedRatio) || 0)) : 0;
      const mixHint = hasCuratedPool
        ? tx('builderMixHint', bankCount, totalCount - bankCount, draft.typeCounts.essay || 0)
        : tx('builderMixHintNone');
      if (totalCount < 1) repaintCentered(hintLabel, tx('builderNoQuestions'), 400, 350, { color: '#ff9a9a', shadow: '#4a1515' });
      else if (totalCount > MAX_TOTAL_QUESTIONS) repaintCentered(hintLabel, tx('builderTooMany', totalCount), 400, 350, { color: '#ff9a9a', shadow: '#4a1515' });
      else if (!scoreValid) repaintCentered(hintLabel, tx('builderTotalInvalid', fmtScore(total)), 400, 350, { color: '#ff9a9a', shadow: '#4a1515' });
      else repaintCentered(hintLabel, isPostgrad ? tx('builderPostgradHint') : mixHint, 400, 350, { color: COL.hint, shadow: COL.hintShadow });
      paintModeButtons();
    }
    refresh();
    modal.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('exam-num-input')) e.target.blur();
    });
  }

  /* ----------------------------- exam UI -------------------------------- */
  function formatMMSS(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function updateExamTimerLabel(ar) {
    if (!examTimerCanvas || !ar) return;
    if (ar.status !== 'in_progress') return;
    const urgent = ar.remainingSeconds <= 60;
    paintCanvas(examTimerCanvas, tx('timeRemaining', formatMMSS(ar.remainingSeconds)),
      urgent ? { color: '#ff8585', shadow: '#4a1515' } : { color: COL.white, shadow: COL.whiteShadow });
    examTimerCanvas.style.left = (744 - examTimerCanvas._advSource * UNIT).toFixed(2) + 'px';
  }

  function addScroller(parent, left, top, width, height) {
    const scroller = document.createElement('div');
    scroller.className = 'exam-scroll';
    scroller.style.left = left + 'px';
    scroller.style.top = top + 'px';
    scroller.style.width = width + 'px';
    scroller.style.height = height + 'px';
    scroller.tabIndex = -1;
    parent.appendChild(scroller);
    return scroller;
  }
  function addScrollTail(scroller, top) {
    const tail = document.createElement('div');
    tail.className = 'exam-scroll-tail';
    tail.style.top = (top + 40) + 'px';
    scroller.appendChild(tail);
  }

  function objectiveAnswerText(q, sel) {
    if (sel === null || sel === undefined) return tx('notAnswered');
    if (questionType(q) === 'judgment') return (q.options && q.options[sel]) || answerLetter(sel);
    return answerLetter(sel);
  }

  function renderKBBasis(scroller, q, y, CX, CW, archive) {
    const entries = (Array.isArray(q.reference_ids) ? q.reference_ids : []).map(id => kbEntry(id, archive)).filter(Boolean);
    if (!entries.length) return y;
    addLabel(scroller, tx('knowledgeBasisHeading'), CX, y, { color: '#ffe36e', shadow: '#4a3b08' });
    y += 24;
    entries.forEach(e => {
      const tag = '[' + e.id + '] ' + kbPriorityLabel(e.priority) + ' · ' + (e.topic || ('第 ' + e.chapter + ' 章'));
      let info = addWrappedText(scroller, tag, CX, y, CW, 20, { color: '#9dd8ff', shadow: '#17354a' });
      y += info.height + 2;
      info = addWrappedText(scroller, e.text, CX, y, CW, 21, { color: COL.hint, shadow: COL.hintShadow });
      y += info.height + 8;
    });
    return y;
  }

  function renderPolicySources(scroller, q, y, CX, CW) {
    if (!Array.isArray(q.web_sources) || !q.web_sources.length) return y;
    addLabel(scroller, tx('policySourcesHeading'), CX, y, { color: '#ffe36e', shadow: '#4a3b08' });
    y += 24;
    q.web_sources.slice(0, 4).forEach((s, si) => {
      const title = (si + 1) + '. ' + (s.title || '来源');
      let info = addWrappedText(scroller, title, CX, y, CW, 20, { color: COL.white, shadow: COL.whiteShadow });
      y += info.height + 2;
      if (s.url) {
        info = addWrappedText(scroller, s.url, CX, y, CW, 18, { color: '#9dd8ff', shadow: '#17354a' });
        y += info.height + 4;
      }
    });
    return y;
  }

  function addResultItemForObjective(scroller, ar, q, idx, optionsEnd) {
    const type = questionType(q);
    const item = ar.results && ar.results.items ? ar.results.items[idx] : null;
    const earned = item ? item.score : 0;
    const full = earned >= q.points;
    const partial = earned > 0 && !full;
    const scoreColor = full ? { color: '#8cf78c', shadow: '#173c17' }
      : (partial ? { color: '#ffe36e', shadow: '#4a3b08' } : { color: '#ff9a9a', shadow: '#4a1515' });
    addLabel(scroller, tx('questionScore', fmtScore(earned), fmtScore(q.points)), 34, optionsEnd + 10, scoreColor);
    let y = optionsEnd + 34;
    if (type === 'fill') {
      const blanks = normalizeFillBlanks(q);
      const vals = normalizeFillValue(ar.answers[idx], blanks.length).blanks;
      const marks = item && Array.isArray(item.blankCorrect)
        ? item.blankCorrect : blanks.map((b, bi) => blankIsCorrect(b, vals[bi]));
      blanks.forEach((b, bi) => {
        const ok = !!marks[bi];
        const info = addWrappedText(scroller, tx('fillYourAnswer', bi + 1, vals[bi] ? vals[bi] : tx('notAnswered')), 34, y, 636, 21,
          ok ? { color: '#8cf78c', shadow: '#173c17' } : { color: '#ff9a9a', shadow: '#4a1515' });
        y += info.height + 2;
      });
      y += 6;
      blanks.forEach((b, bi) => {
        const info = addWrappedText(scroller, tx('fillCorrectAnswers', bi + 1, b.answers.join(' / ')), 34, y, 636, 21,
          { color: COL.hint, shadow: COL.hintShadow });
        y += info.height + 3;
      });
      y += 4;
    } else {
      const chosen = typeof ar.answers[idx] === 'number' ? ar.answers[idx] : null;
      const ok = chosen === q.answer;
      const line = tx('yourAnswer', objectiveAnswerText(q, chosen)) + '    ' + tx('correctAnswer', objectiveAnswerText(q, q.answer));
      const info = addWrappedText(scroller, line, 34, y, 636, 21, ok ? { color: '#8cf78c', shadow: '#173c17' }
        : (chosen === null ? { color: COL.hint, shadow: COL.hintShadow } : { color: '#ff9a9a', shadow: '#4a1515' }));
      y += info.height + 4;
    }
    if (q.explain) {
      const info = addWrappedText(scroller, tx('explanation', q.explain), 34, y, 636, 21,
        { color: COL.hint, shadow: COL.hintShadow });
      y += info.height + 4;
    }
    y = renderKBBasis(scroller, q, y, 34, 636, ar);
    return y;
  }

  function renderExam() {
    const ar = getActiveArchive();
    if (!ar) { openScreen('singleplayer'); return; }
    sub.classList.add('exam-mode');
    const returnTo = state.returnTo === 'exam-result' ? 'exam-result' : 'singleplayer';
    let idx = ar.currentIndex;
    if (typeof idx !== 'number' || idx < 0 || idx >= ar.questions.length) idx = 0;
    ar.currentIndex = idx;
    const q = ar.questions[idx];
    const type = questionType(q);
    const review = ar.status === 'submitted';

    addLabel(sub, archiveName(ar), 26, 14, { color: COL.white, shadow: COL.whiteShadow });
    addCentered(sub, review
      ? tx('submittedScore', fmtScore(ar.score == null ? 0 : ar.score), fmtScore(archiveTotalPoints(ar)))
      : tx('questionProgress', idx + 1, ar.questions.length), 400, 14,
      { color: COL.white, shadow: COL.whiteShadow });
    if (review) {
      addRightLabel(sub, tx('reviewLabel'), 744, 14, { color: COL.hint, shadow: COL.hintShadow });
      examTimerCanvas = null;
    } else {
      examTimerCanvas = addRightLabel(sub, tx('timeRemaining', formatMMSS(ar.remainingSeconds)), 744, 14,
        { color: COL.white, shadow: COL.whiteShadow });
      examTimerCanvas.id = 'exam-timer';
      lastTimerShown = Math.ceil(ar.remainingSeconds);
      lastTimerSaveAt = performance.now();
      updateExamTimerLabel(ar);
    }

    addPanel(sub, 48, 44, 704, 340, 'exam-panel');
    const scroller = addScroller(sub, 50, 46, 700, 334);
    const CX = 34, CW = 636, TOP = 12, LINE = 23;
    examImageDropHandler = null;

    addLabel(scroller, questionContextLabel(q) + ' · ' + typeLabelForMode(type, ar.plan && ar.plan.examMode) + ' · ' + tx('pointEach', fmtScore(q.points)),
      CX, TOP, { color: '#ffe36e', shadow: '#4a3b08' });
    const stemTop = TOP + 26;
    const stemInfo = addWrappedText(scroller, q.stem, CX, stemTop, CW, LINE,
      { color: COL.white, shadow: COL.whiteShadow });
    let y = stemTop + stemInfo.height + 10;
    let tailBottom = y;

    if (type === 'choice' || type === 'judgment') {
      const optionsTop = y;
      const opts = type === 'judgment' ? (q.options && q.options.length ? q.options : ['正确', '错误']) : (q.options || []);
      const selected = typeof ar.answers[idx] === 'number' ? ar.answers[idx] : null;
      let optionY = optionsTop;
      opts.forEach((opt, oi) => {
        const label = (type === 'choice' ? String.fromCharCode(65 + oi) + '. ' : '') + opt;
        const lines = wrapTextLines(label, CW - 24);
        const bh = Math.max(36, lines.length * 21 + 16);
        const b = addButton(scroller, {
          x: CX, y: optionY, w: CW, h: bh, cls: 'exam-option',
        });
        attachWrappedButtonLabel(b, label, { color: COL.white, shadow: COL.whiteShadow });
        if (review) {
          if (selected === oi && q.answer !== oi) b.classList.add('is-wrong');
          if (q.answer === oi) b.classList.add('is-correct');
          b.style.pointerEvents = 'none';
          b.tabIndex = -1;
        } else {
          if (selected === oi) b.classList.add('is-selected');
          b.addEventListener('click', () => chooseAnswer(ar, idx, oi));
        }
        optionY += bh + 4;
      });
      const optionsEnd = optionY - 4;
      if (review) {
        tailBottom = addResultItemForObjective(scroller, ar, q, idx, optionsEnd);
      } else {
        addLabel(scroller, tx('progressHint'), CX, optionsEnd + 12, { color: COL.hint, shadow: COL.hintShadow });
        tailBottom = optionsEnd + 36;
      }
    } else if (type === 'fill') {
      const blanks = normalizeFillBlanks(q);
      if (review) {
        const item = ar.results && ar.results.items ? ar.results.items[idx] : null;
        const vals = normalizeFillValue(ar.answers[idx], blanks.length).blanks;
        const marks = item && Array.isArray(item.blankCorrect) ? item.blankCorrect : blanks.map((b, bi) => blankIsCorrect(b, vals[bi]));
        const earned = item ? item.score : 0;
        addLabel(scroller, tx('yourAnswerHeading'), CX, y, { color: '#ffe36e', shadow: '#4a3b08' });
        y += 24;
        blanks.forEach((b, bi) => {
          const ok = !!marks[bi];
          const info = addWrappedText(scroller, tx('fillYourAnswer', bi + 1, vals[bi] ? vals[bi] : tx('notAnswered')), CX, y, CW, 21,
            ok ? { color: '#8cf78c', shadow: '#173c17' } : { color: '#ff9a9a', shadow: '#4a1515' });
          y += info.height + 2;
        });
        y += 8;
        const full = earned >= q.points; const partial = earned > 0 && !full;
        addLabel(scroller, tx('questionScore', fmtScore(earned), fmtScore(q.points)), CX, y,
          full ? { color: '#8cf78c', shadow: '#173c17' } : (partial ? { color: '#ffe36e', shadow: '#4a3b08' } : { color: '#ff9a9a', shadow: '#4a1515' }));
        y += 27;
        blanks.forEach((b, bi) => {
          const info = addWrappedText(scroller, tx('fillCorrectAnswers', bi + 1, b.answers.join(' / ')), CX, y, CW, 21,
            { color: COL.hint, shadow: COL.hintShadow });
          y += info.height + 3;
        });
        if (q.explain) {
          const info = addWrappedText(scroller, tx('explanation', q.explain), CX, y, CW, 21,
            { color: '#aeb9c8', shadow: '#252c36' });
          y += info.height + 4;
        }
        tailBottom = y;
      } else {
        const fa = ensureFillAnswer(ar, idx);
        addLabel(scroller, tx('fillAnswerHeading'), CX, y, { color: '#ffe36e', shadow: '#4a3b08' });
        y += 24;
        blanks.forEach((b, bi) => {
          addLabel(scroller, tx('blankLabel', bi + 1), CX, y + 7, { color: COL.white, shadow: COL.whiteShadow });
          const inp = document.createElement('input');
          inp.type = 'text';
          inp.className = 'exam-fill-input';
          inp.value = (fa.blanks && fa.blanks[bi]) || '';
          inp.setAttribute('aria-label', tx('fillInputAria', bi + 1));
          inp.placeholder = tx('fillInputPlaceholder', bi + 1);
          inp.autocomplete = 'off';
          inp.spellcheck = false;
          inp.style.left = (CX + 96) + 'px'; inp.style.top = y + 'px';
          inp.style.width = (CW - 96) + 'px'; inp.style.height = '36px';
          inp.addEventListener('input', () => {
            const fresh = ensureFillAnswer(ar, idx);
            fresh.blanks[bi] = inp.value;
            if (ar.status === 'new') { ar.status = 'in_progress'; ar.startedAt = ar.startedAt || Date.now(); }
            ar.updatedAt = Date.now();
            saveArchives();
          });
          scroller.appendChild(inp);
          y += 36 + 7;
        });
        addLabel(scroller, tx('fillHint'), CX, y, { color: COL.hint, shadow: COL.hintShadow });
        tailBottom = y + 24;
      }
    } else if (review) {
      const ans = getSubjectiveAnswer(ar, idx);
      const item = ar.results && ar.results.items ? ar.results.items[idx] : null;
      addLabel(scroller, tx('yourAnswerHeading'), CX, y, { color: '#ffe36e', shadow: '#4a3b08' });
      y += 24;
      const box = document.createElement('div');
      box.className = 'exam-answer-display';
      box.style.left = CX + 'px'; box.style.top = y + 'px'; box.style.width = CW + 'px';
      const textDiv = document.createElement('div');
      textDiv.className = 'exam-answer-text' + (ans.text.trim() ? '' : ' is-empty');
      textDiv.textContent = ans.text.trim() ? ans.text : tx('noAnswerText');
      box.appendChild(textDiv);
      if (ans.images.length) {
        const strip = document.createElement('div');
        strip.className = 'exam-review-images';
        ans.images.forEach(meta => {
          const im = document.createElement('img');
          im.alt = meta.name || '';
          im.draggable = false;
          im.dataset.imageId = meta.id;
          if (meta.dataUrl) im.src = meta.dataUrl;
          strip.appendChild(im);
        });
        box.appendChild(strip);
      }
      scroller.appendChild(box);
      const boxHeight = box.offsetHeight || 80;
      y += boxHeight + 14;
      hydrateImageThumbs(box);
      const earned = item ? item.score : 0;
      const full = earned >= q.points;
      const partial = earned > 0 && !full;
      addLabel(scroller, tx('questionScore', fmtScore(earned), fmtScore(q.points)), CX, y,
        full ? { color: '#8cf78c', shadow: '#173c17' }
          : (partial ? { color: '#ffe36e', shadow: '#4a3b08' } : { color: '#ff9a9a', shadow: '#4a1515' }));
      if (item && item.gradedBy === 'ai') {
        addRightLabel(scroller, tx('aiGradedLabel'), CW + CX, y, { color: '#9dd8ff', shadow: '#17354a' });
      }
      y += 27;
      if (item && item.feedback) {
        const fb = addWrappedText(scroller, tx('aiFeedback', item.feedback), CX, y, CW, 22,
          { color: COL.white, shadow: COL.whiteShadow });
        y += fb.height + 8;
      }
      if (q.referenceAnswer) {
        addLabel(scroller, tx('referenceAnswerHeading'), CX, y, { color: '#ffe36e', shadow: '#4a3b08' });
        y += 24;
        const ref = addWrappedText(scroller, q.referenceAnswer, CX, y, CW, 22,
          { color: COL.hint, shadow: COL.hintShadow });
        y += ref.height + 8;
      }
      if (Array.isArray(q.gradingCriteria) && q.gradingCriteria.length) {
        addLabel(scroller, tx('gradingCriteriaHeading'), CX, y, { color: '#ffe36e', shadow: '#4a3b08' });
        y += 24;
        q.gradingCriteria.forEach((c, ci) => {
          const info = addWrappedText(scroller, (ci + 1) + '. ' + c, CX, y, CW, 21,
            { color: COL.hint, shadow: COL.hintShadow });
          y += info.height + 3;
        });
        y += 4;
      }
      y = renderKBBasis(scroller, q, y, CX, CW, ar);
      y = renderPolicySources(scroller, q, y, CX, CW);
      if (q.explain) {
        const exp = addWrappedText(scroller, tx('explanation', q.explain), CX, y, CW, 21,
          { color: '#aeb9c8', shadow: '#252c36' });
        y += exp.height + 4;
      }
      tailBottom = y;
    } else {
      const aspectCount = (type !== 'essay' && Array.isArray(q.gradingCriteria))
        ? q.gradingCriteria.filter(c => String(c == null ? '' : c).trim()).length : 0;
      if (aspectCount > 0) {
        const hint = addWrappedText(scroller, tx('answerAspectsHint', aspectCount), CX, y, CW, 21,
          { color: '#ffe36e', shadow: '#4a3b08' });
        y += hint.height + 4;
      }
      if (q.requirements) {
        const req = addWrappedText(scroller, q.requirements, CX, y, CW, 21, { color: '#c8d4e3', shadow: '#1d2733' });
        y += req.height + 8;
      }
      const ans = getSubjectiveAnswer(ar, idx);
      const taHeight = type === 'essay' ? 136 : 116;
      const ta = document.createElement('textarea');
      ta.className = 'exam-textarea';
      ta.value = ans.text || '';
      ta.placeholder = tx(type === 'essay' ? 'answerPlaceholderEssay' : 'answerPlaceholderShort');
      ta.spellcheck = false;
      ta.setAttribute('aria-label', tx(type === 'essay' ? 'answerPlaceholderEssay' : 'answerPlaceholderShort'));
      ta.style.left = CX + 'px'; ta.style.top = y + 'px'; ta.style.width = CW + 'px'; ta.style.height = taHeight + 'px';
      scroller.appendChild(ta);
      ta.addEventListener('input', () => {
        const a = ensureSubjectiveAnswer(ar, idx);
        a.text = ta.value;
        if (ar.status === 'new') { ar.status = 'in_progress'; ar.startedAt = ar.startedAt || Date.now(); }
        ar.updatedAt = Date.now();
        saveArchives();
      });
      y += taHeight + 8;

      const dz = document.createElement('div');
      dz.id = 'exam-dropzone';
      dz.className = 'exam-dropzone';
      dz.style.left = CX + 'px'; dz.style.top = y + 'px'; dz.style.width = CW + 'px'; dz.style.height = '68px';
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = ACCEPTED_IMAGE_TYPES.join(',');
      fileInput.multiple = true;
      fileInput.id = 'exam-image-input';
      fileInput.style.display = 'none';
      dz.appendChild(fileInput);
      scroller.appendChild(dz);

      async function removeImage(imageId) {
        const a = ensureSubjectiveAnswer(ar, idx);
        a.images = a.images.filter(im => im.id !== imageId);
        ar.updatedAt = Date.now();
        await imageStore.removeMany([imageId]);
        saveArchives();
        renderAttachments();
      }

      function renderAttachments() {
        const a = ensureSubjectiveAnswer(ar, idx);
        const imgs = a.images;
        for (const child of Array.from(dz.children)) if (child !== fileInput) child.remove();
        if (dz.firstChild !== fileInput) dz.appendChild(fileInput);
        const hint = imgs.length ? tx('imagesDropMore', MAX_IMAGES_PER_ANSWER) : tx('imagesDropEmpty');
        const hc = makeLabel(hint, { color: COL.hint, shadow: COL.hintShadow });
        hc.classList.add('mc-label', 'sub-label', 'exam-drop-hint');
        hc.style.top = '26px';
        hc.style.left = imgs.length ? '12px' : ((CW - hc._advSource * UNIT) / 2).toFixed(2) + 'px';
        dz.appendChild(hc);
        if (imgs.length) {
          const strip = document.createElement('div');
          strip.className = 'exam-thumbs';
          imgs.forEach(meta => {
            const wrap = document.createElement('div');
            wrap.className = 'exam-thumb';
            const im = document.createElement('img');
            im.alt = meta.name || '';
            im.draggable = false;
            im.dataset.imageId = meta.id;
            if (meta.dataUrl) im.src = meta.dataUrl;
            wrap.appendChild(im);
            const rm = document.createElement('button');
            rm.type = 'button';
            rm.className = 'exam-thumb-remove';
            rm.textContent = '×';
            rm.setAttribute('aria-label', tx('imageRemoveLabel'));
            rm.addEventListener('click', ev => { ev.stopPropagation(); removeImage(meta.id); });
            wrap.appendChild(rm);
            strip.appendChild(wrap);
          });
          dz.appendChild(strip);
        }
        hydrateImageThumbs(dz);
      }

      async function handleImages(fileList) {
        const files = Array.from(fileList || []);
        if (!files.length) return;
        const valid = files.filter(f => ACCEPTED_IMAGE_TYPES.includes(f.type) || /\.(png|jpe?g|webp|gif)$/i.test(f.name || ''));
        if (!valid.length) { showToast(tx('imageOnlyToast')); return; }
        if (valid.length !== files.length) showToast(tx('imageOnlyToast'));
        const a = ensureSubjectiveAnswer(ar, idx);
        const room = MAX_IMAGES_PER_ANSWER - a.images.length;
        if (room <= 0) { showToast(tx('imageLimitToast', MAX_IMAGES_PER_ANSWER)); return; }
        if (valid.length > room) showToast(tx('imageLimitToast', MAX_IMAGES_PER_ANSWER));
        const use = valid.slice(0, room);
        for (const f of use) {
          try {
            const compressed = await compressImageFile(f);
            const id = newImageId();
            const stored = await imageStore.put(id, compressed.dataUrl);
            const meta = {
              id, name: f.name || ('image-' + (a.images.length + 1) + '.jpg'),
              mime: compressed.mime, width: compressed.width, height: compressed.height, size: compressed.size,
            };
            if (!stored) meta.dataUrl = compressed.dataUrl;
            a.images.push(meta);
          } catch (err) {
            console.warn('[GeoAI] image read failed', err);
            showToast(tx('imageReadError'));
          }
        }
        if (ar.status === 'new') { ar.status = 'in_progress'; ar.startedAt = ar.startedAt || Date.now(); }
        ar.updatedAt = Date.now();
        saveArchives();
        renderAttachments();
      }

      dz.addEventListener('click', e => {
        if (e.target.closest && e.target.closest('.exam-thumb-remove')) return;
        try { fileInput.click(); } catch (_) {}
      });
      fileInput.addEventListener('change', () => {
        handleImages(fileInput.files).finally(() => { try { fileInput.value = ''; } catch (_) {} });
      });
      renderAttachments();
      examImageDropHandler = files => handleImages(files);

      y += 68 + 10;
      addLabel(scroller, tx('progressHintSubjective'), CX, y, { color: COL.hint, shadow: COL.hintShadow });
      tailBottom = y + 24;

      const overlay = document.createElement('div');
      overlay.id = 'exam-drop-overlay';
      overlay.className = 'exam-drop-overlay';
      overlay.hidden = true;
      addCentered(overlay, tx('imagesDropActive'), 400, 190, { color: '#d9ffe0', shadow: '#183d20' });
      addCentered(overlay, tx('imagesDropEmpty'), 400, 226, { color: COL.hint, shadow: COL.hintShadow });
      sub.appendChild(overlay);
    }

    addScrollTail(scroller, tailBottom);

    const goTo = delta => {
      const next = Math.max(0, Math.min(ar.questions.length - 1, idx + delta));
      if (next === idx) return;
      saveArchives();
      ar.currentIndex = next;
      ar.updatedAt = Date.now();
      saveArchives();
      openScreen('exam', returnTo);
    };

    addButton(sub, {
      x: 105, y: 390, w: 132, h: 38, text: tx('prevQuestion'), disabled: idx === 0,
      onClick: () => goTo(-1),
    });
    addButton(sub, {
      x: 245, y: 390, w: 132, h: 38, text: tx('nextQuestion'), disabled: idx === ar.questions.length - 1,
      onClick: () => goTo(1),
    });
    if (review) {
      addButton(sub, { x: 385, y: 390, w: 132, h: 38, text: tx('alreadySubmitted'), disabled: true });
    } else {
      addButton(sub, {
        x: 385, y: 390, w: 132, h: 38, text: tx('submitPaper'),
        onClick: () => confirmSubmit(ar),
      });
    }
    const rightText = review && returnTo === 'exam-result' ? tx('backToResult') : tx('backToArchives');
    addButton(sub, {
      x: 525, y: 390, w: 170, h: 38, text: rightText,
      onClick: () => {
        saveArchives();
        if (review && returnTo === 'exam-result') openScreen('exam-result', 'singleplayer');
        else openScreen('singleplayer');
      },
    });
  }

  function chooseAnswer(ar, qi, oi) {
    if (!ar || ar.status === 'submitted') return;
    const q = ar.questions[qi];
    if (!q || !isObjectiveType(questionType(q)) || questionType(q) === 'fill') return;
    ar.answers[qi] = oi;
    if (ar.status === 'new') {
      ar.status = 'in_progress';
      ar.startedAt = ar.startedAt || Date.now();
      if (typeof ar.remainingSeconds !== 'number') ar.remainingSeconds = ar.plan.timeLimit * 60;
    }
    ar.updatedAt = Date.now();
    saveArchives();
    openScreen('exam', state.returnTo === 'exam-result' ? 'exam-result' : 'singleplayer');
  }

  function tickExam(dt, now) {
    if (state.screen !== 'exam' || state.modalType) return;
    const ar = getActiveArchive();
    if (!ar || ar.status !== 'in_progress') return;
    ar.remainingSeconds = Math.max(0, ar.remainingSeconds - dt);
    const sec = Math.ceil(ar.remainingSeconds);
    if (sec !== lastTimerShown) {
      lastTimerShown = sec;
      updateExamTimerLabel(ar);
    }
    if (now - lastTimerSaveAt > 1000) {
      lastTimerSaveAt = now;
      ar.updatedAt = Date.now();
      saveArchives();
    }
    if (ar.remainingSeconds <= 0 && !examAutoSubmitting && state.autoSubmitBlockedId !== ar.id) {
      examAutoSubmitting = true;
      saveArchives();
      Promise.resolve(submitArchiveFlow(ar, { auto: true })).finally(() => { examAutoSubmitting = false; });
    }
  }

  /* --------------------------- exam result ------------------------------- */
  function renderExamResult() {
    const ar = getActiveArchive();
    if (!ar || !ar.results) { openScreen('singleplayer'); return; }
    const results = ar.results;
    addLabel(sub, archiveName(ar), 26, 14, { color: COL.white, shadow: COL.whiteShadow });
    addCentered(sub, tx('resultTitle'), 400, 14, { color: COL.white, shadow: COL.whiteShadow });
    const arLib = libraryById(ar.library_id);
    const bankLabel = (ar.library_snapshot && (ar.library_snapshot.shortTitle || ar.library_snapshot.title))
      || (arLib && (arLib.shortTitle || arLib.title)) || ar.library_title || libraryShortName();
    addRightLabel(sub, fitCanvasLabel(tx('archiveLibraryLabel', bankLabel), 190), 774, 14, { color: '#9dd8ff', shadow: '#17354a' });
    addPanel(sub, 48, 44, 704, 340, 'exam-panel');
    const scroller = addScroller(sub, 50, 46, 700, 334);
    addCentered(scroller, tx('resultScoreLine', fmtScore(results.score), fmtScore(results.totalPoints), results.percentage),
      350, 16, { color: '#ffe36e', shadow: '#4a3b08' });
    addCentered(scroller, tx('resultListHint'), 350, 44, { color: COL.hint, shadow: COL.hintShadow });
    let y = 76;
    results.items.forEach((item, i) => {
      const q = ar.questions[i];
      const type = questionType(q);
      const text = tx('resultRow', String(i + 1), typeLabelForMode(type, ar.plan && ar.plan.examMode), fmtScore(item.score), fmtScore(q.points));
      const b = addButton(scroller, {
        x: 20, y, w: 650, h: 32, text,
        onClick: () => {
          ar.currentIndex = i;
          saveArchives();
          openScreen('exam', 'exam-result');
        },
      });
      const full = item.score >= q.points;
      const partial = item.score > 0 && !full;
      attachButtonLabel(b, text, full ? { color: '#8cf78c', shadow: '#173c17' }
        : (partial ? { color: '#ffe36e', shadow: '#4a3b08' } : { color: '#ff9a9a', shadow: '#4a1515' }));
      y += 36;
    });
    addScrollTail(scroller, y);
    addButton(sub, {
      x: 170, y: 390, w: 220, h: 38, text: tx('viewFullPaper'),
      onClick: () => { ar.currentIndex = 0; saveArchives(); openScreen('exam', 'exam-result'); },
    });
    addButton(sub, {
      x: 410, y: 390, w: 220, h: 38, text: tx('backToArchives'),
      onClick: () => openScreen('singleplayer'),
    });
  }

  /* ----------------------- AI connection lifecycle ----------------------- */
  function initAIConnection() {
    lastAIStateConnected = GeoAI.isConnected();
    GeoAI.onChange(st => {
      const was = lastAIStateConnected;
      lastAIStateConnected = st.connected;
      refreshAIBadges();
      if (st.connected && !was) {
        syncLibrariesFromServer({ rerender: state.screen === 'libraries' }).catch(() => {});
        if (state.modalType === 'ai-connect') {
          const pending = pendingAIConnect;
          pendingAIConnect = null;
          closeModal();
          if (pending && pending.kind === 'builder') {
            openBuilderModal();
          } else if (pending && pending.kind === 'submit') {
            const ar = getArchive(pending.archiveId);
            if (ar) submitArchiveFlow(ar, { auto: !!pending.auto });
          } else {
            showToast(tx('aiConnectedToast'));
          }
        } else if (state.screen === 'exam' && state.autoSubmitBlockedId) {
          const ar = getActiveArchive();
          if (ar && state.autoSubmitBlockedId === ar.id) {
            state.autoSubmitBlockedId = null;
            submitArchiveFlow(ar, { auto: true });
          }
        } else {
          showToast(tx('aiReconnectToast'));
        }
      }
    });
    GeoAI.startPolling();
  }

  /* ----------------------------- multiplayer ---------------------------- */
  function renderMultiplayer() {
    title(sub, t('multiplayer.title'));
    addPanel(sub, 160, 60, 480, 198);
    const status = addCentered(sub, t('lanServer.scanning'), 400, 150, { color: COL.hint, shadow: COL.hintShadow });
    let dots = 0;
    let scanning = false;
    let timer = 0;
    const paintScan = () => {
      const text = t('lanServer.scanning') + '.'.repeat(dots);
      repaintCentered(status, text, 400, 150, { color: COL.hint, shadow: COL.hintShadow });
    };
    const restartScan = () => {
      dots = 0;
      paintScan();
      if (timer) clearInterval(timer);
      if (REDUCED) return;
      timer = setInterval(() => {
        dots = (dots + 1) % 4;
        paintScan();
      }, 320);
    };
    state._cleanup = () => { if (timer) clearInterval(timer); timer = 0; state._cleanup = null; };
    restartScan();

    addButton(sub, { x: 164, y: 288, w: 152, h: 38, text: t('selectServer.select'), disabled: true });
    addButton(sub, {
      x: 324, y: 288, w: 152, h: 38, text: t('selectServer.direct'),
      onClick: () => showToast(tx('demoFeature')),
    });
    addButton(sub, {
      x: 484, y: 288, w: 152, h: 38, text: t('selectServer.add'),
      onClick: () => showToast(tx('demoFeature')),
    });
    addButton(sub, {
      x: 164, y: 332, w: 152, h: 38, text: t('selectServer.refresh'),
      onClick: () => { if (timer) clearInterval(timer); timer = 0; restartScan(); },
    });
    addButton(sub, {
      x: 484, y: 332, w: 152, h: 38, text: t('gui.cancel'),
      onClick: () => openScreen('main'),
    });
  }

  /* ------------------------------- realms ------------------------------- */
  function renderRealms() {
    title(sub, t('menu.online'));
    addPanel(sub, 150, 70, 500, 186);
    addCentered(sub, tx('realmsBody'), 400, 130, { color: COL.white, shadow: COL.whiteShadow });
    addCentered(sub, tx('realmsHint'), 400, 166, { color: COL.hint, shadow: COL.hintShadow });
    addButton(sub, {
      x: 300, y: 332, w: 200, h: 38, text: t('gui.back'),
      onClick: () => openScreen('main'),
    });
  }

  /* ======================================================================
     Quit simulation
     ====================================================================== */
  function quitGame() {
    if (state.bye) return;
    state.bye = true;
    syncMainMenuMusic();
    syncNewYearGuest();
    hideTooltip();
    hideToast();
    const titleC = $('#bye-title');
    const hintC = $('#bye-hint');
    paintCanvas(titleC, tx('byeTitle'), { color: COL.white, shadow: COL.whiteShadow });
    paintCanvas(hintC, tx('byeHint'), { color: '#a0a0a0', shadow: '#272727' });
    clearTimeout(byeTimer);
    byeEl.hidden = false;
    byeEl.classList.remove('show');
    void byeEl.offsetWidth;
    requestAnimationFrame(() => {
      byeEl.classList.add('show');
      try { byeEl.focus({ preventScroll: true }); } catch (_) {}
    });
  }

  function leaveQuit() {
    if (!state.bye) return;
    byeEl.classList.remove('show');
    byeTimer = setTimeout(() => {
      byeEl.hidden = true;
      state.bye = false;
      openScreen('main');
    }, REDUCED ? 0 : 560);
  }

  /* ======================================================================
     Global events
     ====================================================================== */
  document.addEventListener('click', e => {
    const target = e.target.closest && e.target.closest('.mc-btn, .lang-row');
    if (target && !target.disabled) playClick();
  });

  document.addEventListener('keydown', e => {
    if (state.bye) {
      e.preventDefault();
      leaveQuit();
      return;
    }
    if (state.modalType) {
      if (e.key === 'Escape' && state.modalType !== 'ai-busy' && state.modalType !== 'worldgen') {
        e.preventDefault();
        closeModal();
      }
      return;
    }
    if (e.key === 'Escape' && state.screen !== 'main') {
      e.preventDefault();
      if (state.screen === 'exam') {
        saveArchives();
        openScreen(state.returnTo || 'singleplayer');
      } else if (state.screen === 'exam-result') {
        openScreen('singleplayer');
      } else if (state.screen === 'language' || state.screen === 'accessibility' || state.screen === 'creator') {
        openScreen(state.returnTo || 'main');
      } else {
        openScreen('main');
      }
    }
  });

  function dragHasFiles(e) {
    return !!(e.dataTransfer && e.dataTransfer.types && Array.from(e.dataTransfer.types).includes('Files'));
  }
  function setExamDropOverlay(show) {
    const ov = document.getElementById('exam-drop-overlay');
    if (ov) ov.hidden = !show;
  }
  window.addEventListener('dragenter', e => {
    if (!dragHasFiles(e)) return;
    if (examImageDropHandler && state.screen === 'exam' && !state.modalType) {
      e.preventDefault();
      setExamDropOverlay(true);
    }
  });
  window.addEventListener('dragover', e => {
    if (!dragHasFiles(e)) return;
    e.preventDefault();
    if (examImageDropHandler && state.screen === 'exam' && !state.modalType) {
      e.dataTransfer.dropEffect = 'copy';
      setExamDropOverlay(true);
    } else {
      e.dataTransfer.dropEffect = 'none';
    }
  });
  window.addEventListener('dragleave', e => {
    if (e.relatedTarget === null) setExamDropOverlay(false);
  });
  window.addEventListener('drop', e => {
    if (!dragHasFiles(e)) return;
    e.preventDefault();
    setExamDropOverlay(false);
    if (examImageDropHandler && state.screen === 'exam' && !state.modalType) {
      examImageDropHandler(e.dataTransfer.files);
    }
  });

  byeEl.addEventListener('click', leaveQuit);
  byeEl.tabIndex = -1;

  window.addEventListener('resize', fitStage);
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.addEventListener) mq.addEventListener('change', () => location.reload());
  }
  window.addEventListener('blur', () => hideTooltip());

  /* ======================================================================
     Animation loop
     ====================================================================== */
  let lastFrame = 0;
  function frame(now) {
    const dt = lastFrame ? Math.min(0.05, Math.max(0, (now - lastFrame) / 1000)) : 0;
    lastFrame = now;

    // 1) slowly panning panorama — starts from the exact reference viewpoint
    if (!REDUCED && !dragState) {
      const elapsed = now - bootTime;
      if (elapsed > 650) {
        const speed = 0.16 * (state.accessibility.panoramaSpeed / 100);
        autoYaw += speed * dt;
      }
    }
    if (pano) {
      pano.yaw = ((autoYaw % 360) + 360) % 360;
      pano.fov = state.options.fov;
      pano.render();
    }

    // 2) pulsing splash text (same 1Hz |sin| pulse as the game)
    const sec = Math.max(0, (now - splashStart) / 1000);
    let pulse;
    if (REDUCED) pulse = 1.05;
    else {
      const phase = sec * Math.PI * 2 + splashPhaseOffset;
      pulse = (1.8 - 0.1 * Math.abs(Math.sin(phase))) * 100 / (splashWidthLogical + 32);
    }
    const splashWrap = $('#splash-wrap');
    if (splashWrap) splashWrap.style.transform = 'rotate(-20deg) scale(' + pulse.toFixed(5) + ')';

    // 3) animated trial-available gem inside the Realms button
    const gem = $('#trial-gem');
    if (gem) {
      let frameIndex = 0;
      if (!REDUCED) {
        const ms = now % 1000;
        if (ms < 500) frameIndex = 0;
        else frameIndex = 1 + Math.floor((ms - 500) / 100);
        if (frameIndex > 5) frameIndex = 0;
      }
      gem.style.backgroundPositionY = (-15 * frameIndex) + 'px';
    }

    // 4) exam countdown / auto-submission
    tickExam(dt, now);

    requestAnimationFrame(frame);
  }

  /* ======================================================================
     Boot
     ====================================================================== */
  function showBootError(err) {
    const box = $('#boot-error');
    box.hidden = false;
    box.textContent = 'Minecraft menu replica failed to start.\n\n' + (err && err.stack ? err.stack : String(err));
  }

  // One-shot splash animation. The GIF in assets/ui/splash-dinana.gif is
  // 800×400, 4.68s long, has no loop extension (plays once), and is shown in
  // the 800×450 logical stage with white letterbox bars. After it finishes,
  // it fades out for 2s, then the main menu becomes interactive.
  const SPLASH_GIF_MS = 4680;
  const SPLASH_FADE_MS = 2000;
  let splashBootReady = false;
  let splashLoadSeen = false;
  let splashPendingFade = false;
  let splashFadeStarted = false;
  let splashFadeTimer = 0;

  function initSplashIntro() {
    window.__MC_SPLASH_DONE = false;
    document.documentElement.dataset.splash = 'playing';
    const screens = $('#screens');
    if (screens) screens.inert = true;
    const el = $('#splash-intro');
    const img = $('#splash-intro-gif');
    if (!el || !img) {
      splashBootReady = true;
      splashLoadSeen = true;
      splashFadeStarted = true;
      window.__MC_SPLASH_DONE = true;
      document.documentElement.dataset.splash = 'done';
      if (screens) screens.inert = false;
      return;
    }
    const loaded = () => {
      if (splashLoadSeen) return;
      splashLoadSeen = true;
      armSplashFade(SPLASH_GIF_MS);
    };
    if (img.complete && img.naturalWidth > 0) loaded();
    else {
      img.addEventListener('load', loaded, { once: true });
      img.addEventListener('error', () => {
        if (!splashLoadSeen) { splashLoadSeen = true; armSplashFade(800); }
      }, { once: true });
    }
  }

  function armSplashFade(delay) {
    clearTimeout(splashFadeTimer);
    splashFadeTimer = setTimeout(() => {
      if (!splashBootReady) { splashPendingFade = true; return; }
      beginSplashFade();
    }, Math.max(0, delay));
  }

  function markSplashBootReady() {
    splashBootReady = true;
    if (splashPendingFade) { splashPendingFade = false; beginSplashFade(); }
  }

  function beginSplashFade() {
    if (splashFadeStarted) return;
    splashFadeStarted = true;
    const el = $('#splash-intro');
    const screens = $('#screens');
    if (!el) {
      if (screens) screens.inert = false;
      window.__MC_SPLASH_DONE = true;
      document.documentElement.dataset.splash = 'done';
      syncMainMenuMusic();
      syncNewYearGuest();
      return;
    }
    document.documentElement.dataset.splash = 'fading';
    el.classList.add('is-fading');
    el.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      el.hidden = true;
      if (screens) screens.inert = false;
      window.__MC_SPLASH_DONE = true;
      document.documentElement.dataset.splash = 'done';
      window.dispatchEvent(new CustomEvent('mc:splash-done'));
      syncMainMenuMusic();
      syncNewYearGuest();
    }, SPLASH_FADE_MS);
  }

  function dismissSplashForBootError() {
    const el = $('#splash-intro');
    if (el) el.hidden = true;
    const screens = $('#screens');
    if (screens) screens.inert = false;
    window.__MC_SPLASH_DONE = true;
    document.documentElement.dataset.splash = 'done';
  }

  async function boot() {
    if (!window.MC_LANG || !window.MC_FONT_DATA || !window.MC_PANORAMA || !window.MC_SPLASHES || !window.MY_GEO_BANK || !window.GeoAI || (!window.HUMAN_GEO_KB && !(window.KB_LIBRARIES && window.KB_LIBRARIES.length))) {
      throw new Error('Data bundles are missing. Keep the js/ folder next to index.html.');
    }
    initLibraryRegistry();
    state.archives = loadArchives();
    if (state.archives.some(a => a.figure_ref_repaired)) saveArchives();
    if (state.archives.length) state.selectedArchiveId = state.archives[0].id;
    await MCFont.init();
    pano = new PanoramaRenderer($('#panorama'));
    applyBlurVar();
    fitStage();
    refreshMainLabels();
    initMainEvents();
    setSplash(window.MC_SPLASHES[0]);
    await pano.load(window.MC_PANORAMA);
    pano.yaw = 0;
    pano.pitch = -10;
    pano.fov = state.options.fov;
    pano.render();
    bootTime = performance.now();
    splashStart = bootTime;
    try {
      const st = await GeoAI.ensureConnected();
      if (st.connected) await syncLibrariesFromServer({ rerender: false });
    } catch (_) { /* channel is optional; app stays usable offline */ }
    initAIConnection();
    window.__MC = {
      state, openScreen, get pano() { return pano; }, get splashIndex() { return splashIndex; },
      nextSplash, MCFont, playClick, fitScale: () => fitScale,
      GeoAI, openBuilderModal, createArchiveFromAIPaper, enterArchive, saveArchives, loadArchives,
      submitArchiveFlow, runAIGeneration, openAINotConnectedModal, refreshAIBadges,
      openAIErrorModal,
      initLibraryRegistry, syncLibrariesFromServer, setActiveLibrary, renderLibraries, openGuidelinesModal,
      get libraries() { return LIBRARY_REGISTRY.list; }, get activeLibrary() { return HUMAN_KB; },
      get splashDone() { return window.__MC_SPLASH_DONE === true; },
      get mainMusicState() { return mainMusicState; }, get mainMusic() { return mainMusicEl; },
      get musicTrack() { return effectiveMusicTrack(); }, get loadedMusicTrack() { return loadedMusicTrack; },
      get newYearGuestShown() { return newYearGuestShown; }, get newYearGuest() { return newYearGuestEl; },
      get desktop() { return window.MC_DESKTOP || null; },
      get aiConnectPayload() { return buildAIConnectPayload(); },
      get localAppDir() { return getLocalAppDir(); },
      view: { get yaw() { return autoYaw; }, set yaw(v) { autoYaw = v; } },
    };
    markSplashBootReady();
    syncMainMenuMusic();
    syncNewYearGuest();
    window.__MC_READY = true;
    document.documentElement.dataset.ready = '1';
    requestAnimationFrame(frame);
  }

  initSplashIntro();
  boot().catch(err => {
    dismissSplashForBootError();
    console.error(err);
    showBootError(err);
  });
})();
