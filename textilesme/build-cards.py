#!/usr/bin/env python3
"""Playwright-free build: headless Chrome prints the card sheets to PDF (vector type) and screenshots each card for the hub gallery.
Usage, from textilesme/:  python3 build-cards.py              (every card image, then the PDFs and the sheet JPEGs)
                          python3 build-cards.py 4 10 o2 orules (only these images, then the PDFs)
                          python3 build-cards.py pdf           (PDFs and sheet JPEGs only)
Images: hub-cards/NN.png (504 px wide) for cards 1-18, hub-cards/oN.png, orules.png, oback.png for The Order Book.
PDFs: pdf/textilesme-cards.pdf (print-cards.html), pdf/textilesme-rules.pdf (print-rules.html), pdf/textilesme-order-book.pdf (print-orders.html),
pdf/textilesme-print-and-play.pdf (the card pages, then the rules sheet, so duplex long-edge still pairs fronts with backs).
Sheets: sheets/p-N.jpg, r-1.jpg, o-N.jpg at 130 dpi for the hub. Checks: every card fits (data-fit), every PDF is vector (text extracts, no images)."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = next((p for p in (os.environ.get('CHROME', ''), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') if p and os.path.exists(p)), 'google-chrome')
BASE = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=10000']
def url(i): return f'file://{HERE}/one-card.html?' + (f'o={i[1:] or "back"}' if i.startswith('o') else f'i={i}')
def shot(i, out, scale):
    subprocess.run([CHROME, *BASE, '--window-size=252,352', f'--force-device-scale-factor={scale}', '--default-background-color=00000000', f'--screenshot={out}', url(i)], check=True, capture_output=True)
def fit(i):
    dom = subprocess.run([CHROME, *BASE, '--dump-dom', url(i)], check=True, capture_output=True, text=True).stdout
    k = dom.find('data-fit="'); return dom[k + 10:dom.find('"', k + 10)] if k >= 0 else '?'
def pdf(src, dst):
    subprocess.run([CHROME, *BASE, '--no-pdf-header-footer', f'--print-to-pdf={dst}', f'file://{HERE}/{src}'], check=True, capture_output=True)
def check(path):
    from pypdf import PdfReader
    r = PdfReader(path); p = r.pages[0]; box = p.mediabox
    imgs = [k for k in (p.get('/Resources') or {}).get('/XObject', {}) .keys()] if '/XObject' in (p.get('/Resources') or {}) else []
    txt = p.extract_text() or ''
    print(f'{os.path.basename(path)}: {len(r.pages)} pp, {round(float(box.width) / 72 * 25.4)}x{round(float(box.height) / 72 * 25.4)} mm, page 1 text {len(txt)} chars, images {len(imgs)}')
if __name__ == '__main__':
    args = sys.argv[1:]
    ids = [] if args == ['pdf'] else args or [str(n) for n in range(1, 19)] + ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'orules', 'oback']
    for d in ('hub-cards', 'pdf', 'sheets'): os.makedirs(f'{HERE}/{d}', exist_ok=True)
    for i in ids:
        name = i if i.startswith('o') else i.zfill(2)
        shot(i, f'{HERE}/hub-cards/{name}.png', 2); print(name, fit(i))
    pdf('print-cards.html', f'{HERE}/pdf/textilesme-cards.pdf'); pdf('print-rules.html', f'{HERE}/pdf/textilesme-rules.pdf'); pdf('print-orders.html', f'{HERE}/pdf/textilesme-order-book.pdf')
    from pypdf import PdfWriter, PdfReader
    w = PdfWriter()
    for f in ('textilesme-cards.pdf', 'textilesme-rules.pdf'):
        for pg in PdfReader(f'{HERE}/pdf/{f}').pages: w.add_page(pg)
    w.write(f'{HERE}/pdf/textilesme-print-and-play.pdf')
    for f in ('textilesme-cards.pdf', 'textilesme-rules.pdf', 'textilesme-order-book.pdf', 'textilesme-print-and-play.pdf'): check(f'{HERE}/pdf/{f}')
    for f, pre in (('textilesme-cards.pdf', 'p'), ('textilesme-rules.pdf', 'r'), ('textilesme-order-book.pdf', 'o')):
        subprocess.run(['pdftoppm', '-jpeg', '-r', '130', f'{HERE}/pdf/{f}', f'{HERE}/sheets/{pre}'], check=True)
        for fn in sorted(os.listdir(f'{HERE}/sheets')):  # pdftoppm names p-1.jpg or p-01.jpg depending on the page count
            if fn.startswith(pre + '-0'): os.replace(f'{HERE}/sheets/{fn}', f'{HERE}/sheets/{pre}-{fn[len(pre) + 2:]}')
    print('built', sorted(os.listdir(f'{HERE}/pdf')))
