/** Generate candidate papers for user review (does NOT write into knowledge/libraries).
 *
 * Usage: node tools/generate_candidate_sets.mjs [totalSets]
 * Output: review/geography_5sets/set-NN.json (raw API response) and progress.
 * Existing sets are loaded first; already-used primary anchors of non-essay
 * questions are sent as excludeAnchorIds so candidate sets are more diverse.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT = path.join(ROOT, 'review', 'geography_5sets');
const TOKEN = fs.readFileSync(path.join(ROOT, 'ai-channel', 'token.txt'), 'utf8').trim();
const BASE = process.env.MY_GEO_AI_URL || 'http://127.0.0.1:17890';
const TOTAL = Math.max(1, Number(process.argv[2] || 5));
const TYPE_ORDER = ['choice', 'judgment', 'fill', 'term', 'concept', 'essay'];

fs.mkdirSync(OUT, { recursive: true });
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'knowledge', 'libraries', 'human-geography', 'manifest.json'), 'utf8'));
const sets = [];
for (let n = 1; n <= TOTAL; n++) {
  const fp = path.join(OUT, 'set-' + String(n).padStart(2, '0') + '.json');
  if (fs.existsSync(fp)) sets.push(JSON.parse(fs.readFileSync(fp, 'utf8')));
  else sets.push(null);
}
const usedPrimary = new Set();
for (const st of sets) {
  if (!st || !st.paper) continue;
  for (const q of st.paper.questions) if (q.type !== 'essay' && q.reference_ids && q.reference_ids[0]) usedPrimary.add(q.reference_ids[0]);
}

for (let n = 1; n <= TOTAL; n++) {
  if (sets[n - 1]) { console.log('set', n, 'exists'); continue; }
  const body = {
    libraryId: manifest.id,
    typeCounts: manifest.template.typeCounts,
    perScore: manifest.template.perScore,
    timeLimit: manifest.template.timeLimit,
    chapterWeights: manifest.chapters.map(c => c.defaultWeight),
    priorityWeights: manifest.priorityWeights || { must: 3, reading: 2, reference: 1 },
    mustMinRatio: manifest.mustMinRatio != null ? manifest.mustMinRatio : 0.75,
    excludeAnchorIds: Array.from(usedPrimary),
  };
  const t0 = Date.now();
  const res = await fetch(BASE + '/api/generate-paper', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Geo-AI-Token': TOKEN },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch (_) { data = { ok: false, error: { code: 'BAD_RESPONSE', message: text.slice(0, 1000) } }; }
  if (!res.ok || !data.ok) {
    console.error('set', n, 'FAILED', res.status, JSON.stringify(data && data.error || data).slice(0, 1500));
    process.exit(1);
  }
  data._request = { ...body };
  const fp = path.join(OUT, 'set-' + String(n).padStart(2, '0') + '.json');
  fs.writeFileSync(fp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  sets[n - 1] = data;
  for (const q of data.paper.questions) if (q.type !== 'essay' && q.reference_ids && q.reference_ids[0]) usedPrimary.add(q.reference_ids[0]);
  const counts = {};
  for (const q of data.paper.questions) counts[q.type] = (counts[q.type] || 0) + 1;
  console.log('set', n, 'ok', ((Date.now() - t0) / 1000).toFixed(1) + 's', JSON.stringify(counts), 'excluded', body.excludeAnchorIds.length);
}
console.log('done', sets.filter(Boolean).length, 'sets in', OUT);
