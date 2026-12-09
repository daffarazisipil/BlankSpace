import copy
import os
from docx.enum.section import WD_SECTION
from docx.shared import Inches, RGBColor
from lxml import etree

M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math'
W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
XML_NS = 'http://www.w3.org/XML/1998/namespace'

# ITB Engineering Olympiad LaTeX Creative Design tokens
BODY_FONT = 'Century Schoolbook'
BODY_SZ = '20'      # 10 pt
NOTES_SZ = '18'     # 9 pt (Catatan)
IND_MAIN = 480      # Compact LaTeX enumerate indent (0.33 in)
IND_SUB = 760       # Sub-items / stacked elimination indent

def m_el(tag):
    return etree.Element(f'{{{M_NS}}}{tag}')

def w_el(tag):
    return etree.Element(f'{{{W_NS}}}{tag}')

def _math_rPr_w(italic=False):
    rPr = w_el('rPr')
    rFonts = w_el('rFonts')
    rFonts.set(f'{{{W_NS}}}ascii', 'Cambria Math')
    rFonts.set(f'{{{W_NS}}}hAnsi', 'Cambria Math')
    rFonts.set(f'{{{W_NS}}}cs', BODY_FONT)
    rPr.append(rFonts)
    if italic:
        rPr.append(w_el('i'))
    sz = w_el('sz'); sz.set(f'{{{W_NS}}}val', BODY_SZ)
    szCs = w_el('szCs'); szCs.set(f'{{{W_NS}}}val', BODY_SZ)
    rPr.append(sz); rPr.append(szCs)
    return rPr

def _ctrlPr(italic=False):
    c = m_el('ctrlPr')
    c.append(_math_rPr_w(italic=italic))
    return c

def m_r(text, roman=False):
    r = m_el('r')
    if roman:
        mrPr = m_el('rPr')
        sty = m_el('sty')
        sty.set(f'{{{M_NS}}}val', 'p')
        mrPr.append(sty)
        r.append(mrPr)
    r.append(_math_rPr_w(italic=False))
    t = m_el('t')
    if text.startswith(' ') or text.endswith(' '):
        t.set(f'{{{XML_NS}}}space', 'preserve')
    t.text = text
    r.append(t)
    return r

def _as_list(x):
    if isinstance(x, list):
        return x
    if isinstance(x, str):
        return [m_r(x)]
    return [x]

def m_frac(num, den):
    f = m_el('f')
    fPr = m_el('fPr')
    fPr.append(_ctrlPr(italic=True))
    f.append(fPr)
    n = m_el('num')
    for e in _as_list(num):
        n.append(e)
    d = m_el('den')
    for e in _as_list(den):
        d.append(e)
    f.append(n)
    f.append(d)
    return f

def m_sup(base, sup):
    s = m_el('sSup')
    sPr = m_el('sSupPr')
    sPr.append(_ctrlPr())
    s.append(sPr)
    e = m_el('e')
    for x in _as_list(base):
        e.append(x)
    sp = m_el('sup')
    for x in _as_list(sup):
        sp.append(x)
    s.append(e)
    s.append(sp)
    return s

def m_sub(base, sub):
    s = m_el('sSub')
    sPr = m_el('sSubPr')
    sPr.append(_ctrlPr())
    s.append(sPr)
    e = m_el('e')
    for x in _as_list(base):
        e.append(x)
    sb = m_el('sub')
    for x in _as_list(sub):
        sb.append(x)
    s.append(e)
    s.append(sb)
    return s

def m_presup(sup, base):
    # Includes zero-width space in m:sub so Word does NOT show dotted placeholder box!
    s = m_el('sPre')
    sPr = m_el('sPrePr')
    sPr.append(_ctrlPr())
    s.append(sPr)
    sb = m_el('sub')
    sb.append(m_r('\u200b'))
    s.append(sb)
    sp = m_el('sup')
    for x in _as_list(sup):
        sp.append(x)
    e = m_el('e')
    for x in _as_list(base):
        e.append(x)
    s.append(sp)
    s.append(e)
    return s

def m_log(base, arg):
    elems = [m_presup(base, [m_r('log', roman=True)]), m_r('\u2009', roman=True)]
    elems.extend(_as_list(arg))
    return elems

def m_sqrt(expr):
    rad = m_el('rad')
    radPr = m_el('radPr')
    dh = m_el('degHide')
    dh.set(f'{{{M_NS}}}val', '1')
    radPr.append(dh)
    radPr.append(_ctrlPr(italic=True))
    rad.append(radPr)
    rad.append(m_el('deg'))
    e = m_el('e')
    for x in _as_list(expr):
        e.append(x)
    rad.append(e)
    return rad

def m_delim(expr, beg='(', end=')'):
    d = m_el('d')
    dPr = m_el('dPr')
    b = m_el('begChr'); b.set(f'{{{M_NS}}}val', beg)
    en = m_el('endChr'); en.set(f'{{{M_NS}}}val', end)
    dPr.append(b); dPr.append(en); dPr.append(_ctrlPr())
    d.append(dPr)
    e = m_el('e')
    for x in _as_list(expr):
        e.append(x)
    d.append(e)
    return d

def m_matrix_col(rows_list):
    m = m_el('m')
    mPr = m_el('mPr')
    mcs = m_el('mcs')
    mc = m_el('mc')
    mcPr = m_el('mcPr')
    cnt = m_el('count'); cnt.set(f'{{{M_NS}}}val', '1')
    jc = m_el('mcJc'); jc.set(f'{{{M_NS}}}val', 'center')
    mcPr.append(cnt); mcPr.append(jc)
    mc.append(mcPr); mcs.append(mc)
    mPr.append(mcs); mPr.append(_ctrlPr())
    m.append(mPr)
    for row in rows_list:
        mr = m_el('mr')
        e = m_el('e')
        for x in _as_list(row):
            e.append(x)
        mr.append(e)
        m.append(mr)
    return m

def m_eq_arr(aligned_rows):
    """aligned_rows: list of (lhs, rhs) where each is str/elem/list.
    Aligns every row vertically at the '=' sign using <m:eqArr>!
    If lhs is None or '', row starts directly with '= rhs' aligned under '='.
    """
    eq = m_el('eqArr')
    eqPr = m_el('eqArrPr')
    eqPr.append(_ctrlPr())
    eq.append(eqPr)
    for row in aligned_rows:
        e = m_el('e')
        lhs, rhs = row
        if lhs:
            for x in _as_list(lhs):
                e.append(x)
        # Alignment marker '&' right before '='
        e.append(m_r('&'))
        e.append(m_r('='))
        for x in _as_list(rhs):
            e.append(x)
        eq.append(e)
    return eq

def omath(elems):
    om = m_el('oMath')
    for x in _as_list(elems):
        om.append(x)
    return om

def omath_para(elems, jc=None):
    omp = m_el('oMathPara')
    if jc:
        pr = m_el('oMathParaPr')
        j = m_el('jc')
        j.set(f'{{{M_NS}}}val', jc)
        pr.append(j)
        omp.append(pr)
    omp.append(omath(elems))
    return omp

def _set_tnr_rPr(rPr, bold=False, italic=False, color_hex=None, size_half_pt=None):
    rFonts = w_el('rFonts')
    rFonts.set(f'{{{W_NS}}}ascii', BODY_FONT)
    rFonts.set(f'{{{W_NS}}}hAnsi', BODY_FONT)
    rFonts.set(f'{{{W_NS}}}cs', BODY_FONT)
    rPr.append(rFonts)
    if bold:
        rPr.append(w_el('b'))
        rPr.append(w_el('bCs'))
    if italic:
        rPr.append(w_el('i'))
        rPr.append(w_el('iCs'))
    if color_hex:
        c = w_el('color')
        c.set(f'{{{W_NS}}}val', color_hex)
        rPr.append(c)
    eff_sz = str(size_half_pt or BODY_SZ)
    sz = w_el('sz'); sz.set(f'{{{W_NS}}}val', eff_sz)
    szCs = w_el('szCs'); szCs.set(f'{{{W_NS}}}val', eff_sz)
    rPr.append(sz); rPr.append(szCs)

def add_text_run(p, text, bold=False, italic=False, color_hex=None, size_half_pt=None):
    r = w_el('r')
    rPr = w_el('rPr')
    _set_tnr_rPr(rPr, bold=bold, italic=italic, color_hex=color_hex, size_half_pt=size_half_pt)
    r.append(rPr)
    t = w_el('t')
    if text.startswith(' ') or text.endswith(' ') or '  ' in text:
        t.set(f'{{{XML_NS}}}space', 'preserve')
    t.text = text
    r.append(t)
    p._p.append(r)

def _set_rfonts_sz(rPr, font_name=BODY_FONT, sz_val=BODY_SZ):
    for tag in ('rFonts', 'sz', 'szCs'):
        old = rPr.find(f'{{{W_NS}}}{tag}')
        if old is not None:
            rPr.remove(old)
    rf = w_el('rFonts')
    rf.set(f'{{{W_NS}}}ascii', font_name)
    rf.set(f'{{{W_NS}}}hAnsi', font_name)
    rf.set(f'{{{W_NS}}}cs', font_name)
    rPr.insert(0, rf)
    sz = w_el('sz'); sz.set(f'{{{W_NS}}}val', sz_val)
    szCs = w_el('szCs'); szCs.set(f'{{{W_NS}}}val', sz_val)
    rPr.append(sz); rPr.append(szCs)

_SECT_ORDER = [
    'headerReference', 'footerReference', 'footnotePr', 'endnotePr', 'type',
    'pgSz', 'pgMar', 'paperSrc', 'pgBorders', 'lnNumType', 'pgNumType',
    'cols', 'formProt', 'vAlign', 'noEndnote', 'titlePg', 'textDirection',
    'bidi', 'rtlGutter', 'docGrid', 'printerSettings', 'sectPrChange'
]

def _set_a4_margins(sectPr, v_align=None, page_start=None):
    for tag in ('pgSz', 'pgMar', 'pgNumType', 'vAlign'):
        old = sectPr.find(f'{{{W_NS}}}{tag}')
        if old is not None:
            sectPr.remove(old)
    pgSz = w_el('pgSz')
    pgSz.set(f'{{{W_NS}}}w', '11906')
    pgSz.set(f'{{{W_NS}}}h', '16838')
    sectPr.append(pgSz)

    pgMar = w_el('pgMar')
    for k, v in (('top', '1440'), ('right', '1440'), ('bottom', '1440'),
                 ('left', '1440'), ('header', '720'), ('footer', '720'), ('gutter', '0')):
        pgMar.set(f'{{{W_NS}}}{k}', v)
    sectPr.append(pgMar)

    if page_start is not None:
        pn = w_el('pgNumType')
        pn.set(f'{{{W_NS}}}start', str(page_start))
        sectPr.append(pn)

    if v_align:
        va = w_el('vAlign')
        va.set(f'{{{W_NS}}}val', v_align)
        sectPr.append(va)

    order_map = {tag: idx for idx, tag in enumerate(_SECT_ORDER)}
    children = list(sectPr)
    children.sort(key=lambda el: order_map.get(el.tag.split('}')[-1], 999))
    for ch in children:
        sectPr.remove(ch)
        sectPr.append(ch)

def setup_itb_document(doc, cover_title, cover_subtitle, cover_meta, header_left_title):
    """Apply ITB Engineering Olympiad Insight 2026 LaTeX creative design (cover + fancyhdr + 10pt Century Schoolbook)."""
    body = doc.element.body
    for child in list(body):
        if child.tag != f'{{{W_NS}}}sectPr':
            body.remove(child)

    # Update styles.xml (docDefaults, Normal, ListParagraph)
    st_root = doc.styles.element
    dd_rPr = st_root.find(f'.//{{{W_NS}}}docDefaults/{{{W_NS}}}rPrDefault/{{{W_NS}}}rPr')
    if dd_rPr is not None:
        _set_rfonts_sz(dd_rPr, BODY_FONT, BODY_SZ)
    dd_pPr = st_root.find(f'.//{{{W_NS}}}docDefaults/{{{W_NS}}}pPrDefault/{{{W_NS}}}pPr')
    if dd_pPr is not None:
        old_sp = dd_pPr.find(f'{{{W_NS}}}spacing')
        if old_sp is not None:
            dd_pPr.remove(old_sp)
        sp = w_el('spacing'); sp.set(f'{{{W_NS}}}line', '276'); sp.set(f'{{{W_NS}}}lineRule', 'auto')
        dd_pPr.append(sp)
    for st in st_root.findall(f'{{{W_NS}}}style'):
        if st.get(f'{{{W_NS}}}styleId') in ('Normal', 'ListParagraph'):
            rPr = st.find(f'{{{W_NS}}}rPr')
            if rPr is None:
                rPr = w_el('rPr'); st.append(rPr)
            _set_rfonts_sz(rPr, BODY_FONT, BODY_SZ)

    # Update numbering.xml (compact LaTeX enumerate indents 480 / 780 + Century Schoolbook 10pt)
    num_root = doc.part.numbering_part.element
    for ab in num_root.findall(f'{{{W_NS}}}abstractNum'):
        if ab.get(f'{{{W_NS}}}abstractNumId') in ('0', '1'):
            for lvl in ab.findall(f'{{{W_NS}}}lvl'):
                ilvl = lvl.get(f'{{{W_NS}}}ilvl')
                if ilvl in ('0', '1'):
                    pPr = lvl.find(f'{{{W_NS}}}pPr')
                    if pPr is None:
                        pPr = w_el('pPr'); lvl.append(pPr)
                    old_ind = pPr.find(f'{{{W_NS}}}ind')
                    if old_ind is not None:
                        pPr.remove(old_ind)
                    ind = w_el('ind')
                    ind.set(f'{{{W_NS}}}left', '480' if ilvl == '0' else '780')
                    ind.set(f'{{{W_NS}}}hanging', '300' if ilvl == '0' else '280')
                    pPr.append(ind)
                    rPr = lvl.find(f'{{{W_NS}}}rPr')
                    if rPr is None:
                        rPr = w_el('rPr'); lvl.append(rPr)
                    _set_rfonts_sz(rPr, BODY_FONT, BODY_SZ)

    # Build minimalist centered Cover Page (Section 0)
    make_para(doc, [(cover_title, 'b')], style='Normal', jc='center',
              space_before=0, space_after=140, size_half_pt=34)
    make_para(doc, [cover_subtitle], style='Normal', jc='center',
              space_before=0, space_after=280, size_half_pt=26)
    make_para(doc, [cover_meta], style='Normal', jc='center',
              space_before=0, space_after=0, size_half_pt=20)

    # Start Section 1 (Content) on a clean new page at Halaman 1
    sec1 = doc.add_section(WD_SECTION.NEW_PAGE)
    sec0 = doc.sections[0]
    for hdr_ftr in (sec0.header, sec0.footer):
        for p in hdr_ftr.paragraphs:
            p._p.getparent().remove(p._p)
    for tag in ('headerReference', 'footerReference'):
        for ref in list(sec0._sectPr.findall(f'{{{W_NS}}}{tag}')):
            sec0._sectPr.remove(ref)
    _set_a4_margins(sec0._sectPr, v_align='center')

    # Configure fancyhdr header on Section 1, empty footer
    sec1.header.is_linked_to_previous = False
    sec1.footer.is_linked_to_previous = False
    for p in list(sec1.footer.paragraphs):
        p.clear()

    hp = sec1.header.paragraphs[0]
    hp.clear()
    hpPr = hp._p.get_or_add_pPr()
    for tag in ('pStyle', 'tabs', 'pBdr', 'spacing'):
        old = hpPr.find(f'{{{W_NS}}}{tag}')
        if old is not None:
            hpPr.remove(old)
    tabs = w_el('tabs')
    tab = w_el('tab'); tab.set(f'{{{W_NS}}}val', 'right'); tab.set(f'{{{W_NS}}}pos', '9026')
    tabs.append(tab); hpPr.append(tabs)

    pBdr = w_el('pBdr')
    bb = w_el('bottom'); bb.set(f'{{{W_NS}}}val', 'single'); bb.set(f'{{{W_NS}}}sz', '4')
    bb.set(f'{{{W_NS}}}space', '4'); bb.set(f'{{{W_NS}}}color', 'auto')
    pBdr.append(bb); hpPr.append(pBdr)

    hsp = w_el('spacing'); hsp.set(f'{{{W_NS}}}before', '0'); hsp.set(f'{{{W_NS}}}after', '0')
    hsp.set(f'{{{W_NS}}}line', '240'); hsp.set(f'{{{W_NS}}}lineRule', 'auto')
    hpPr.append(hsp)

    add_text_run(hp, header_left_title, size_half_pt=BODY_SZ)
    r_tab = w_el('r')
    rPr_t = w_el('rPr'); _set_tnr_rPr(rPr_t, size_half_pt=BODY_SZ)
    r_tab.append(rPr_t); r_tab.append(w_el('tab'))
    hp._p.append(r_tab)
    add_text_run(hp, 'Halaman ', size_half_pt=BODY_SZ)

    fld = w_el('fldSimple')
    fld.set(f'{{{W_NS}}}instr', 'PAGE')
    r_pg = w_el('r')
    rPr_pg = w_el('rPr'); _set_tnr_rPr(rPr_pg, size_half_pt=BODY_SZ)
    r_pg.append(rPr_pg)
    t_pg = w_el('t'); t_pg.text = '1'; r_pg.append(t_pg)
    fld.append(r_pg)
    hp._p.append(fld)

    _set_a4_margins(sec1._sectPr, page_start=1)

def add_itb_section_heading(doc, num_str, title_str, space_before=0):
    """LaTeX-style numbered bold section heading ('1   Pilihan Ganda', '2   Uraian') in 14 pt."""
    return make_para(doc, [(f'{num_str}   {title_str}', 'b')], style='Normal',
                     ind_left=0, keep_with_next=True,
                     space_before=space_before, space_after=140, size_half_pt=28)

def append_items(p, items, size_half_pt=None):
    for item in items:
        if isinstance(item, str):
            add_text_run(p, item, size_half_pt=size_half_pt)
        elif isinstance(item, tuple):
            if len(item) == 2:
                txt, mode = item
                add_text_run(p, txt, bold=('b' in mode), italic=('i' in mode), size_half_pt=size_half_pt)
            else:
                txt, mode, col = item
                add_text_run(p, txt, bold=('b' in mode), italic=('i' in mode), color_hex=col, size_half_pt=size_half_pt)
        else:
            p._p.append(copy.deepcopy(item))

def make_para(doc, items, style='ListParagraph', num_id=None, ilvl=0,
              ind_left=None, jc=None, keep_with_next=False, keep_lines=False,
              space_before=None, space_after=None, shd_fill=None, left_border_color=None,
              bottom_border=False, size_half_pt=None):
    p = doc.add_paragraph()
    pPr = p._p.get_or_add_pPr()
    if style and style != 'Normal':
        ps = w_el('pStyle')
        ps.set(f'{{{W_NS}}}val', style)
        pPr.append(ps)
    if num_id is not None:
        numPr = w_el('numPr')
        il = w_el('ilvl'); il.set(f'{{{W_NS}}}val', str(ilvl))
        ni = w_el('numId'); ni.set(f'{{{W_NS}}}val', str(num_id))
        numPr.append(il); numPr.append(ni)
        pPr.append(numPr)
    if keep_with_next:
        pPr.append(w_el('keepNext'))
    if keep_lines:
        pPr.append(w_el('keepLines'))
    if left_border_color or bottom_border:
        pBdr = w_el('pBdr')
        if left_border_color:
            lb = w_el('left')
            lb.set(f'{{{W_NS}}}val', 'single')
            lb.set(f'{{{W_NS}}}sz', '18')
            lb.set(f'{{{W_NS}}}space', '8')
            lb.set(f'{{{W_NS}}}color', left_border_color)
            pBdr.append(lb)
        if bottom_border:
            bb = w_el('bottom')
            bb.set(f'{{{W_NS}}}val', 'single')
            bb.set(f'{{{W_NS}}}sz', '6')
            bb.set(f'{{{W_NS}}}space', '6')
            bb.set(f'{{{W_NS}}}color', 'D0D7DE')
            pBdr.append(bb)
        pPr.append(pBdr)
    if shd_fill:
        shd = w_el('shd')
        shd.set(f'{{{W_NS}}}val', 'clear')
        shd.set(f'{{{W_NS}}}color', 'auto')
        shd.set(f'{{{W_NS}}}fill', shd_fill)
        pPr.append(shd)
    sp = w_el('spacing')
    if space_before is not None:
        sp.set(f'{{{W_NS}}}before', str(space_before))
    if space_after is not None:
        sp.set(f'{{{W_NS}}}after', str(space_after))
    sp.set(f'{{{W_NS}}}line', '276')
    sp.set(f'{{{W_NS}}}lineRule', 'auto')
    pPr.append(sp)
    if ind_left is not None:
        ind = w_el('ind')
        ind.set(f'{{{W_NS}}}left', str(ind_left))
        pPr.append(ind)
    if jc is not None:
        j = w_el('jc'); j.set(f'{{{W_NS}}}val', jc)
        pPr.append(j)
    rPr = w_el('rPr')
    _set_tnr_rPr(rPr, size_half_pt=size_half_pt)
    pPr.append(rPr)
    append_items(p, items, size_half_pt=size_half_pt)
    return p

# High-level layout helpers (ITB compact LaTeX rhythm)
def add_question(doc, num_id, items):
    return make_para(doc, items, style='ListParagraph', num_id=num_id, ilvl=0, jc='both',
                     keep_with_next=True, keep_lines=True, space_before=100, space_after=40)

def add_cont(doc, items, ind_left=IND_MAIN, keep_with_next=False, jc=None, space_after=50):
    return make_para(doc, items, style='ListParagraph', ind_left=ind_left, jc=jc,
                     keep_with_next=keep_with_next, space_after=space_after)

def add_sub_item(doc, items, ind_left=IND_SUB, keep_with_next=True):
    return make_para(doc, items, style='ListParagraph', ind_left=ind_left, jc='both',
                     keep_with_next=keep_with_next, space_after=35)

def add_uraian_sub(doc, items, is_last=False):
    return make_para(doc, items, style='ListParagraph', num_id=4, ilvl=1, jc='both',
                     keep_with_next=(not is_last), space_after=(80 if is_last else 35))

def add_picture(doc, path, width_in, ind_left=IND_MAIN, keep_with_next=True):
    p = doc.add_paragraph()
    pPr = p._p.get_or_add_pPr()
    ps = w_el('pStyle'); ps.set(f'{{{W_NS}}}val', 'ListParagraph'); pPr.append(ps)
    if keep_with_next:
        pPr.append(w_el('keepNext'))
    sp = w_el('spacing'); sp.set(f'{{{W_NS}}}before', '80'); sp.set(f'{{{W_NS}}}after', '80'); pPr.append(sp)
    ind = w_el('ind'); ind.set(f'{{{W_NS}}}left', str(ind_left)); pPr.append(ind)
    jc = w_el('jc'); jc.set(f'{{{W_NS}}}val', 'center'); pPr.append(jc)
    run = p.add_run()
    run.add_picture(path, width=Inches(width_in))
    return p

def add_horiz_options(doc, opts, sep='     ', space_after=80):
    items = []
    labels = ['A. ', 'B. ', 'C. ', 'D. ', 'E. ']
    for i, (lbl, opt) in enumerate(zip(labels, opts)):
        if i > 0:
            items.append(sep)
        items.append(lbl)
        items.extend(opt if isinstance(opt, list) else [opt])
    add_cont(doc, items, ind_left=IND_MAIN, keep_with_next=False, space_after=space_after)

def add_vert_options(doc, opts, space_after=80):
    labels = ['A. ', 'B. ', 'C. ', 'D. ', 'E. ']
    for i, (lbl, opt) in enumerate(zip(labels, opts)):
        items = [lbl] + (opt if isinstance(opt, list) else [opt])
        is_last = (i == len(opts) - 1)
        add_cont(doc, items, ind_left=IND_MAIN, keep_with_next=(not is_last),
                 space_after=(space_after if is_last else 25))

def add_stmt_1234_options(doc, space_after=80):
    add_cont(doc, ['Pernyataan yang benar ditunjukkan oleh nomor ...'], ind_left=IND_MAIN,
             keep_with_next=True, space_after=35)
    add_vert_options(doc, [
        '(1), (2), dan (3)',
        '(1) dan (3)',
        '(2) dan (4)',
        '(4) saja',
        '(1), (2), (3), dan (4)',
    ], space_after=space_after)

def _scale_omath_sz(elem, sz_val='20'):
    """Recursively set w:sz and w:szCs on all math runs inside elem so math matches 10pt Catatan."""
    cloned = copy.deepcopy(elem)
    for rPr in cloned.iter(f'{{{W_NS}}}rPr'):
        for tag in ('sz', 'szCs'):
            old = rPr.find(f'{{{W_NS}}}{tag}')
            if old is not None:
                rPr.remove(old)
            el = w_el(tag)
            el.set(f'{{{W_NS}}}val', sz_val)
            rPr.append(el)
    return cloned

# ===== SOLUTION BLOCK HELPERS (Opsi A Formal + Alternatif 3 Flush-Left + ITB Century Schoolbook 10pt / Catatan 9pt) =====
def sol_header(doc):
    make_para(doc, [('Pembahasan:', 'b')], style='ListParagraph', ind_left=IND_MAIN,
              keep_with_next=True, space_before=50, space_after=30, bottom_border=True)

def sol_dik_list(doc, rows):
    """rows: list of item-lists (each rendered flush-left as '1) ...', '2) ...')."""
    make_para(doc, [('Diketahui:', 'b')], style='ListParagraph', ind_left=IND_MAIN,
              keep_with_next=True, space_after=15)
    for i, row in enumerate(rows):
        is_last = (i == len(rows) - 1)
        items = [f'{i+1}) '] + (row if isinstance(row, list) else [row])
        make_para(doc, items, style='ListParagraph', ind_left=IND_MAIN,
                  keep_with_next=(not is_last), space_after=(25 if is_last else 12))

def sol_dit_list(doc, rows):
    """rows: list of item-lists. If 1 item -> flush-left directly; if >1 -> 'a) ...', 'b) ...'."""
    make_para(doc, [('Ditanya:', 'b')], style='ListParagraph', ind_left=IND_MAIN,
              keep_with_next=True, space_after=15)
    if len(rows) == 1:
        items = rows[0] if isinstance(rows[0], list) else [rows[0]]
        make_para(doc, items, style='ListParagraph', ind_left=IND_MAIN,
                  keep_with_next=False, space_after=28)
    else:
        letters = 'abcdefghijklmnopqrstuvwxyz'
        for i, row in enumerate(rows):
            is_last = (i == len(rows) - 1)
            items = [f'{letters[i]}) '] + (row if isinstance(row, list) else [row])
            make_para(doc, items, style='ListParagraph', ind_left=IND_MAIN,
                      keep_with_next=(not is_last), space_after=(28 if is_last else 12))

def sol_penyelesaian_lbl(doc):
    make_para(doc, [('Penyelesaian:', 'b')], style='ListParagraph', ind_left=IND_MAIN,
              keep_with_next=True, space_after=20)

def sol_step(doc, title, items, keep_with_next=True):
    # Flush-left Tahap N: with ZERO bullet dots!
    clean_title = title.replace('Langkah ', 'Tahap ')
    make_para(doc, [(clean_title, 'b')] + ([' '] + items if items else []),
              style='ListParagraph', ind_left=IND_MAIN, jc='both', keep_with_next=keep_with_next,
              space_before=20, space_after=22)

def sol_text(doc, items, keep_with_next=False):
    make_para(doc, items, style='ListParagraph', ind_left=IND_MAIN, jc='both',
              keep_with_next=keep_with_next, space_after=22)

def sol_eq(doc, aligned_rows, keep_with_next=False):
    """Vertical step-by-step equation block with aligned '=' signs."""
    make_para(doc, ['    ', omath([m_eq_arr(aligned_rows)])], style='ListParagraph', ind_left=IND_MAIN,
              keep_with_next=keep_with_next, keep_lines=True, space_before=12, space_after=30)

def sol_eq_single(doc, elems, keep_with_next=False):
    make_para(doc, ['    ', omath(elems)], style='ListParagraph', ind_left=IND_MAIN,
              keep_with_next=keep_with_next, keep_lines=True, space_before=12, space_after=30)

def sol_elim(doc, top_rows, result_rows, op='−', ind_left=IND_SUB):
    """Stacked vertical elimination/operation block with solid horizontal bar and right-side operator."""
    all_rows = list(top_rows) + list(result_rows)
    total_rows = len(all_rows)
    bar_row_idx = len(top_rows) - 1
    tbl = doc.add_table(rows=total_rows, cols=4)

    # Configure tblPr cleanly (auto-fit, borderless outer grid, left-indented)
    tblPr = tbl._tbl.tblPr
    if tblPr is None:
        tblPr = w_el('tblPr')
        tbl._tbl.insert(0, tblPr)
    for tag in ('tblStyle', 'tblW', 'tblInd', 'tblBorders', 'tblLayout', 'tblCellMar', 'tblLook'):
        old = tblPr.find(f'{{{W_NS}}}{tag}')
        if old is not None:
            tblPr.remove(old)

    tblW = w_el('tblW')
    tblW.set(f'{{{W_NS}}}w', '0')
    tblW.set(f'{{{W_NS}}}type', 'auto')
    tblPr.append(tblW)

    tblInd = w_el('tblInd')
    tblInd.set(f'{{{W_NS}}}w', str(ind_left))
    tblInd.set(f'{{{W_NS}}}type', 'dxa')
    tblPr.append(tblInd)

    tblBorders = w_el('tblBorders')
    for side in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        b = w_el(side)
        b.set(f'{{{W_NS}}}val', 'none')
        b.set(f'{{{W_NS}}}sz', '0')
        b.set(f'{{{W_NS}}}space', '0')
        b.set(f'{{{W_NS}}}color', 'auto')
        tblBorders.append(b)
    tblPr.append(tblBorders)

    tblLayout = w_el('tblLayout')
    tblLayout.set(f'{{{W_NS}}}type', 'autofit')
    tblPr.append(tblLayout)

    tblCellMar = w_el('tblCellMar')
    for side, val in (('top', '14'), ('left', '40'), ('bottom', '14'), ('right', '40')):
        m = w_el(side)
        m.set(f'{{{W_NS}}}w', val)
        m.set(f'{{{W_NS}}}type', 'dxa')
        tblCellMar.append(m)
    tblPr.append(tblCellMar)

    def _populate_cell(cell, jc_val, item_elems, is_last_row, add_bottom_bar=False, op_cell=False):
        tcPr = cell._tc.get_or_add_tcPr()
        old_w = tcPr.find(f'{{{W_NS}}}tcW')
        if old_w is not None:
            tcPr.remove(old_w)
        tcW = w_el('tcW')
        tcW.set(f'{{{W_NS}}}w', '0')
        tcW.set(f'{{{W_NS}}}type', 'auto')
        tcPr.append(tcW)

        if add_bottom_bar:
            tcBorders = w_el('tcBorders')
            bb = w_el('bottom')
            bb.set(f'{{{W_NS}}}val', 'single')
            bb.set(f'{{{W_NS}}}sz', '6')
            bb.set(f'{{{W_NS}}}space', '0')
            bb.set(f'{{{W_NS}}}color', 'auto')
            tcBorders.append(bb)
            tcPr.append(tcBorders)

        if op_cell:
            va = w_el('vAlign')
            va.set(f'{{{W_NS}}}val', 'bottom')
            tcPr.append(va)

        p = cell.paragraphs[0]
        pPr = p._p.get_or_add_pPr()
        jc = w_el('jc')
        jc.set(f'{{{W_NS}}}val', jc_val)
        pPr.append(jc)
        sp = w_el('spacing')
        sp.set(f'{{{W_NS}}}before', '0')
        sp.set(f'{{{W_NS}}}after', '30' if is_last_row else '0')
        sp.set(f'{{{W_NS}}}line', '240')
        sp.set(f'{{{W_NS}}}lineRule', 'auto')
        pPr.append(sp)
        if not is_last_row:
            pPr.append(w_el('keepNext'))
        if item_elems:
            append_items(p, item_elems)

    for r_idx, (lhs, rhs) in enumerate(all_rows):
        row = tbl.rows[r_idx]
        trPr = row._tr.get_or_add_trPr()
        trPr.append(w_el('cantSplit'))
        is_bar = (r_idx == bar_row_idx)
        is_last = (r_idx == total_rows - 1)

        lhs_elems = [omath(_as_list(lhs))] if lhs != '' else []
        eq_elems = [omath('=')]
        rhs_elems = [omath(_as_list(rhs))] if rhs != '' else []
        op_elems = [omath(op)] if is_bar else []

        _populate_cell(row.cells[0], 'right', lhs_elems, is_last, add_bottom_bar=is_bar)
        _populate_cell(row.cells[1], 'center', eq_elems, is_last, add_bottom_bar=is_bar)
        _populate_cell(row.cells[2], 'left', rhs_elems, is_last, add_bottom_bar=is_bar)
        _populate_cell(row.cells[3], 'left', op_elems, is_last, add_bottom_bar=False, op_cell=is_bar)

    return tbl

def sol_fig(doc, img_path, width_in, caption=None):
    if caption:
        make_para(doc, [(caption, 'bi')], style='ListParagraph', ind_left=IND_MAIN,
                  keep_with_next=True, space_before=20, space_after=15)
    return add_picture(doc, img_path, width_in=width_in, ind_left=IND_MAIN, keep_with_next=False)

def sol_ans(doc, items):
    make_para(doc, [('Jawaban: ', 'b')] + items, style='ListParagraph', ind_left=IND_MAIN,
              keep_with_next=True, keep_lines=True, space_before=25, space_after=25)

def sol_tips(doc, items):
    """Concise 9pt italic 'Catatan:' at bottom of each solution with hairline separator."""
    p = doc.add_paragraph()
    pPr = p._p.get_or_add_pPr()
    ps = w_el('pStyle'); ps.set(f'{{{W_NS}}}val', 'ListParagraph'); pPr.append(ps)
    pPr.append(w_el('keepLines'))
    ind = w_el('ind'); ind.set(f'{{{W_NS}}}left', str(IND_MAIN)); pPr.append(ind)
    jc = w_el('jc'); jc.set(f'{{{W_NS}}}val', 'both'); pPr.append(jc)
    sp = w_el('spacing'); sp.set(f'{{{W_NS}}}before', '10'); sp.set(f'{{{W_NS}}}after', '115')
    sp.set(f'{{{W_NS}}}line', '276'); sp.set(f'{{{W_NS}}}lineRule', 'auto'); pPr.append(sp)
    pBdr = w_el('pBdr')
    bb = w_el('bottom')
    bb.set(f'{{{W_NS}}}val', 'single'); bb.set(f'{{{W_NS}}}sz', '6')
    bb.set(f'{{{W_NS}}}space', '6'); bb.set(f'{{{W_NS}}}color', 'D0D7DE')
    pBdr.append(bb); pPr.append(pBdr)
    add_text_run(p, 'Catatan: ', bold=True, italic=True, size_half_pt=NOTES_SZ)
    for item in items:
        if isinstance(item, str):
            add_text_run(p, item, bold=False, italic=True, size_half_pt=NOTES_SZ)
        elif isinstance(item, tuple):
            txt, mode = item[0], item[1]
            add_text_run(p, txt, bold=('b' in mode), italic=True, size_half_pt=NOTES_SZ)
        else:
            p._p.append(_scale_omath_sz(item, NOTES_SZ))
    return p
