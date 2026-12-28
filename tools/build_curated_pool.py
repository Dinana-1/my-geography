"""Validate the current practice-PDF curated pool against the human geography anchors.

The old five-set candidate builder was retired on 2026-12-28 (user asked to delete
the old five sets). The active pool is curated_pool.json, built from the user's
《人文地理学》练习题及答案【10页】 PDF (118 questions; see review/v2.12_题库重构/).
This tool is read-only unless --rewrite-metadata is passed; it never recreates
the pool from old files.
"""
import json
import collections
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KB = ROOT / 'knowledge' / 'libraries' / 'human-geography'
POOL = KB / 'curated_pool.json'
AI = KB / 'AI版'
TYPES = ['choice', 'judgment', 'fill', 'term', 'concept']


def main():
    entries = []
    for fp in sorted(AI.glob('*.jsonl')):
        for lineno, line in enumerate(fp.read_text(encoding='utf-8').splitlines(), 1):
            if line.strip():
                entries.append(json.loads(line))
    by_id = {r['id']: r for r in entries}
    pool = json.loads(POOL.read_text(encoding='utf-8-sig'))
    qs = pool['questions']
    assert len(qs) == 118, f'expected 118 questions, got {len(qs)}'
    assert len({q['question_id'] for q in qs}) == len(qs), 'duplicate question_id'
    for q in qs:
        assert q['type'] in TYPES, q['question_id']
        assert q.get('reference_ids') and all(r in by_id for r in q['reference_ids']), q['question_id']
        if q['type'] == 'choice':
            assert len(q.get('options', [])) == 4 and isinstance(q.get('answer'), int) and 0 <= q['answer'] < 4, q['question_id']
        if q['type'] == 'fill':
            assert q.get('blanks') and all(b.get('answers') for b in q['blanks']), q['question_id']
        if q['type'] in ('term', 'concept'):
            assert q.get('gradingCriteria'), q['question_id']
    counts = collections.Counter(q['type'] for q in qs)
    refs = {r for q in qs for r in q['reference_ids']}
    print('POOL OK:', len(qs), dict(counts), 'distinct anchors', len(refs), 'unmapped', sum(not q.get('reference_ids') for q in qs))
    print('totalScore (placeholder per-question sum):', round(sum(q.get('score', 0) for q in qs), 1))


if __name__ == '__main__':
    main()
