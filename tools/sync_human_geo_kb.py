"""Build manifest counts + browser bundle from the human-geography knowledge base.

v2.12.0: manifest.json is the source of truth for chapter titles, exam modes,
essay themes and authoring docs. This script validates the JSONL anchors,
recomputes counts/priorities, preserves all authored manifest fields, and emits
the offline bundle used by the app (js/human-geo-kb.js).
"""
import os
import re
import json
import io
import glob
import collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KB = os.path.join(ROOT, 'knowledge', 'libraries', 'human-geography')
AI = os.path.join(KB, 'AI版')
OUT_JS = os.path.join(ROOT, 'js', 'human-geo-kb.js')


def read_json(path):
    with io.open(path, encoding='utf-8-sig') as f:
        return json.load(f)


def main():
    manifest = read_json(os.path.join(KB, 'manifest.json'))
    entries = []
    files = sorted(glob.glob(os.path.join(AI, '*.jsonl')))
    for fp in files:
        fn = os.path.basename(fp)
        m = re.match(r'第(\d+)章_', fn)
        if not m:
            raise SystemExit('unexpected filename ' + fn)
        chapter_from_file = int(m.group(1))
        for lineno, line in enumerate(io.open(fp, encoding='utf-8-sig'), 1):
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

    manifest.setdefault('chapters', [])
    by_num = {int(c['chapter']): c for c in manifest['chapters']}
    for ch in sorted(set(r['chapter'] for r in entries) | set(by_num)):
        rows = [r for r in entries if r['chapter'] == ch]
        if ch not in by_num:
            c = {'chapter': ch, 'title': f'第 {ch} 章', 'key': False, 'defaultWeight': 1}
            manifest['chapters'].append(c)
            by_num[ch] = c
        c = by_num[ch]
        c['chapter'] = ch
        c['entryCount'] = len(rows)
        c['priorities'] = dict(collections.Counter(r['priority'] for r in rows))
    manifest['chapters'].sort(key=lambda c: int(c['chapter']))

    all_chapters = [int(c['chapter']) for c in manifest['chapters']]
    key_chapters = [int(n) for n in manifest.get('keyChapters', []) if int(n) in all_chapters]
    other_chapters = [int(n) for n in manifest.get('otherChapters', []) if int(n) in all_chapters]
    manifest['keyChapters'] = key_chapters
    manifest['otherChapters'] = other_chapters
    manifest['entryCount'] = len(entries)
    manifest['entriesByChapter'] = {str(c['chapter']): c['entryCount'] for c in manifest['chapters']}
    manifest['priorities'] = dict(collections.Counter(r['priority'] for r in entries))

    with io.open(os.path.join(KB, 'manifest.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
        f.write('\n')

    # Browser bundle: used by the app for builder metadata and for showing the
    # exact knowledge anchors behind each question during review (works offline).
    by_chapter = {}
    for r in entries:
        by_chapter.setdefault(str(r['chapter']), []).append(r)
    for rows in by_chapter.values():
        rows.sort(key=lambda r: r['id'])

    curated_pool_data = None
    curated_path = os.path.join(KB, manifest.get('curatedPoolFile', 'curated_pool.json'))
    if os.path.exists(curated_path):
        curated_pool_data = read_json(curated_path)

    reference_qa = None
    if manifest.get('referenceQaFile'):
        rqpath = os.path.join(KB, manifest['referenceQaFile'])
        if os.path.exists(rqpath):
            raw = read_json(rqpath)
            items = raw if isinstance(raw, list) else raw.get('items', raw.get('questions', []))
            reference_qa = {
                'file': manifest['referenceQaFile'],
                'count': len(items),
                'chapters': sorted(set(int(x.get('chapter', 0)) for x in items if x.get('chapter'))),
            }

    bundle_meta = {
        'id': manifest['id'], 'title': manifest['title'], 'shortTitle': manifest['shortTitle'],
        'description': manifest.get('description', ''), 'source': manifest.get('source', ''),
        'version': manifest.get('version', ''), 'entryCount': len(entries),
        'priorities': manifest['priorities'], 'keyChapters': key_chapters, 'otherChapters': other_chapters,
        'chapters': manifest['chapters'], 'template': manifest['template'], 'templateId': manifest.get('templateId', manifest['id']),
        'priorityWeights': manifest.get('priorityWeights', {}), 'mustMinRatio': manifest.get('mustMinRatio', 0),
        'curatedMinRatio': manifest.get('curatedMinRatio', 0.5), 'curatedMixRatio': manifest.get('curatedMixRatio', 0.5),
        'chapterGroupWeights': manifest.get('chapterGroupWeights', {}),
        'essayReferenceChapters': manifest.get('essayReferenceChapters', []),
        'essayThemes': manifest.get('essayThemes', []),
        'typeOrder': manifest.get('typeOrder', []), 'typeLabels': manifest.get('typeLabels', {}),
        'examModes': manifest.get('examModes', []), 'defaultExamMode': manifest.get('defaultExamMode', 'final'),
        'examModeGuides': [
            {'id': m.get('id'), 'file': m.get('guidelineFile', '')} for m in manifest.get('examModes', [])
            if m.get('guidelineFile')
        ],
        'referenceQa': reference_qa,
        'principlesFile': manifest.get('principles', ''), 'templateFile': manifest.get('templateFile', ''),
        'scopeFile': manifest.get('scopeFile', ''),
        'essayTopics': [{'id': t['id'], 'title': t['title'], 'chapters': t['chapters']} for t in manifest.get('essayThemes', [])],
    }
    if curated_pool_data:
        bundle_meta['curatedPool'] = {
            'id': curated_pool_data.get('id', 'curated-pool'),
            'title': curated_pool_data.get('title', '用户筛选题库'),
            'version': curated_pool_data.get('version', ''),
            'count': len(curated_pool_data.get('questions', [])),
            'minRatio': manifest.get('curatedMinRatio', 0.5),
            'file': manifest.get('curatedPoolFile', 'curated_pool.json'),
        }
    bundle = {'meta': bundle_meta, 'entries': entries}
    principles_text = io.open(os.path.join(KB, manifest['principles']), encoding='utf-8').read() if manifest.get('principles') else ''
    template_text = io.open(os.path.join(KB, manifest['templateFile']), encoding='utf-8').read() if manifest.get('templateFile') else ''
    scope_text = io.open(os.path.join(KB, manifest['scopeFile']), encoding='utf-8').read() if manifest.get('scopeFile') else ''
    client_library = {
        'id': manifest['id'], 'folder': 'human-geography', 'title': manifest['title'],
        'shortTitle': manifest['shortTitle'], 'version': manifest.get('version', ''), 'description': manifest.get('description', ''),
        'source': manifest.get('source', ''), 'valid': True, 'errors': [], 'warnings': [], 'isDefault': True,
        'guidelines': {
            'principlesFile': manifest.get('principles', ''), 'templateFile': manifest.get('templateFile', ''),
            'scopeFile': manifest.get('scopeFile', ''), 'principles': principles_text,
            'template': template_text, 'scope': scope_text,
        },
    }
    if curated_pool_data:
        client_library['curatedCount'] = len(curated_pool_data.get('questions', []))
    with io.open(OUT_JS, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* Auto-generated from knowledge/libraries/human-geography — user-authored knowledge base. */\n')
        f.write('window.HUMAN_GEO_KB = ' + json.dumps(bundle, ensure_ascii=False, separators=(',', ':')) + ';\n')
        f.write('(function(){var __lib=' + json.dumps(client_library, ensure_ascii=False, separators=(',', ':')) + ';'
                '__lib.entries=window.HUMAN_GEO_KB.entries;__lib.meta=window.HUMAN_GEO_KB.meta;window.KB_LIBRARIES=[__lib];})();\n')

    print('synced entries', len(entries), 'chapters', len(manifest['chapters']), 'essay themes', len(manifest.get('essayThemes', [])))
    print('manifest', os.path.getsize(os.path.join(KB, 'manifest.json')), 'browser-bundle', os.path.getsize(OUT_JS))
    print('priorities', manifest['priorities'], 'examModes', [m.get('id') for m in manifest.get('examModes', [])])


if __name__ == '__main__':
    main()
