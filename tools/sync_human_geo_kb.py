"""Build manifest + browser bundle from the user's human-geography knowledge base.

Source snapshots live in knowledge/libraries/human-geography (copied from 人文地理学_复习).
This script never edits the user's original files; it validates the JSONL rows and
emits that bank's manifest.json and the offline bundle js/human-geo-kb.js.
Extra drop-in banks in knowledge/libraries/ are scanned live by ai-channel/index.js.
"""
import os, re, json, io, glob, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KB = os.path.join(ROOT, 'knowledge', 'libraries', 'human-geography')
AI = os.path.join(KB, 'AI版')
OUT_JS = os.path.join(ROOT, 'js', 'human-geo-kb.js')

CHAPTER_TITLES = {
    1: '绪论',
    2: '研究主题和核心理论',
    3: '认识论和分析技术',
    4: '人口和区域发展',
    5: '农业起源、发展和分布',
    6: '工业的出现与工业区位',
    7: '聚落与城市发展',
    8: '民间文化和流行文化',
    9: '语言的类型、分布和景观',
    10: '行政区域的基本概念（网络补充）',
    11: '尺度、领域、边界和地缘',
}
KEY_CHAPTERS = [1, 2, 3, 4, 6, 7, 11]
OTHER_CHAPTERS = [5, 8, 9, 10]

entries = []
files = sorted(glob.glob(os.path.join(AI, '*.jsonl')))
for fp in files:
    fn = os.path.basename(fp)
    m = re.match(r'第(\d+)章_', fn)
    if not m:
        raise SystemExit('unexpected filename ' + fn)
    chapter_from_file = int(m.group(1))
    for lineno, line in enumerate(io.open(fp, encoding='utf-8'), 1):
        line = line.strip()
        if not line:
            continue
        try:
            r = json.loads(line)
        except Exception as e:
            raise SystemExit(f'bad JSON {fn}:{lineno}: {e}')
        for field in ('id', 'chapter', 'priority', 'text'):
            if field not in r or r[field] in (None, ''):
                raise SystemExit(f'missing {field} in {fn}:{lineno}')
        if r['priority'] not in ('must', 'reading', 'reference'):
            raise SystemExit(f'bad priority in {fn}:{lineno}: {r["priority"]}')
        if int(r['chapter']) != chapter_from_file:
            raise SystemExit(f'chapter mismatch in {fn}:{lineno}: {r["chapter"]}')
        r['chapter'] = int(r['chapter'])
        entries.append(r)

ids = [r['id'] for r in entries]
if len(ids) != len(set(ids)):
    dup = [x for x, n in collections.Counter(ids).items() if n > 1]
    raise SystemExit('duplicate ids: ' + str(dup[:10]))

chapters = []
for ch in sorted(CHAPTER_TITLES):
    rows = [r for r in entries if r['chapter'] == ch]
    chapters.append({
        'chapter': ch,
        'title': CHAPTER_TITLES[ch],
        'key': ch in KEY_CHAPTERS,
        'defaultWeight': 3 if ch in KEY_CHAPTERS else 1,
        'entryCount': len(rows),
        'priorities': dict(collections.Counter(r['priority'] for r in rows)),
    })

template = {
    'name': '人文地理学标准题组模板 v1（可调）',
    'totalScore': 100,
    'timeLimit': 120,
    'typeCounts': {'choice': 10, 'judgment': 5, 'fill': 5, 'term': 4, 'concept': 2, 'essay': 1},
    'perScore': {'choice': 1.5, 'judgment': 1.5, 'fill': 1.5, 'term': 5, 'concept': 5, 'essay': 40},
}
assert abs(sum(template['typeCounts'][k] * template['perScore'][k] for k in template['typeCounts']) - 100) < 1e-9

# Essay themes follow the two user samples plus closely related national strategies.
# Web queries are run by the AI channel for each chosen essay theme before writing.
essay_themes = [
    {
        'id': 'food-security',
        'title': '粮食安全战略与“大食物观”',
        'chapters': [5, 11],
        'searchQuery': 'site:gov.cn 粮食安全 大食物观 2025 政策',
        'focus': '运用教材中世界农业生产分布、农业景观和农业区位论的知识，结合第11章尺度、领域与地缘视角，论述我国农业生产布局的优化方向，并结合实例说明。',
    },
    {
        'id': 'dual-carbon',
        'title': '“双碳”目标与生态文明建设',
        'chapters': [2, 11],
        'searchQuery': 'site:gov.cn 双碳 目标 生态文明建设 2025 政策',
        'focus': '运用教材中文化生态学、人地关系协调论等环境问题的人文地理视角，结合第11章尺度政治与领域视角，论述环境问题的产生机制与人文地理学解决方案，并举例说明。',
    },
    {
        'id': 'rural-revitalization',
        'title': '乡村振兴战略与城乡融合发展',
        'chapters': [7, 11],
        'searchQuery': 'site:gov.cn 乡村振兴战略 城乡融合发展 2025 政策',
        'focus': '运用教材中城乡融合的四个阶段、聚落与城市发展理论，结合第11章尺度政治与地方政治视角，论述城乡融合发展的机制与路径，并结合实例说明。',
    },
    {
        'id': 'new-urbanization',
        'title': '新型城镇化战略',
        'chapters': [7, 11],
        'searchQuery': 'site:gov.cn 新型城镇化战略 2025 政策',
        'focus': '运用教材中城市发展动力、城市内部空间结构与城市群理论，结合第11章城市政治与尺度视角，论述我国新型城镇化的推进方向，并结合实例说明。',
    },
    {
        'id': 'regional-coordination',
        'title': '区域协调发展战略',
        'chapters': [4, 6, 7, 11],
        'searchQuery': 'site:gov.cn 区域协调发展战略 2025 政策',
        'focus': '运用教材中人口与区域发展、工业区位、城市体系与区域空间结构的知识，结合第11章尺度、领域和边界视角，论述区域协调发展的机制与路径，并举例说明。',
    },
    {
        'id': 'ageing',
        'title': '积极应对人口老龄化国家战略',
        'chapters': [4, 11],
        'searchQuery': 'site:gov.cn 积极应对人口老龄化 国家战略 2025 政策',
        'focus': '运用教材中人口结构变化及其区域影响的知识，结合第11章地方政治与尺度视角，论述人口老龄化的区域影响及应对路径，并举例说明。',
    },
    {
        'id': 'belt-and-road',
        'title': '共建“一带一路”倡议与人类命运共同体',
        'chapters': [6, 7, 11],
        'searchQuery': 'site:gov.cn 共建一带一路 人类命运共同体 2025 政策',
        'focus': '运用教材中工业区位、城市体系与区域发展知识，结合第11章地缘政治、领域和边界视角，论述共建“一带一路”的空间影响与治理意义，并举例说明。',
    },
]

manifest = {
    'id': 'human-geography-v1',
    'title': '人文地理学（第三版）· 用户知识库',
    'shortTitle': '人文地理学',
    'description': '用户制作的《人文地理学（第三版）》复习知识库：11 章 490 条知识锚点，配套出题原则与标准题组模板 v1。',
    'version': '2026-12-26',
    'source': '人文地理学_复习/AI版（用户制作）',
    'entryCount': len(entries),
    'entriesByChapter': {str(c['chapter']): c['entryCount'] for c in chapters},
    'priorities': dict(collections.Counter(r['priority'] for r in entries)),
    'keyChapters': KEY_CHAPTERS,
    'otherChapters': OTHER_CHAPTERS,
    'chapters': chapters,
    'template': template,
    'templateId': 'human-geography-v1',
    'principles': '出题原则_用户提供_v1.md',
    'templateFile': '标准题组模板_v1.md',
    'scopeFile': '00_范围与进度.md',
    'priorityWeights': {'must': 9, 'reading': 2, 'reference': 1},
    'mustMinRatio': 0.75,
    'curatedPoolFile': 'curated_pool.json',
    'curatedMinRatio': 0.5,
    'chapterGroupWeights': {'key': 3, 'other': 1},
    'essayReferenceChapters': [11],
    'essayThemes': essay_themes,
    'typeOrder': ['choice', 'judgment', 'fill', 'term', 'concept', 'essay'],
    'typeLabels': {
        'choice': '选择题', 'judgment': '判断题', 'fill': '填空题',
        'term': '名词解释', 'concept': '概念陈述', 'essay': '论述题',
    },
}

with io.open(os.path.join(KB, 'manifest.json'), 'w', encoding='utf-8', newline='\n') as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
    f.write('\n')

# Browser bundle: used by the app for builder metadata and for showing the exact
# knowledge anchors behind each question during review (works offline, file://).
by_chapter = {}
for r in entries:
    by_chapter.setdefault(str(r['chapter']), []).append(r)
for rows in by_chapter.values():
    rows.sort(key=lambda r: r['id'])

bundle_meta = {
    'id': manifest['id'], 'title': manifest['title'], 'shortTitle': manifest['shortTitle'],
    'description': manifest['description'], 'source': manifest['source'], 'version': manifest['version'],
    'entryCount': len(entries), 'priorities': manifest['priorities'],
    'keyChapters': KEY_CHAPTERS, 'otherChapters': OTHER_CHAPTERS,
    'chapters': chapters, 'template': template, 'templateId': manifest['templateId'],
    'priorityWeights': manifest['priorityWeights'],
    'mustMinRatio': manifest['mustMinRatio'],
    'chapterGroupWeights': manifest['chapterGroupWeights'],
    'essayReferenceChapters': manifest['essayReferenceChapters'],
    'essayThemes': essay_themes,
    'typeOrder': manifest['typeOrder'], 'typeLabels': manifest['typeLabels'],
    'principlesFile': manifest['principles'], 'templateFile': manifest['templateFile'],
    'scopeFile': manifest['scopeFile'],
    'essayTopics': [{'id': t['id'], 'title': t['title'], 'chapters': t['chapters']} for t in essay_themes],
}
curated_pool_path = os.path.join(KB, 'curated_pool.json')
if os.path.exists(curated_pool_path):
    curated_pool_data = json.load(io.open(curated_pool_path, encoding='utf-8'))
    bundle_meta['curatedPool'] = {
        'id': curated_pool_data.get('id', 'curated-pool'),
        'title': curated_pool_data.get('title', '用户筛选题库'),
        'version': curated_pool_data.get('version', ''),
        'count': len(curated_pool_data.get('questions', [])),
        'minRatio': manifest.get('curatedMinRatio', 0.5),
        'file': manifest.get('curatedPoolFile', 'curated_pool.json'),
    }
bundle = {'meta': bundle_meta, 'entries': entries}
principles_text = io.open(os.path.join(KB, manifest['principles']), encoding='utf-8').read()
template_text = io.open(os.path.join(KB, manifest['templateFile']), encoding='utf-8').read()
scope_text = io.open(os.path.join(KB, manifest['scopeFile']), encoding='utf-8').read()
client_library = {
    'id': manifest['id'], 'folder': 'human-geography', 'title': manifest['title'],
    'shortTitle': manifest['shortTitle'], 'version': manifest['version'], 'description': manifest['description'],
    'source': manifest['source'], 'valid': True, 'errors': [], 'warnings': [], 'isDefault': True,
    'guidelines': {
        'principlesFile': manifest['principles'], 'templateFile': manifest['templateFile'],
        'scopeFile': manifest['scopeFile'], 'principles': principles_text,
        'template': template_text, 'scope': scope_text,
    },
}
if 'curatedPool' in bundle_meta:
    client_library['curatedCount'] = bundle_meta['curatedPool']['count']
with io.open(OUT_JS, 'w', encoding='utf-8', newline='\n') as f:
    f.write('/* Auto-generated from knowledge/libraries/human-geography — user-authored knowledge base. */\n')
    f.write('window.HUMAN_GEO_KB = ' + json.dumps(bundle, ensure_ascii=False, separators=(',', ':')) + ';\n')
    f.write('(function(){var __lib=' + json.dumps(client_library, ensure_ascii=False, separators=(',', ':')) + ';'
            '__lib.entries=window.HUMAN_GEO_KB.entries;__lib.meta=window.HUMAN_GEO_KB.meta;window.KB_LIBRARIES=[__lib];})();\n')

print('synced entries', len(entries), 'chapters', len(chapters), 'essay themes', len(essay_themes))
print('manifest', os.path.getsize(os.path.join(KB, 'manifest.json')), 'browser-bundle', os.path.getsize(OUT_JS))
print('priorities', manifest['priorities'])
