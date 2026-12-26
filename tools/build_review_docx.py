"""Build the editable Word review draft for the five candidate papers.

Reads review/geography_5sets/set-01..05.json and the Human Geography KB.
Writes the docx only; it never touches knowledge/libraries.
"""
import io
import json
import os
import re
from collections import Counter
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING, WD_COLOR_INDEX
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(__file__).resolve().parent.parent
SET_DIR = ROOT / 'review' / 'geography_5sets'
KB_DIR = ROOT / 'knowledge' / 'libraries' / 'human-geography'
OUT = ROOT / 'review' / '人文地理学_5套候选套题_审题稿_v2_必背75.docx'

FONT = 'Microsoft YaHei'
FONT_MONO = 'Consolas'
C_BLUE = RGBColor(0x1F, 0x4E, 0x79)
C_BLUE2 = RGBColor(0x2E, 0x75, 0xB6)
C_GREEN = RGBColor(0x1E, 0x6B, 0x36)
C_ORANGE = RGBColor(0xA6, 0x5A, 0x12)
C_GREY = RGBColor(0x59, 0x59, 0x59)
C_LIGHTGREY = RGBColor(0x75, 0x75, 0x75)
C_RED = RGBColor(0x9C, 0x1C, 0x1C)

TYPE_LABEL = {'choice': '选择题', 'judgment': '判断题', 'fill': '填空题', 'term': '名词解释',
              'concept': '概念陈述', 'essay': '论述题'}
TYPE_GROUP = {'choice': 'A 类 客观题', 'judgment': 'A 类 客观题', 'fill': 'A 类 客观题',
              'term': 'B 类 主观题', 'concept': 'B 类 主观题', 'essay': 'C 类 论述题'}
PRIO_LABEL = {'must': '必背', 'reading': '必读', 'reference': '参考'}
TYPE_ORDER = ['choice', 'judgment', 'fill', 'term', 'concept', 'essay']
GROUP_HEADING = {
    'choice': '一、选择题（10 题 × 1.5 分 = 15 分）',
    'judgment': '二、判断题（5 题 × 1.5 分 = 7.5 分）',
    'fill': '三、填空题（5 题 × 1.5 分 = 7.5 分）',
    'term': '四、名词解释（4 题 × 5 分 = 20 分）',
    'concept': '五、概念陈述（2 题 × 5 分 = 10 分）',
    'essay': '六、论述题（1 题 × 40 分 = 40 分）',
}


def read_kb():
    entries = []
    for p in sorted((KB_DIR / 'AI版').glob('*.jsonl')):
        for line in io.open(p, encoding='utf-8'):
            line = line.strip()
            if line:
                entries.append(json.loads(line))
    return {e['id']: e for e in entries}


def set_east_asia(run, name=FONT):
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.find(qn('w:rFonts'))
    if rfonts is None:
        rfonts = OxmlElement('w:rFonts')
        rpr.insert(0, rfonts)
    rfonts.set(qn('w:ascii'), name)
    rfonts.set(qn('w:hAnsi'), name)
    rfonts.set(qn('w:eastAsia'), name)


def fmt_run(run, size=10.5, bold=False, color=None, italic=False, font=FONT):
    run.font.name = font
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    if color is not None:
        run.font.color.rgb = color
    set_east_asia(run, font)


def add_run(p, text, size=10.5, bold=False, color=None, italic=False, font=FONT):
    r = p.add_run(text)
    fmt_run(r, size=size, bold=bold, color=color, italic=italic, font=font)
    return r


def para(doc, text='', size=10.5, bold=False, color=None, align=None, before=0, after=2,
         line=1.15, left=None, first=None):
    p = doc.add_paragraph()
    if text:
        add_run(p, text, size=size, bold=bold, color=color)
    pf = p.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = line
    if align is not None:
        p.alignment = align
    if left is not None:
        pf.left_indent = Cm(left)
    if first is not None:
        pf.first_line_indent = Cm(first)
    return p


def shade(el_pr, fill):
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    el_pr.append(shd)


def shade_paragraph(p, fill):
    pPr = p._p.get_or_add_pPr()
    shade(pPr, fill)


def shade_cell(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shade(tcPr, fill)


def set_cell_text(cell, text, size=9, bold=False, color=None, align=None):
    cell.text = ''
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after = Pt(1)
    p.paragraph_format.line_spacing = 1.05
    if align is not None:
        p.alignment = align
    add_run(p, text, size=size, bold=bold, color=color)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def add_bottom_rule(p, color='B7C9B0', size='6'):
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), size)
    bottom.set(qn('w:space'), '2')
    bottom.set(qn('w:color'), color)
    pBdr.append(bottom)
    pPr.append(pBdr)


def add_page_field(p):
    fld1 = OxmlElement('w:fldChar'); fld1.set(qn('w:fldCharType'), 'begin')
    instr = OxmlElement('w:instrText'); instr.set(qn('xml:space'), 'preserve'); instr.text = ' PAGE '
    fld2 = OxmlElement('w:fldChar'); fld2.set(qn('w:fldCharType'), 'end')
    r = p.add_run(); fmt_run(r, size=8.5, color=C_GREY); r._r.append(fld1); r._r.append(instr); r._r.append(fld2)


def heading(doc, text, level=1, page_break=False):
    p = doc.add_paragraph(style=f'Heading {level}')
    p.paragraph_format.keep_with_next = True
    if page_break:
        p.paragraph_format.page_break_before = True
    if level == 1:
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(7)
        add_run(p, text, size=18, bold=True, color=C_BLUE)
    elif level == 2:
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(4)
        add_run(p, text, size=13, bold=True, color=C_BLUE2)
    else:
        p.paragraph_format.space_before = Pt(8)
        p.paragraph_format.space_after = Pt(3)
        add_run(p, text, size=11, bold=True, color=C_BLUE)
    return p


def bullet(doc, text, size=10.5, after=3, mark='• ', color=None, left=0.55, first=-0.4):
    p = doc.add_paragraph()
    add_run(p, mark, size=size, bold=True, color=color or C_BLUE2)
    add_run(p, text, size=size, color=color)
    pf = p.paragraph_format
    pf.left_indent = Cm(left)
    pf.first_line_indent = Cm(first)
    pf.space_before = Pt(0)
    pf.space_after = Pt(after)
    pf.line_spacing = 1.15
    return p


def labeled(doc, label, text, size=10.5, color=None, bold_label=True, after=2, left=None):
    p = doc.add_paragraph()
    add_run(p, label, size=size, bold=bold_label, color=color or C_BLUE)
    add_run(p, text, size=size, color=color)
    pf = p.paragraph_format
    pf.space_before = Pt(0)
    pf.space_after = Pt(after)
    pf.line_spacing = 1.15
    if left is not None:
        pf.left_indent = Cm(left)
    return p


def answer_text(q):
    t = q['type']
    if t == 'choice':
        idx = q.get('answer', 0)
        opts = q.get('options', [])
        return chr(65 + idx) + ('．' + opts[idx] if 0 <= idx < len(opts) else '')
    if t == 'judgment':
        return '正确' if q.get('answer') == 0 else '错误'
    if t == 'fill':
        parts = []
        for i, b in enumerate(q.get('blanks', []), 1):
            ans = b.get('answers', [])
            if not ans:
                continue
            if len(ans) == 1:
                parts.append(f'第{i}空：{ans[0]}')
            else:
                parts.append(f'第{i}空：{ans[0]}（可接受：{"；".join(ans[1:])}）')
        return '；'.join(parts) or '（无）'
    return ''


def clean_requirement(text):
    return re.sub(r'^\s*(?:答题要求|要求)\s*[：:]\s*', '', str(text or ''))


def add_question(doc, kb, set_no, idx, q):
    cid = f'C{set_no:02d}-{idx:02d}'
    t = q['type']
    is_essay = t == 'essay'
    start_idx = len(doc.paragraphs)
    # Candidate headline (shaded).
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(9)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    p.paragraph_format.left_indent = Cm(0.0)
    add_run(p, cid, size=11, bold=True, color=C_BLUE)
    add_run(p, f'　{TYPE_LABEL[t]}　{q.get("score", "")} 分', size=10.5, bold=True, color=C_BLUE)
    if is_essay:
        add_run(p, '　【论述题｜不进入精选池】', size=9.5, bold=True, color=C_ORANGE)
    add_run(p, '　｜　审核：', size=9.5, color=C_GREY)
    add_run(p, '保留', size=10, bold=True, color=C_GREEN)
    shade_paragraph(p, 'E8F1E4' if not is_essay else 'F6EEDF')

    # Compact metadata.
    chapter = f'第{q.get("chapter")}章' + (f' {q.get("chapter_title")}' if q.get('chapter_title') else '')
    prio = PRIO_LABEL.get(q.get('primary_priority'), q.get('primary_priority') or '')
    meta = f'{chapter}　｜　主锚点 {q.get("reference_ids", [""])[0]}（{prio}）'
    para(doc, meta, size=8.5, color=C_LIGHTGREY, after=0, left=0.0)
    meta2 = '考点：' + str(q.get('topic') or '') + f'　｜　原始ID：{q.get("question_id", "")}'
    para(doc, meta2, size=8.5, color=C_LIGHTGREY, after=3, left=0.0)

    # Stem.
    labeled(doc, '题干：', q.get('stem', ''), size=10.5, color=RGBColor(0, 0, 0), after=2)

    if t == 'choice':
        for oi, opt in enumerate(q.get('options', [])):
            op = doc.add_paragraph()
            pf = op.paragraph_format
            pf.left_indent = Cm(0.75)
            pf.first_line_indent = Cm(-0.45)
            pf.space_before = Pt(0)
            pf.space_after = Pt(0)
            pf.line_spacing = 1.1
            add_run(op, chr(65 + oi) + '．', size=10, bold=True, color=C_BLUE)
            add_run(op, str(opt), size=10, color=RGBColor(0, 0, 0))
        labeled(doc, '答案：', answer_text(q), size=10.5, bold_label=True, color=RGBColor(0, 0, 0), after=2)
    elif t == 'judgment':
        labeled(doc, '答案：', answer_text(q), size=10.5, bold_label=True, color=RGBColor(0, 0, 0), after=2)
    elif t == 'fill':
        labeled(doc, '答案：', answer_text(q), size=10.5, bold_label=True, color=RGBColor(0, 0, 0), after=2)
        # 仅展示答案而非 AI hint；占位提示不会出现在试卷。
    elif t in ('term', 'concept'):
        crit = q.get('gradingCriteria', [])
        if crit:
            labeled(doc, '作答提示：', f'可从 {len(crit)} 个方面作答。', size=9.5, color=C_GREEN, after=2)
        if q.get('requirements'):
            labeled(doc, '答题要求：', clean_requirement(q['requirements']), size=9.5, color=C_GREY, after=2)
        if crit:
            lp = para(doc, '评分要点：', size=9.5, bold=True, color=C_BLUE, after=1)
            for i, c in enumerate(crit, 1):
                cp = doc.add_paragraph()
                cp.paragraph_format.left_indent = Cm(0.75)
                cp.paragraph_format.first_line_indent = Cm(-0.4)
                cp.paragraph_format.space_before = Pt(0)
                cp.paragraph_format.space_after = Pt(1)
                cp.paragraph_format.line_spacing = 1.1
                add_run(cp, f'{i}．', size=9.5, bold=True, color=C_BLUE)
                add_run(cp, c, size=9.5, color=RGBColor(0, 0, 0))
    elif is_essay:
        if q.get('theme_title'):
            labeled(doc, '主题：', q['theme_title'], size=9.5, color=C_GREY, after=2)
        if q.get('requirements'):
            labeled(doc, '答题要求：', clean_requirement(q['requirements']), size=9.5, color=C_GREY, after=2)
        crit = q.get('gradingCriteria', [])
        if crit:
            para(doc, '评分要点：', size=9.5, bold=True, color=C_BLUE, after=1)
            for i, c in enumerate(crit, 1):
                cp = doc.add_paragraph()
                cp.paragraph_format.left_indent = Cm(0.75)
                cp.paragraph_format.first_line_indent = Cm(-0.4)
                cp.paragraph_format.space_before = Pt(0)
                cp.paragraph_format.space_after = Pt(1)
                cp.paragraph_format.line_spacing = 1.1
                add_run(cp, f'{i}．', size=9.5, bold=True, color=C_BLUE)
                add_run(cp, c, size=9.5, color=RGBColor(0, 0, 0))
        if q.get('web_sources'):
            para(doc, '联网核验来源：', size=9, bold=True, color=C_BLUE, before=3, after=1)
            for wi, ws in enumerate(q['web_sources'][:4], 1):
                wp = doc.add_paragraph()
                wp.paragraph_format.left_indent = Cm(0.6)
                wp.paragraph_format.first_line_indent = Cm(-0.35)
                wp.paragraph_format.space_before = Pt(0)
                wp.paragraph_format.space_after = Pt(0)
                add_run(wp, f'{wi}．', size=8.5, color=C_GREY)
                add_run(wp, (ws.get('title') or '来源') + '　' + (ws.get('url') or ''), size=8.5, color=C_GREY)

    split_after = len(doc.paragraphs)
    if q.get('explain'):
        labeled(doc, '解析：', q['explain'], size=9.2, color=C_GREY, after=2)

    # Knowledge-base anchor text (for non-essay; essay only ids + topics to keep it readable).
    refs = q.get('reference_ids', [])
    if is_essay:
        labeled(doc, '引用锚点：', '、'.join(refs), size=8.5, color=C_LIGHTGREY, after=2)
    elif refs:
        ep = para(doc, '知识库依据（锚点原文）：', size=8.8, bold=True, color=C_BLUE, before=2, after=1)
        for rid in refs:
            e = kb.get(rid)
            if not e:
                para(doc, f'[{rid}] （未找到条目）', size=8.5, color=C_RED, after=1, left=0.45)
                continue
            ap = doc.add_paragraph()
            ap.paragraph_format.left_indent = Cm(0.45)
            ap.paragraph_format.first_line_indent = Cm(-0.35)
            ap.paragraph_format.space_before = Pt(0)
            ap.paragraph_format.space_after = Pt(1)
            ap.paragraph_format.line_spacing = 1.08
            add_run(ap, f'[{rid}] {PRIO_LABEL.get(e.get("priority"), e.get("priority"))} · {e.get("topic", "")}：', size=8.5, bold=True, color=C_GREY)
            add_run(ap, e.get('text', ''), size=8.5, color=C_GREY)

    # Per-question note line (for optional reviewer comments, no blank gap).
    note = doc.add_paragraph()
    add_run(note, '修改/备注：', size=8.2, color=C_LIGHTGREY)
    add_bottom_rule(note, color='D5DFD2', size='4')
    note.paragraph_format.space_before = Pt(3)
    note.paragraph_format.space_after = Pt(1)
    note.paragraph_format.line_spacing = 1.0
    # Keep the stem/options/answer together (do not leave an orphan stem at
    # the page bottom). Let the explanation / anchor text flow to the next page
    # if needed, and never chain one question block to the next.
    # Exclude the last block paragraph (e.g. 答案 or the final criterion) so a
    # page break may fall between it and the explanation; all preceding
    # paragraphs are tied to it.
    keep_end = max(start_idx, split_after - 1)
    for p in doc.paragraphs[start_idx:keep_end]:
        p.paragraph_format.keep_with_next = True


def add_cover(doc, sets):
    must_stats = []
    for d in sets:
        qs = d['paper']['questions']
        ne = [q for q in qs if q['type'] != 'essay']
        mu = [q for q in ne if q['primary_priority'] == 'must']
        must_stats.append({
            'count': len(mu), 'nonessay': len(ne), 'all': len(qs),
            'score': sum(q['score'] for q in mu),
            'nonessay_score': sum(q['score'] for q in ne),
            'title': d['paper'].get('title', ''),
        })
    total_must_count = sum(x['count'] for x in must_stats)
    total_nonessay = sum(x['nonessay'] for x in must_stats)
    total_must_score = sum(x['score'] for x in must_stats)
    total_nonessay_score = sum(x['nonessay_score'] for x in must_stats)
    p = para(doc, 'MY GEOGRAPHY  /  HUMAN GEOGRAPHY', size=10, bold=True, color=C_BLUE2, align=WD_ALIGN_PARAGRAPH.CENTER, before=28, after=30, line=1.0)
    p = para(doc, '人文地理学 · 5 套候选套题', size=27, bold=True, color=C_BLUE, align=WD_ALIGN_PARAGRAPH.CENTER, before=0, after=6, line=1.1)
    para(doc, '审题与修改稿 v2 · 必背 ≥ 75%', size=16, bold=True, color=C_GREY, align=WD_ALIGN_PARAGRAPH.CENTER, before=0, after=4, line=1.1)
    para(doc, '重新出 · 待筛选 · 本轮尚未向题库写入候选/精选题目', size=11, bold=True, color=C_ORANGE, align=WD_ALIGN_PARAGRAPH.CENTER, before=0, after=18, line=1.1)
    para(doc, '生成日期：2026-12-26　｜　知识库：人文地理学（490 条锚点）　｜　依据：用户《出题原则》《标准题组模板 v1》',
         size=9.5, color=C_LIGHTGREY, align=WD_ALIGN_PARAGRAPH.CENTER, before=0, after=6, line=1.1)
    para(doc, '生成器：MY GEOGRAPHY AI 通道 v2.3.1（直问核心 / 排除图表依赖 / 必背 ≥75% / 作答方面提示）', size=9.5, color=C_LIGHTGREY,
         align=WD_ALIGN_PARAGRAPH.CENTER, before=0, after=24, line=1.1)

    heading(doc, '一、先看这里：本轮是什么、怎么改', level=1)
    bullet(doc, '本册是 5 套完整标准套题（每套 27 题、满分 100 分）的候选稿，供你筛选、修改；尚未写入 knowledge/libraries，也不会自动进入以后组卷。')
    bullet(doc, '每套配分按标准模板：选择题 10×1.5=15；判断题 5×1.5=7.5；填空题 5×1.5=7.5；名词解释 4×5=20；概念陈述 2×5=10；论述题 1×40=40。')
    bullet(doc, f'前 26 题（A/B 类，共 130 道）是筛选主体：全部直接考核心定义/结论，不使用无关情境，不挖边角细节，不依赖图/表/坐标/矩阵；130 道的主锚点互不重复（5 套共 130 个不同主锚点）。')
    bullet(doc, f'必背占比（本次重出重点）：每套非论述题 26 道中必背 {must_stats[0]["count"]} 道（{must_stats[0]["count"] / must_stats[0]["nonessay"] * 100:.1f}%），必背分值 {must_stats[0]["score"]:g}/{must_stats[0]["nonessay_score"]:g}（{must_stats[0]["score"] / must_stats[0]["nonessay_score"] * 100:.1f}%）；按全卷 27 题计，必背题量 {must_stats[0]["count"]}/{must_stats[0]["all"]}（{must_stats[0]["count"] / must_stats[0]["all"] * 100:.1f}%）。5 套合计非论述题 {total_nonessay} 道，其中必背 {total_must_count} 道、必背分值 {total_must_score:g}/{total_nonessay_score:g}。')
    bullet(doc, '必背权重落地：优先级权重改为 must=9 / reading=2 / reference=1（必背权重档占 75%），并新增 mustMinRatio=0.75 硬下限；不是只提高概率，而是按配额指定 must 锚点。论述题按第 11 章规则命题（第 11 章全部为 reading，无 must 锚点），40 分不纳入上面必背统计。')
    bullet(doc, '本轮自动排除了 5 条图示/矩阵类锚点：HG01-01-001、HG01-01-002、HG01-01-003、HG01-01-004、HG04-05-001；因此“人口金字塔中轴左右”“地理视角矩阵横纵坐标/竖坐标”这类题没有进入候选稿。')
    bullet(doc, '每题默认标记“审核：保留”；不要的题把该题的“保留”改成“删除”。想改的题直接改正文即可；其他题可不动。')
    bullet(doc, '每套第 27 题是论述题，标注【不进入精选池】：以后仍按国家战略实时联网命题；本册中只供参考，可修改或标记删除。')
    bullet(doc, '保留数量建议（为以后至少 1/2 非论述题来自你的精选池）：选择题≥5、判断题≥3、填空题≥3、名词解释≥2、概念陈述≥1，即 26 道中至少留 14 道（53.8%）；多留更好。', color=RGBColor(0, 0, 0))
    bullet(doc, '改完把 docx 发回；我会只同步未被标记删除的非论述题，把你修改后的题干/答案/评分要点作为最终版本写入题库，并把“以后非论述题至少一半从精选池抽”的规则接上。', color=RGBColor(0, 0, 0))
    bullet(doc, '请勿改动候选编号 C01-01 … C05-27 和题首的“审核：保留”。备注可写在每题的“修改/备注：”行，或直接在 Word 里加批注。')

    heading(doc, '二、本轮用到的出题口径', level=2)
    bullet(doc, '非论述题（选择、判断、填空、名词解释、概念陈述）：直问锚点的核心定义、核心结论、关键分类或核心特征；不包装情景故事；不从举例、修饰语或次要细节出偏题。', size=10)
    bullet(doc, '必背优先：本套按 mustMinRatio=0.75 先给 5 道填空、4 道名词解释、2 道概念陈述、5 道判断和 5 道选择指定 must 锚点（共 21 道），其余 5 道选择题从 reading/reference 中按章节权重抽取；5 套合计 105 个不同 must 主锚点。', size=10)
    bullet(doc, '名词解释 / 概念陈述：题面新增“作答提示：可从 N 个方面作答”，N 等于评分要点条数；评分要点按“方面”归并，每条对应一个可作答方面。作答界面也会显示同一提示（不是答案）。', size=10)
    bullet(doc, '填空题：只挖最需要背诵的核心术语/关键词/数字/核心结论，优先 1–12 字核心词；题干和解析不出现“图中、下图、表1、横轴、中轴”等无图指代；答案与可接受同义词写在“答案”里，不再写入 AI hint；考试输入框为空，只显示“填写第 N 空答案”。', size=10)
    bullet(doc, '论述题：仍按“真实国家战略（联网核验）+ 教材前序章节知识 + 第 11 章视角 + 结合实例”的原有方式命题，保留评分要点与联网来源。', size=10)
    bullet(doc, '锚点原文列在每题“知识库依据”下，方便你判断这题是否直接考了核心重点；若题干的表述偏离锚点，请直接改题干、答案或标删除。', size=10)

    heading(doc, '三、五套总览', level=2)
    tbl = doc.add_table(rows=1, cols=9)
    tbl.style = 'Table Grid'
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    heads = ['套号', '候选编号', '选择', '判断', '填空', '名词解释', '概念陈述', '论述', '满分']
    for c, txt in zip(tbl.rows[0].cells, heads):
        set_cell_text(c, txt, size=9, bold=True, color=C_BLUE, align=WD_ALIGN_PARAGRAPH.CENTER)
        shade_cell(c, 'DCE6F1')
    totals = Counter()
    for si, d in enumerate(sets, 1):
        counts = Counter(q['type'] for q in d['paper']['questions'])
        for k, v in counts.items():
            totals[k] += v
        cells = tbl.add_row().cells
        vals = [f'第 {si} 套', f'C{si:02d}-01 … C{si:02d}-27', str(counts.get('choice', 0)), str(counts.get('judgment', 0)),
                str(counts.get('fill', 0)), str(counts.get('term', 0)), str(counts.get('concept', 0)),
                str(counts.get('essay', 0)), '100']
        for c, txt in zip(cells, vals):
            set_cell_text(c, txt, size=9, align=WD_ALIGN_PARAGRAPH.CENTER)
    cells = tbl.add_row().cells
    vals = ['合计', '5 套', str(totals.get('choice', 0)), str(totals.get('judgment', 0)), str(totals.get('fill', 0)),
            str(totals.get('term', 0)), str(totals.get('concept', 0)), str(totals.get('essay', 0)), '500']
    for c, txt in zip(cells, vals):
        set_cell_text(c, txt, size=9, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        shade_cell(c, 'EEF3F8')
    tip = para(doc, '每题都附有锚点原文。第 27 题为论述题（不进入精选池）。', size=9, color=C_LIGHTGREY, before=4, after=2)
    tip.alignment = WD_ALIGN_PARAGRAPH.CENTER

    must_heading = heading(doc, '必背占比核验（非论述题）', level=2)
    must_heading.paragraph_format.page_break_before = True
    mtbl = doc.add_table(rows=1, cols=6)
    mtbl.style = 'Table Grid'
    mtbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    mheads = ['套号', '必背题量', '必背分值', '必背题量占非论述', '必背分值占非论述', '必背题量占全卷']
    for c, txt in zip(mtbl.rows[0].cells, mheads):
        set_cell_text(c, txt, size=8.5, bold=True, color=C_BLUE, align=WD_ALIGN_PARAGRAPH.CENTER)
        shade_cell(c, 'DCE6F1')
    for si, st in enumerate(must_stats, 1):
        cells = mtbl.add_row().cells
        vals = [f'第 {si} 套', f'{st["count"]}/{st["nonessay"]}', f'{st["score"]:g}/{st["nonessay_score"]:g}',
                f'{st["count"] / st["nonessay"] * 100:.1f}%', f'{st["score"] / st["nonessay_score"] * 100:.1f}%',
                f'{st["count"]}/{st["all"]}（{st["count"] / st["all"] * 100:.1f}%）']
        for c, txt in zip(cells, vals):
            set_cell_text(c, txt, size=8.5, align=WD_ALIGN_PARAGRAPH.CENTER)
    cells = mtbl.add_row().cells
    vals = ['合计', f'{total_must_count}/{total_nonessay}', f'{total_must_score:g}/{total_nonessay_score:g}',
            f'{total_must_count / total_nonessay * 100:.1f}%', f'{total_must_score / total_nonessay_score * 100:.1f}%', '—']
    for c, txt in zip(cells, vals):
        set_cell_text(c, txt, size=8.5, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        shade_cell(c, 'EEF3F8')
    para(doc, '注：全卷 27 题含 1 道 40 分论述题；第 11 章 58 条锚点全为 reading，论述题按原规则必引第 11 章与政策材料，因此不计入必背题量/分值。', size=8.5, color=C_LIGHTGREY, before=3, after=2)


def main():
    sets = [json.load(io.open(SET_DIR / f'set-{n:02d}.json', encoding='utf-8')) for n in range(1, 6)]
    kb = read_kb()
    doc = Document()
    sec = doc.sections[0]
    sec.page_width = Cm(21.0)
    sec.page_height = Cm(29.7)
    sec.left_margin = Cm(1.65)
    sec.right_margin = Cm(1.65)
    sec.top_margin = Cm(1.5)
    sec.bottom_margin = Cm(1.35)
    sec.header_distance = Cm(0.7)
    sec.footer_distance = Cm(0.65)
    sec.different_first_page_header_footer = True

    # Global paragraph style.
    normal = doc.styles['Normal']
    normal.font.name = FONT
    normal.font.size = Pt(10.5)
    normal.element.get_or_add_rPr().get_or_add_rFonts().set(qn('w:eastAsia'), FONT)
    normal.paragraph_format.space_after = Pt(2)
    normal.paragraph_format.line_spacing = 1.15
    for lvl in (1, 2, 3):
        st = doc.styles[f'Heading {lvl}']
        st.font.name = FONT
        st.font.color.rgb = C_BLUE if lvl == 1 else C_BLUE2
        st.element.get_or_add_rPr().get_or_add_rFonts().set(qn('w:eastAsia'), FONT)

    # Header/footer (first page uses blank first-page header).
    hp = sec.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.LEFT
    add_run(hp, 'MY GEOGRAPHY · 人文地理学 5 套候选套题 · 审题与修改稿（未同步题库）', size=8, color=C_LIGHTGREY)
    fp = sec.footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_run(fp, '第 ', size=8.5, color=C_GREY)
    add_page_field(fp)
    add_run(fp, ' 页　｜　审核标记：保留 / 删除', size=8.5, color=C_GREY)

    add_cover(doc, sets)

    for si, d in enumerate(sets, 1):
        heading(doc, f'第 {si} 套　·　候选编号 C{si:02d}', level=1, page_break=(si > 1))
        para(doc, '标准模板：27 题 · 满分 100 分　｜　A 类 30 分 · B 类 30 分 · C 类 40 分　｜　每题首行末尾“审核：保留”可改为“删除”。',
             size=9, color=C_GREY, after=4)
        last_group = None
        for qi, q in enumerate(d['paper']['questions'], 1):
            group = TYPE_GROUP[q['type']]
            if group != last_group:
                heading(doc, GROUP_HEADING[q['type']], level=2)
                last_group = group
            add_question(doc, kb, si, qi, q)

    # Short closing note.
    heading(doc, '回传说明', level=1, page_break=True)
    para(doc, '1. 请直接把修改后的这份 docx 发回。无需新建表格；保留题目的“审核：保留”，不要的题目把“保留”改成“删除”。', size=10.5, after=4)
    para(doc, '2. 修改题干、选项、答案、评分要点、解析均可；如果在 Word 中打开修订/批注，我会一并读取。候选编号和原始ID用于同步，请尽量保留。', size=10.5, after=4)
    para(doc, '3. 我会将未删除的非论述题同步到人文地理学题库的“已筛选题库”，然后实现以后每套非论述题至少一半来自该精选池；论述题仍联网实时生成。', size=10.5, after=4)
    para(doc, '4. 本轮只更新了 manifest 的优先级权重（must=9 / reading=2 / reference=1）与 mustMinRatio=0.75 并重新出题；没有向 knowledge/libraries/ 写入任何候选或精选题目。当前内容仅为候选原稿。', size=10.5, after=4, bold=True, color=C_ORANGE)

    doc.core_properties.title = '人文地理学 · 5套候选套题 · 审题与修改稿 v2（必背≥75%）'
    doc.core_properties.subject = '人文地理学标准题组模板候选题目筛选'
    doc.core_properties.author = 'MY GEOGRAPHY'
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(OUT))
    print('WROTE', OUT, OUT.stat().st_size, 'bytes')


if __name__ == '__main__':
    main()
