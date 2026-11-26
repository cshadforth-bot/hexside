"""Build the Textilesme Buttons tracker: a track card and a cover card that keep a running count of buttons with no other bits.

    python3 make_trackers.py                        the full-colour cards
    TRACKERS_INK=saver python3 make_trackers.py     the ink-saver cards (white cells, coloured outlines)

A counter is two cards. The TRACK has thirteen rows of numbers. The COVER is laid over it from below and slid up or
down, so that the last number showing is the count. One face of the track reads 0 to 12, and 13 to 24 when it is
turned round; the other face reads 25 to 37 and 38 to 49. Past 49 the cover is turned: its four short edges add
nothing, 50, 100 and 150. The construction is the Lanerunners trackers' (the Bunker and the Tally), re-cut for
Textilesme: round offsets, patchwork cells, a button beside each number.

Writes (in this folder):
  trackers-print.html, pdf/textilesme-buttons.pdf        A4: page 1 two pairs' fronts and the how-to, page 2 the backs (duplex, long-edge flip)
  trackers-screen.html, renders/cards.png, renders/in-use.png   the four faces, and two pairs in use
"""
import os, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = next((p for p in (os.environ.get('CHROME', ''), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') if p and os.path.exists(p)), 'google-chrome')
SAVER = os.environ.get('TRACKERS_INK', 'full') == 'saver'

W, H = 63, 88                   # the card, in mm, the same as the game's cards
M, G = 1.5, 0.5                 # margin round the card, gap between cells
ROWS = 13                       # thirteen rows a face: 0-12 the right way up, 13-24 when the card is turned round
RH = (H - 2 * M) / ROWS         # a row: also how far the cover moves for one button
HW = (W - 2 * M - G) / 2        # two cells a row: the left reads upright, the right reads when turned
BAND = RH                       # the cover's leading band is one row deep
ADDS = (0, 50, 100, 150)        # what the cover's four short edges add: face A top and bottom, face B top and bottom
PER_FACE = 2 * ROWS - 1         # 25 numbers a face: 13 upright, 12 turned (the 13th turned cell says what to do next)

INK, MUTED, ACCENT, PANEL, CREAM = '#261c33', '#6f6382', '#b8317f', '#ece7f4', '#fffaf1'
FAB = [('D', 'Denim', '#2f6fd0', '#fff'), ('W', 'Wool', '#e8643c', '#fff'), ('S', 'Silk', '#c2408f', '#fff'),
       ('L', 'Lace', '#ffe9c7', INK), ('K', 'Knit', '#3fae6a', '#fff'), ('C', 'Canvas', '#f2b632', INK)]
HOW = ('Lay the track down and cover it from below', 'with this card. The last number showing',
       'is your buttons. Past 12, turn the track round;', 'past 24, turn it over. Past 49, turn this card.')
NUM = 'font-family="Jost, sans-serif" font-weight="700" style="font-variant-numeric: lining-nums tabular-nums"'


def _n(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.')


def button(x, y, r=1.9, fill='#fff', ink=INK):
    """a four-hole button"""
    h = r * .3
    holes = ''.join(f'<circle cx="{_n(x + dx)}" cy="{_n(y + dy)}" r="{_n(r * .17)}" fill="{ink}"/>' for dx in (-h, h) for dy in (-h, h))
    return (f'<circle cx="{_n(x)}" cy="{_n(y)}" r="{_n(r)}" fill="{fill}" stroke="{ink}" stroke-width="{_n(r * .16)}"/>'
            f'<circle cx="{_n(x)}" cy="{_n(y)}" r="{_n(r * .72)}" fill="none" stroke="{ink}" stroke-width="{_n(r * .08)}" opacity=".55"/>' + holes)


# ---------- the track ----------
def track(face):
    """one face of the track: thirteen rows of patchwork cells; the left cell reads upright, the right reads when the card is turned round"""
    lo = 0 if face == 'a' else PER_FACE
    out = ''
    for r in range(ROWS):
        y = M + r * RH
        code, name, col, txt = FAB[r % 6]
        for side in (0, 1):
            x = M + side * (HW + G)
            cx, cy = x + HW / 2, y + RH / 2
            if SAVER:
                cell = f'<rect x="{_n(x + .15)}" y="{_n(y + G / 2 + .15)}" width="{_n(HW - .3)}" height="{_n(RH - G - .3)}" rx="1" fill="#fff" stroke="{col}" stroke-width=".35"/>'
                fill, pipfill = INK, '#fff'
            else:
                cell = f'<rect x="{_n(x)}" y="{_n(y + G / 2)}" width="{_n(HW)}" height="{_n(RH - G)}" rx="1" fill="{col}"/>'
                fill, pipfill = txt, CREAM
            if side == 0:
                n = lo + r
            elif r == 0:
                n = None            # the turned column's 13th cell: what comes after its last number
            else:
                n = lo + ROWS + (ROWS - 1 - r)
            if n is None:
                nxt = 'turn over for 25' if face == 'a' else 'turn the cover: +50'
                inner = f'<text x="{_n(cx)}" y="{_n(cy + 1)}" text-anchor="middle" font-family="Mulish, sans-serif" font-weight="700" font-size="2.3" fill="{fill}">{nxt}</text>'
            else:
                inner = (f'<text x="{_n(cx + 2.2)}" y="{_n(cy + 1.95)}" text-anchor="middle" font-size="5.4" fill="{fill}" {NUM}>{n}</text>'
                         + button(cx - 9.6, cy, 1.75, pipfill, fill if SAVER else INK))
            out += cell + (inner if side == 0 else f'<g transform="rotate(180 {_n(cx)} {_n(cy)})">{inner}</g>')
    return f'''<div class="card" style="background:#fff" data-card="track {face}">
<svg viewBox="0 0 {W} {H}" width="{W}mm" height="{H}mm">{out}</svg></div>'''


# ---------- the cover ----------
def _band(add, top=True):
    """the cover's leading edge: an arrow under the column you read, and what this edge adds"""
    ax = M + HW / 2 + 2.2
    y = M
    body = (f'<rect x="{_n(M)}" y="{_n(y)}" width="{_n(W - 2 * M)}" height="{_n(BAND - G / 2)}" rx="1" fill="{INK}"/>'
            f'<path d="M{_n(ax)} {_n(y + 1.3)}l2.6 3.9h-5.2z" fill="#fff"/>'
            f'<text x="{_n(ax + 4.4)}" y="{_n(y + 4.6)}" font-family="Jost, sans-serif" font-weight="700" font-size="2.5" letter-spacing=".3" fill="#fff">BUTTONS</text>'
            + (f'<text x="{_n(W - M - 2.2)}" y="{_n(y + 5)}" text-anchor="end" font-size="4.6" fill="{FAB[5][2]}" {NUM}>+ {add}</text>' if add else ''))
    return body if top else f'<g transform="rotate(180 {_n(W / 2)} {_n(H / 2)})">{body}</g>'


def patchwork(w, h, seed=3):
    """a panel of fabric squares with stitched edges and a big button in the middle"""
    cols, rows = 7, 5
    cw, ch = w / cols, h / rows
    out = ''
    for r in range(rows):
        for c in range(cols):
            code, name, col, txt = FAB[(r * 2 + c * 5 + seed * 3 + (r * c) % 4) % 6]
            if SAVER:
                out += f'<rect x="{_n(c * cw)}" y="{_n(r * ch)}" width="{_n(cw)}" height="{_n(ch)}" fill="#fff" stroke="{col}" stroke-width=".35"/>'
            else:
                out += f'<rect x="{_n(c * cw)}" y="{_n(r * ch)}" width="{_n(cw)}" height="{_n(ch)}" fill="{col}"/>'
    stitch = (''.join(f'<path d="M0 {_n(r * ch)}H{_n(w)}" stroke="#fff" stroke-width=".35" stroke-dasharray=".9 .7" opacity=".9"/>' for r in range(1, rows))
              + ''.join(f'<path d="M{_n(c * cw)} 0V{_n(h)}" stroke="#fff" stroke-width=".35" stroke-dasharray=".9 .7" opacity=".9"/>' for c in range(1, cols)))
    big = button(w / 2, h / 2, 7.2, CREAM, INK)
    thread = f'<path d="M{_n(w / 2 + 2.2)} {_n(h / 2 - 2.2)} C {_n(w / 2 + 9)} {_n(h / 2 - 9)}, {_n(w - 4)} {_n(h - 3)}, {_n(w - 1)} {_n(h - 6)}" fill="none" stroke="{ACCENT}" stroke-width=".55"/>'
    return out + ('' if SAVER else stitch) + big + thread


def cover(face):
    """one face of the cover: a band along each short edge, and between them the title, a patchwork panel and the how-to"""
    cx = W / 2
    y0 = M + BAND + .4
    art_w, art_h = 44.0, 26.0
    ay = y0 + 13.4

    def line(y, s, size, fam='Mulish, sans-serif', weight='500', col=INK, style=''):
        return f'<text class="mid" x="{_n(cx)}" y="{_n(y)}" text-anchor="middle" font-family="{fam}" font-weight="{weight}" font-size="{size}" fill="{col}"{style}>{s}</text>'
    hy = ay + art_h + 4.2
    how = ''.join(line(hy + i * 3.05, s, 2.35) for i, s in enumerate(HOW))
    ry = hy + 4 * 3.05 + .6
    more = (f'<path d="M{_n(cx - 16)} {_n(ry)}H{_n(cx + 16)}" stroke="{ACCENT}" stroke-width=".25" opacity=".7"/>'
            + line(ry + 3.2, 'One pair each tailor. Day 2 carries on from day 1.', 2.1, weight='400', col=MUTED, style=' font-style="italic"'))
    top, bot = (ADDS[0], ADDS[1]) if face == 'a' else (ADDS[2], ADDS[3])
    tint = '#fff' if SAVER else PANEL
    return f'''<div class="card" style="background:{tint}" data-card="cover {face}">
<svg viewBox="0 0 {W} {H}" width="{W}mm" height="{H}mm">
{_band(top)}{_band(bot, top=False)}
{line(y0 + 3.3, 'TEXTILESME · KEEPING COUNT', 1.8, 'Jost, sans-serif', '700', ACCENT, ' letter-spacing=".45"')}
{line(y0 + 9.6, 'BUTTONS', 7.4, 'Jost, sans-serif', '700', INK, ' letter-spacing=".2"')}
{line(y0 + 12.3, 'the running count, one pair a tailor', 2.3, weight='400', col=MUTED, style=' font-style="italic"')}
<svg x="{_n(cx - art_w / 2)}" y="{_n(ay)}" width="{_n(art_w)}" height="{_n(art_h)}" viewBox="0 0 {_n(art_w)} {_n(art_h)}">{patchwork(art_w, art_h)}</svg>
<rect x="{_n(cx - art_w / 2)}" y="{_n(ay)}" width="{_n(art_w)}" height="{_n(art_h)}" rx=".7" fill="none" stroke="{INK}" stroke-width=".35"/>
{how}
{more}
</svg></div>'''


def in_use(count):
    """a pair on the table showing `count`: the track with the right face up the right way round, and the cover laid over it from below"""
    add = max(a for a in ADDS if a <= count)
    n = count - add                     # 0 to 49: what the track shows
    face = 'a' if n < PER_FACE else 'b'
    m = n % PER_FACE
    turned = m >= ROWS
    row = m - ROWS if turned else m
    cface = 'a' if add in ADDS[:2] else 'b'
    cturned = add in (ADDS[1], ADDS[3])
    top = M + (row + 1) * RH - .1
    rot = ' style="transform:rotate(180deg)"'
    return (f'<div class="use" style="width:{W}mm;height:{_n(top + H)}mm">'
            f'<div class="lay"{rot if turned else ""}>{track(face)}</div>'
            f'<div class="lay over" style="top:{_n(top)}mm{";transform:rotate(180deg)" if cturned else ""}">{cover(cface)}</div></div>')


FONTS = "@import url('https://fonts.googleapis.com/css2?family=Jost:wght@500;600;700&family=Mulish:ital,wght@0,400;0,500;0,700;1,400&display=swap');\n"
CSS = FONTS + f'''
html, body {{ margin: 0; background: #fff; color: {INK}; font-family: Mulish, sans-serif }}
* {{ box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact }}
.card {{ width: {W}mm; height: {H}mm; border-radius: 3mm; overflow: hidden; position: relative; flex: none }}
.card svg {{ display: block }}
.use {{ position: relative; flex: none }}
.lay {{ position: absolute; left: 0; top: 0 }}
.lay.over .card {{ box-shadow: 0 -.5mm 1.6mm #0000004d, 0 .6mm 2mm #0000002e }}
'''


def use_html():
    uses = ''.join(f'<figure>{in_use(n)}<figcaption>Showing {n}</figcaption></figure>' for n in (7, 73))
    return f'''<!doctype html><html><head><meta charset="utf-8"><title>Textilesme Buttons tracker in use</title><style>{CSS}
body {{ padding: 6mm; background: {PANEL} }} .row {{ display: flex; gap: 10mm; align-items: flex-start }}
figure {{ margin: 0; display: flex; flex-direction: column; gap: 2mm; align-items: center }} figcaption {{ font-size: 3.4mm; color: {INK}; font-weight: 600 }}
</style></head><body><div class="row">{uses}</div></body></html>'''


def screen_html():
    faces = ''.join(f'<figure><div class="shadow">{f}</div><figcaption>{c}</figcaption></figure>' for f, c in
                    ((track('a'), 'Track, face A: 0 to 12, and 13 to 24 turned round'), (track('b'), 'Track, face B: 25 to 37, and 38 to 49 turned round'),
                     (cover('a'), 'Cover, face A: its edges add nothing and 50'), (cover('b'), 'Cover, face B: its edges add 100 and 150')))
    uses = ''.join(f'<figure>{in_use(n)}<figcaption>Showing {n}</figcaption></figure>' for n in (7, 73))
    return f'''<!doctype html><html><head><meta charset="utf-8"><title>Textilesme Buttons tracker</title><style>{CSS}
body {{ padding: 8mm }} .row {{ display: flex; gap: 8mm; align-items: flex-start; flex-wrap: wrap }}
figure {{ margin: 0; display: flex; flex-direction: column; gap: 2mm; align-items: center }} figcaption {{ font-size: 3.2mm; color: {MUTED}; max-width: {W}mm; text-align: center }}
.shadow .card {{ box-shadow: 0 .6mm 2mm #0000002e }}
</style></head><body><div class="row" id="faces">{faces}</div><div class="row" id="use" style="margin-top:10mm">{uses}</div></body></html>'''


def print_html():
    blank = '<div></div>'
    notes = f'''<div class="notes"><h2>Keeping count</h2>
<p>A counter is two cards. Lay the <b>track</b> down and cover it from below with the <b>cover</b>, so that the last number showing is your buttons. Slide the cover a row for each button.</p>
<p>Past 12, turn the track round: the other column reads on. Past 24, turn it over. Past 49, turn the cover round: the band at its edge says what it adds, 50, then 100 and 150 on its other face.</p>
<p>One pair each tailor. Your count carries on from day 1 into day 2. The score log on the rules sheet still records each day's total.</p>
<p class="small">Print double-sided and flip on the long edge; cut on the dashed lines. Cards are 63 × 88 mm, the same as the game's.</p></div>'''
    p1 = f'<section class="sheet"><div class="g">{track("a")}{cover("a")}{track("a")}{cover("a")}<div class="span2">{notes}</div></div></section>'
    p2 = f'<section class="sheet"><div class="g">{track("b")}{cover("b")}{track("b")}{blank}{blank}{cover("b")}</div></section>'
    return f'''<!doctype html><html><head><meta charset="utf-8"><title>Textilesme Buttons tracker</title><style>{CSS}
@page {{ size: A4; margin: 0 }}
.sheet {{ width: 210mm; height: 297mm; display: flex; flex-direction: column; align-items: center; padding-top: 14mm; page-break-after: always }}
.sheet:last-child {{ page-break-after: auto }}
.g {{ display: grid; grid-template-columns: repeat(3, {W}mm); grid-auto-rows: {H}mm; gap: 0; flex: none }}
.card {{ border-radius: 0; outline: .1mm dashed #bbb }}
.span2 {{ grid-column: span 2; padding: 3mm 0 0 6mm; min-width: 0 }}
.notes {{ font: 400 3.1mm/1.4 Mulish, sans-serif; color: {INK} }}
.notes h2 {{ font: 700 5mm/1.1 Jost, sans-serif; text-transform: uppercase; letter-spacing: .04em; color: {ACCENT}; margin: 0 0 2.2mm }}
.notes p {{ margin: 0 0 2.2mm }} .notes .small {{ font-size: 2.7mm; color: {MUTED} }}
</style></head><body>{p1}{p2}</body></html>'''


def run_browser(args, out):
    if os.path.exists(out):
        os.remove(out)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
        p = subprocess.Popen([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={prof}', '--virtual-time-budget=10000'] + args,
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        size, t0 = -1, time.time()
        while time.time() - t0 < 90:
            if os.path.exists(out) and os.path.getsize(out) == size > 0:
                break
            size = os.path.getsize(out) if os.path.exists(out) else -1
            time.sleep(1.5)
        if p.poll() is None:
            p.kill(); p.wait()
    if not os.path.exists(out):
        sys.exit(f'browser did not write {out}')


def url(path):
    return 'file:///' + path.replace(os.sep, '/').lstrip('/')


if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'renders'), exist_ok=True); os.makedirs(os.path.join(HERE, '..', 'pdf'), exist_ok=True)
    suffix = '-ink-saver' if SAVER else ''
    prn = os.path.join(HERE, f'trackers-print{suffix}.html'); open(prn, 'w').write(print_html())
    pdf = os.path.abspath(os.path.join(HERE, '..', 'pdf', f'textilesme-buttons{suffix}.pdf'))
    run_browser(['--no-pdf-header-footer', f'--print-to-pdf={pdf}', url(prn)], pdf); print('wrote', pdf)
    if not SAVER:
        scr = os.path.join(HERE, 'trackers-screen.html'); open(scr, 'w').write(screen_html())
        png = os.path.join(HERE, 'renders', 'cards.png')
        run_browser(['--window-size=1160,980', '--force-device-scale-factor=2', f'--screenshot={png}', url(scr)], png); print('wrote', png)
        use = os.path.join(HERE, 'in-use.html'); open(use, 'w').write(use_html())
        png2 = os.path.join(HERE, 'renders', 'in-use.png')
        run_browser(['--window-size=600,560', '--force-device-scale-factor=2', f'--screenshot={png2}', url(use)], png2); print('wrote', png2)
