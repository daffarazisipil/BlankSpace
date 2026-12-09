"""
textbook_canvas.py — Helper vektor standar buku teks sains & teknik
(gaya Schaum's Outline, Kreyszig, Hibbeler, dan Halliday-Resnick) untuk skill `soal-matematika-sma`.

Menghasilkan ilustrasi vektor PDF melalui PyMuPDF dengan font Times New Roman
tertanam, lalu mengekspor PNG resolusi 350 DPI yang tajam.

Konvensi standar:
  - Latar putih bersih polos (#FFFFFF), tanpa grid penuh (kecuali soal mewajibkan skala kotak).
  - Hierarki ketebalan garis halus:
      * W_PRIMARY   = 1.30 pt (objek utama / kontur bangunan / sisi diketahui)
      * W_TARGET    = 1.50 pt (garis/vektor/kurva target hasil)
      * W_SECONDARY = 1.05 pt (lantai / permukaan air / garis sekunder)
      * W_DASHED    = 0.72 pt (proyeksi / rusuk tersembunyi / garis bantu putus-putus)
      * W_DIM       = 0.64 pt (sumbu koordinat, garis ukuran & extension line, panah stealth ramping)
      * W_MARK      = 0.65 pt (busur sudut TUNGGAL, persegi siku-siku)
      * W_HATCH     = 0.44 pt (arsiran paralel 45/-45 derajat & arsiran dinding/tanah)
  - Busur sudut: SELALU busur tunggal tipis (TANPA busur ganda).
  - Palet warna disiplin:
      * Gambar Soal: hitam-putih monokrom (#000000 di atas #FFFFFF).
      * Gambar Pembahasan: arang (#1A1A1A) + Biru Baja (#005A9C) + Merah Bata (#C83E1D).
"""

import math
import os
import pymupdf

FONT_DIR = r"C:\Windows\Fonts"
F_REG_PATH = os.path.join(FONT_DIR, "times.ttf")
F_ITA_PATH = os.path.join(FONT_DIR, "timesi.ttf")
F_BLD_PATH = os.path.join(FONT_DIR, "timesbd.ttf")
F_BI_PATH = os.path.join(FONT_DIR, "timesbi.ttf")

FONT_REG = pymupdf.Font(fontfile=F_REG_PATH)
FONT_ITA = pymupdf.Font(fontfile=F_ITA_PATH)
FONT_BLD = pymupdf.Font(fontfile=F_BLD_PATH)
FONT_BI = pymupdf.Font(fontfile=F_BI_PATH)


def rgb(hex_str: str):
    """Konversi kode hex #RRGGBB ke tuple RGB (0..1) untuk PyMuPDF."""
    h = hex_str.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


BLACK = rgb("#000000")
WHITE = rgb("#FFFFFF")
CHARCOAL = rgb("#1A1A1A")
GRAY_SUB = rgb("#595959")
GRAY_FAINT = rgb("#A0A0A0")
STEEL_BLUE = rgb("#005A9C")
BRICK_RED = rgb("#C83E1D")

DPI = 350

W_PRIMARY = 1.30
W_TARGET = 1.50
W_SECONDARY = 1.05
W_DASHED = 0.72
W_DIM = 0.64
W_MARK = 0.65
W_HATCH = 0.44


class VectorCanvas:
    """Kanvas gambar vektor presisi dalam satuan tipografi points (72 pt = 1 inci)."""

    def __init__(self, width_pt: float, height_pt: float):
        self.W = width_pt
        self.H = height_pt
        self.doc = pymupdf.open()
        self.page = self.doc.new_page(width=width_pt, height=height_pt)
        self.page.insert_font(fontname="TR", fontfile=F_REG_PATH)
        self.page.insert_font(fontname="TI", fontfile=F_ITA_PATH)
        self.page.insert_font(fontname="TB", fontfile=F_BLD_PATH)
        self.page.insert_font(fontname="TBI", fontfile=F_BI_PATH)
        sh = self.page.new_shape()
        sh.draw_rect(pymupdf.Rect(0, 0, width_pt, height_pt))
        sh.finish(color=None, fill=WHITE)
        sh.commit()

    def line(self, p1, p2, color=CHARCOAL, width=W_DIM, cap=1):
        sh = self.page.new_shape()
        sh.draw_line(pymupdf.Point(*p1), pymupdf.Point(*p2))
        sh.finish(color=color, width=width, lineCap=cap, lineJoin=1, closePath=False)
        sh.commit()

    def dashed_line(self, p1, p2, color=CHARCOAL, width=W_DASHED, dash=3.8, gap=2.6):
        """Menggambar garis putus-putus geometris yang seragam di segala sudut."""
        x1, y1 = p1
        x2, y2 = p2
        dx, dy = x2 - x1, y2 - y1
        dist = math.hypot(dx, dy)
        if dist < 1e-3:
            return
        ux, uy = dx / dist, dy / dist
        sh = self.page.new_shape()
        pos = 0.0
        while pos < dist:
            end = min(pos + dash, dist)
            sh.draw_line(
                pymupdf.Point(x1 + ux * pos, y1 + uy * pos),
                pymupdf.Point(x1 + ux * end, y1 + uy * end),
            )
            pos += dash + gap
        sh.finish(color=color, width=width, lineCap=0, closePath=False)
        sh.commit()

    def polyline(self, pts, color=CHARCOAL, width=W_PRIMARY, close=False, fill=None,
                 fill_opacity=1.0, join=1, cap=1):
        sh = self.page.new_shape()
        sh.draw_polyline([pymupdf.Point(*p) for p in pts])
        sh.finish(color=color, fill=fill, fill_opacity=fill_opacity,
                  width=width, closePath=close, lineJoin=join, lineCap=cap)
        sh.commit()

    def circle(self, center, r, color=CHARCOAL, width=W_MARK, fill=None, fill_opacity=1.0):
        sh = self.page.new_shape()
        sh.draw_circle(pymupdf.Point(*center), r)
        sh.finish(color=color, fill=fill, fill_opacity=fill_opacity, width=width)
        sh.commit()

    def rect(self, x0, y0, x1, y1, color=CHARCOAL, width=W_MARK, fill=None, fill_opacity=1.0):
        sh = self.page.new_shape()
        sh.draw_rect(pymupdf.Rect(x0, y0, x1, y1))
        sh.finish(color=color, fill=fill, fill_opacity=fill_opacity, width=width, lineJoin=0)
        sh.commit()

    def quad_bezier(self, p0, p1, p2, color=CHARCOAL, width=W_TARGET):
        """Kurva Bezier kuadratik terbuka (tanpa closePath)."""
        sh = self.page.new_shape()
        c1 = (p0[0] + (2.0 / 3.0) * (p1[0] - p0[0]), p0[1] + (2.0 / 3.0) * (p1[1] - p0[1]))
        c2 = (p2[0] + (2.0 / 3.0) * (p1[0] - p2[0]), p2[1] + (2.0 / 3.0) * (p1[1] - p2[1]))
        sh.draw_bezier(pymupdf.Point(*p0), pymupdf.Point(*c1), pymupdf.Point(*c2), pymupdf.Point(*p2))
        sh.finish(color=color, width=width, lineCap=1, closePath=False)
        sh.commit()

    def stealth_head(self, tip, angle_rad, length=5.6, half_w=1.65, notch_ratio=0.72, color=CHARCOAL):
        """Ujung panah stealth ramping bergaya LaTeX/TikZ tepat menyentuh titik tip."""
        tx, ty = tip
        ca, sa = math.cos(angle_rad), math.sin(angle_rad)
        bx, by = tx - length * ca, ty - length * sa
        px, py = -sa * half_w, ca * half_w
        nx, ny = tx - length * notch_ratio * ca, ty - length * notch_ratio * sa
        pts = [(tx, ty), (bx + px, by + py), (nx, ny), (bx - px, by - py)]
        self.polyline(pts, color=None, fill=color, close=True)

    def arrow(self, p1, p2, color=CHARCOAL, width=W_DIM, head_len=5.6, head_w=1.65,
              dashed=False, dash=3.8, gap=2.6, both_ends=False):
        x1, y1 = p1
        x2, y2 = p2
        dx, dy = x2 - x1, y2 - y1
        dist = math.hypot(dx, dy)
        if dist < 1e-3:
            return
        ang = math.atan2(dy, dx)
        ux, uy = dx / dist, dy / dist
        trim_end = head_len * 0.68
        trim_start = head_len * 0.68 if both_ends else 0.0
        s1 = (x1 + ux * trim_start, y1 + uy * trim_start)
        s2 = (x2 - ux * trim_end, y2 - uy * trim_end)
        if dist > trim_start + trim_end:
            if dashed:
                self.dashed_line(s1, s2, color=color, width=width, dash=dash, gap=gap)
            else:
                self.line(s1, s2, color=color, width=width, cap=0)
        self.stealth_head(p2, ang, length=head_len, half_w=head_w, color=color)
        if both_ends:
            self.stealth_head(p1, ang + math.pi, length=head_len, half_w=head_w, color=color)

    def right_angle_square(self, vertex, p_dir1, p_dir2, size=6.8, color=CHARCOAL, width=W_MARK):
        """Persegi siku-siku presisi di verteks mengikuti orientasi kedua kaki sudut."""
        vx, vy = vertex
        u1x, u1y = p_dir1[0] - vx, p_dir1[1] - vy
        n1 = math.hypot(u1x, u1y)
        u1x, u1y = u1x / n1, u1y / n1
        u2x, u2y = p_dir2[0] - vx, p_dir2[1] - vy
        n2 = math.hypot(u2x, u2y)
        u2x, u2y = u2x / n2, u2y / n2
        a = (vx + u1x * size, vy + u1y * size)
        c = (vx + u2x * size, vy + u2y * size)
        b = (a[0] + u2x * size, a[1] + u2y * size)
        self.polyline([a, b, c], color=color, width=width, join=0, cap=1, close=False)

    def angle_arc(self, center, r, deg_start, deg_end, color=CHARCOAL, width=W_MARK):
        """Busur sudut tunggal tipis yang bersih (sesuai standar tanpa busur ganda)."""
        steps = max(24, int(abs(deg_end - deg_start) * 0.8))
        pts = []
        for i in range(steps + 1):
            a = math.radians(deg_start + (deg_end - deg_start) * i / steps)
            pts.append((center[0] + r * math.cos(a), center[1] + r * math.sin(a)))
        self.polyline(pts, color=color, width=width, close=False)

    def congruence_tick(self, p1, p2, count=1, length=4.6, gap=2.0, color=CHARCOAL, width=0.72):
        """Tanda kongruensi kecil tegak lurus di tengah segmen."""
        mx, my = (p1[0] + p2[0]) / 2.0, (p1[1] + p2[1]) / 2.0
        dx, dy = p2[0] - p1[0], p2[1] - p1[1]
        d = math.hypot(dx, dy)
        if d < 1e-3:
            return
        ux, uy = dx / d, dy / d
        nx, ny = -uy, ux
        offsets = [0.0] if count == 1 else [-gap / 2.0, gap / 2.0]
        for off in offsets:
            cx, cy = mx + ux * off, my + uy * off
            self.line((cx - nx * length / 2, cy - ny * length / 2),
                      (cx + nx * length / 2, cy + ny * length / 2),
                      color=color, width=width)

    def ground_hatch(self, p1, p2, side=1, spacing=5.5, length=4.8, angle_deg=45,
                     color=GRAY_SUB, width=W_HATCH):
        """Arsiran miring tipis untuk dinding atau permukaan tanah/lantai gaya Hibbeler."""
        dx, dy = p2[0] - p1[0], p2[1] - p1[1]
        dist = math.hypot(dx, dy)
        if dist < 1e-3:
            return
        base_ang = math.atan2(dy, dx)
        tick_ang = base_ang + side * math.radians(90 + angle_deg)
        tx, ty = math.cos(tick_ang) * length, math.sin(tick_ang) * length
        ux, uy = dx / dist, dy / dist
        pos = 2.0
        while pos <= dist - 1.5:
            sx, sy = p1[0] + ux * pos, p1[1] + uy * pos
            self.line((sx, sy), (sx + tx, sy + ty), color=color, width=width)
            pos += spacing

    def hatch_polygon(self, poly, angle_deg=45, spacing=5.2, color=STEEL_BLUE,
                      line_width=W_HATCH, line_opacity=0.25, fill_tint=None, fill_opacity=0.04):
        """Arsiran garis paralel klasik 45/-45 derajat terklip presisi pada poligon target."""
        if fill_tint is not None and fill_opacity > 0:
            self.polyline(poly, color=None, fill=fill_tint, fill_opacity=fill_opacity, close=True)

        rad = math.radians(angle_deg)
        c, s = math.cos(rad), math.sin(rad)

        def to_local(p):
            return (p[0] * c + p[1] * s, -p[0] * s + p[1] * c)

        def to_world(p):
            return (p[0] * c - p[1] * s, p[0] * s + p[1] * c)

        loc = [to_local(p) for p in poly]
        xs = [p[0] for p in loc]
        xmin, xmax = min(xs), max(xs)
        n = len(loc)

        sh = self.page.new_shape()
        x = xmin + spacing * 0.5
        while x < xmax:
            ys = []
            for i in range(n):
                x1, y1 = loc[i]
                x2, y2 = loc[(i + 1) % n]
                if (x1 <= x < x2) or (x2 <= x < x1):
                    t = (x - x1) / (x2 - x1)
                    ys.append(y1 + t * (y2 - y1))
            ys.sort()
            for k in range(0, len(ys) - 1, 2):
                sh.draw_line(pymupdf.Point(*to_world((x, ys[k]))),
                             pymupdf.Point(*to_world((x, ys[k + 1]))))
            x += spacing
        sh.finish(color=color, width=line_width, stroke_opacity=line_opacity, lineCap=0, closePath=False)
        sh.commit()

    def _font_obj(self, kind):
        if kind in ("i", "sub_i"):
            return FONT_ITA, "TI"
        if kind == "b":
            return FONT_BLD, "TB"
        if kind == "bi":
            return FONT_BI, "TBI"
        return FONT_REG, "TR"

    def measure_rich(self, tokens, size=9.5):
        total = 0.0
        for kind, text in tokens:
            if kind == "sqrt":
                w_rad = FONT_REG.text_length("√", fontsize=size)
                w_in = FONT_REG.text_length(text, fontsize=size)
                total += w_rad + w_in + 0.8
            elif kind in ("sub_r", "sub_i", "sup"):
                fobj, _ = self._font_obj(kind)
                total += fobj.text_length(text, fontsize=size * 0.72)
            else:
                fobj, _ = self._font_obj(kind)
                total += fobj.text_length(text, fontsize=size)
        return total

    def rich_text(self, pos, tokens, size=9.5, color=CHARCOAL, anchor="mm", bg_pad=None):
        """Menulis teks matematika Times New Roman (tegak, miring, subskrip, pangkat, akar)."""
        w = self.measure_rich(tokens, size)
        ascent = size * 0.70
        descent = size * 0.22
        x, y = pos

        ha, va = anchor[0], anchor[1]
        x0 = x if ha == "l" else (x - w if ha == "r" else x - w / 2.0)
        baseline = (y + ascent) if va == "t" else ((y - descent) if va == "b" else y + (ascent - descent) / 2.0)

        if bg_pad is not None:
            px, py = bg_pad
            self.rect(x0 - px, baseline - ascent - py, x0 + w + px, baseline + descent + py,
                      color=None, fill=WHITE)

        cur_x = x0
        for kind, text in tokens:
            if kind == "sqrt":
                w_rad = FONT_REG.text_length("√", fontsize=size)
                w_in = FONT_REG.text_length(text, fontsize=size)
                self.page.insert_text(pymupdf.Point(cur_x, baseline), "√",
                                      fontname="TR", fontsize=size, color=color)
                v_y = baseline - size * 0.785
                self.line((cur_x + w_rad - 0.55, v_y), (cur_x + w_rad + w_in + 0.65, v_y),
                          color=color, width=max(0.45, size * 0.052), cap=0)
                self.page.insert_text(pymupdf.Point(cur_x + w_rad, baseline), text,
                                      fontname="TR", fontsize=size, color=color)
                cur_x += w_rad + w_in + 0.8
            elif kind in ("sub_r", "sub_i"):
                fobj, fname = self._font_obj(kind)
                s_sub = size * 0.72
                self.page.insert_text(pymupdf.Point(cur_x, baseline + size * 0.22), text,
                                      fontname=fname, fontsize=s_sub, color=color)
                cur_x += fobj.text_length(text, fontsize=s_sub)
            elif kind == "sup":
                fobj, fname = self._font_obj("r")
                s_sup = size * 0.72
                self.page.insert_text(pymupdf.Point(cur_x, baseline - size * 0.34), text,
                                      fontname=fname, fontsize=s_sup, color=color)
                cur_x += fobj.text_length(text, fontsize=s_sup)
            else:
                fobj, fname = self._font_obj(kind)
                self.page.insert_text(pymupdf.Point(cur_x, baseline), text,
                                      fontname=fname, fontsize=size, color=color)
                cur_x += fobj.text_length(text, fontsize=size)
        return w

    def text(self, pos, s, size=9.5, style="r", color=CHARCOAL, anchor="mm", bg_pad=None):
        return self.rich_text(pos, [(style, s)], size=size, color=color, anchor=anchor, bg_pad=bg_pad)

    def dimension_line(self, p1, p2, offset, tokens, size=9.0, color=CHARCOAL,
                       ext_gap=2.8, ext_over=3.0, line_w=W_DIM, break_line=True,
                       text_offset=0.0, sub_tokens=None, sub_size=7.6, sub_color=None):
        """Garis dimensi gaya teknik Hibbeler dengan celah extension line & teks memutus garis di tengah."""
        x1, y1 = p1
        x2, y2 = p2
        dx, dy = x2 - x1, y2 - y1
        dist = math.hypot(dx, dy)
        if dist < 1e-3:
            return
        ux, uy = dx / dist, dy / dist
        nx, ny = -uy, ux
        sgn = 1.0 if offset >= 0 else -1.0
        abs_off = abs(offset)

        if abs_off > 0:
            self.line((x1 + nx * sgn * ext_gap, y1 + ny * sgn * ext_gap),
                      (x1 + nx * sgn * (abs_off + ext_over), y1 + ny * sgn * (abs_off + ext_over)),
                      color=color, width=line_w * 0.88)
            self.line((x2 + nx * sgn * ext_gap, y2 + ny * sgn * ext_gap),
                      (x2 + nx * sgn * (abs_off + ext_over), y2 + ny * sgn * (abs_off + ext_over)),
                      color=color, width=line_w * 0.88)

        d1 = (x1 + nx * offset, y1 + ny * offset)
        d2 = (x2 + nx * offset, y2 + ny * offset)
        mid = ((d1[0] + d2[0]) / 2.0, (d1[1] + d2[1]) / 2.0)

        tw = self.measure_rich(tokens, size)
        is_horiz = abs(dy) < abs(dx) * 0.25
        is_vert = abs(dx) < abs(dy) * 0.25

        if break_line and ((is_horiz and dist > tw + 22) or (is_vert and dist > (size * (2.3 if sub_tokens else 1.2)) + 16)):
            half_gap = (tw / 2.0 + 3.8) if is_horiz else ((size * 1.25 + 3.5) if sub_tokens else (size * 0.65 + 3.2))
            self.arrow((mid[0] - ux * half_gap, mid[1] - uy * half_gap), d1,
                       color=color, width=line_w, head_len=5.0, head_w=1.5)
            self.arrow((mid[0] + ux * half_gap, mid[1] + uy * half_gap), d2,
                       color=color, width=line_w, head_len=5.0, head_w=1.5)
            if sub_tokens and is_vert:
                self.rich_text((mid[0], mid[1] - sub_size * 0.58), tokens, size=size, color=color, anchor="mm")
                self.rich_text((mid[0], mid[1] + size * 0.62), sub_tokens, size=sub_size,
                               color=(sub_color or color), anchor="mm")
            else:
                self.rich_text(mid, tokens, size=size, color=color, anchor="mm")
                if sub_tokens and is_horiz:
                    self.rich_text((mid[0], mid[1] + size * 1.05), sub_tokens, size=sub_size,
                                   color=(sub_color or color), anchor="mm")
        else:
            self.arrow(d1, d2, color=color, width=line_w, head_len=5.0, head_w=1.5, both_ends=True)
            t_off = text_offset if text_offset != 0.0 else sgn * (size * 0.85 + 3.5)
            self.rich_text((mid[0] + nx * t_off, mid[1] + ny * t_off), tokens, size=size, color=color, anchor="mm")

    def save_png(self, out_path: str, dpi: int = DPI):
        pix = self.page.get_pixmap(dpi=dpi, alpha=False)
        pix.save(out_path)
        self.doc.close()
