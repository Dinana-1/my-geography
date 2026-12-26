"""Build the user-approved curated question pool (non-essay questions only).

Source: review/geography_5sets/set-01..05.json (v2, 2026-12-26, 必背>=75%).
Output: knowledge/libraries/human-geography/curated_pool.json
The file is .json (not .jsonl) so the knowledge-anchor scanner never treats
these questions as new anchors.
"""
import io
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SET_DIR = ROOT / 'review' / 'geography_5sets'
OUT = ROOT / 'knowledge' / 'libraries' / 'human-geography' / 'curated_pool.json'
TYPES = ['choice', 'judgment', 'fill', 'term', 'concept']


def main():
    questions = []
    by_candidate = {}
    source_sets = []
    for si in range(1, 6):
        p = SET_DIR / f'set-{si:02d}.json'
        if not p.exists():
            raise SystemExit(f'missing {p}')
        data = json.load(io.open(p, encoding='utf-8'))
        source_sets.append({'set': si, 'file': str(p.relative_to(ROOT)), 'title': data['paper'].get('title', '')})
        for qi, q in enumerate(data['paper']['questions'], 1):
            if q['type'] == 'essay':
                continue
            cid = f'C{si:02d}-{qi:02d}'
            if cid in by_candidate:
                raise SystemExit(f'duplicate candidate id {cid}')
            item = {
                'candidate_id': cid,
                'source_set': si,
                'source_index': qi,
                'source_question_id': q.get('question_id', ''),
                'type': q['type'],
                'chapter': q['chapter'],
                'chapter_title': q.get('chapter_title', ''),
                'topic': q.get('topic', ''),
                'stem': q['stem'],
                'question': q.get('question', q['stem']),
                'options': q.get('options', []),
                'answer': q.get('answer'),
                'blanks': q.get('blanks', []),
                'gradingCriteria': q.get('gradingCriteria', []),
                'requirements': q.get('requirements', ''),
                'explain': q.get('explain', ''),
                'reference_ids': q.get('reference_ids', []),
                'primary_priority': q.get('primary_priority', ''),
                'score': q.get('score', 0),
                'points': q.get('points', q.get('score', 0)),
            }
            # The candidate id doubles as the stable public id; the original
            # question_id stays on source_question_id for traceability.
            item['question_id'] = f'CUR-{cid}'
            by_candidate[cid] = item
            questions.append(item)

    counts = Counter(q['type'] for q in questions)
    priorities = Counter(q['primary_priority'] for q in questions)
    # Keep template order (choice, judgment, fill, term, concept, then by
    # candidate id) so a curated paper reads in the familiar section order.
    order = {t: i for i, t in enumerate(TYPES)}
    questions.sort(key=lambda q: (order[q['type']], q['candidate_id']))

    pool = {
        'id': 'human-geography-curated-v1',
        'title': '人文地理学 · 用户筛选题库（5 套候选稿 v2）',
        'version': '2026-12-26',
        'approvedAt': '2026-12-26',
        'approvalNote': '用户确认：“就这样吧，存进去吧，这样也可以节约生成题目的时间”',
        'sourceLibraryId': 'human-geography-v1',
        'sourceReview': 'review/人文地理学_5套候选套题_审题稿_v2_必背75.docx',
        'sourceSets': source_sets,
        'questionCount': len(questions),
        'counts': {t: counts.get(t, 0) for t in TYPES},
        'priorityCounts': dict(priorities),
        'mustCount': priorities.get('must', 0),
        'mustScore': round(sum(q['score'] for q in questions if q['primary_priority'] == 'must'), 2),
        'totalScore': round(sum(q['score'] for q in questions), 2),
        'essayPolicy': '论述题不在精选池内；每次生成仍须联网核验真实国家战略后现场命题。',
        'reuse': {
            'minRatio': 0.5,
            'nativeQuestionCount': len(questions),
            'defaultUse': '优先全量复用（按题型库存）；不足时至少 50% 非论述题来自本池，其余现场生成。',
        },
        'questions': questions,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with io.open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(pool, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print('WROTE', OUT, 'questions', len(questions), 'counts', dict(counts), 'must', priorities.get('must', 0))


if __name__ == '__main__':
    main()
