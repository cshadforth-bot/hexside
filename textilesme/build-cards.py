#!/usr/bin/env python3
"""Playwright-free card build: renders every card with headless Chrome, lays them on A4 and prints the PDFs.
Usage, from textilesme/:  python3 build-cards.py            (all cards, both sizes, then the PDFs)
                          python3 build-cards.py 4 10 13    (only these cards' images, then the PDFs)
Writes img/NN.png + img/back.png (794 px wide, ~320 dpi, for print-cards.html), hub-cards/NN.png (504 px wide, for the hub
gallery), pdf/textilesme-cards.pdf, pdf/textilesme-rules.pdf (from print-rules.html) and pdf/textilesme-print-and-play.pdf
(the card pages, then the rules sheet, so duplex long-edge still pairs fronts with backs)."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = next((p for p in (os.environ.get('CHROME', ''), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') if p and os.path.exists(p)), 'google-chrome')
BASE = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=10000']

def shot(i, out, scale):
    url = f'file://{HERE}/one-card.html?i={i}'
    subprocess.run([CHROME, *BASE, f'--window-size=252,352', f'--force-device-scale-factor={scale}',
                    '--default-background-color=00000000', f'--screenshot={out}', url], check=True, capture_output=True)

def fit(i):
    url = f'file://{HERE}/one-card.html?i={i}'
    dom = subprocess.run([CHROME, *BASE, '--dump-dom', url], check=True, capture_output=True, text=True).stdout
    k = dom.find('data-fit="'); return dom[k + 10:dom.find('"', k + 10)] if k >= 0 else '?'

def pdf(src, dst):
    subprocess.run([CHROME, *BASE, '--no-pdf-header-footer', f'--print-to-pdf={dst}', f'file://{HERE}/{src}'], check=True, capture_output=True)

if __name__ == '__main__':
    only = [a for a in sys.argv[1:]]
    ids = only or [str(n) for n in range(1, 19)] + ['back']
    os.makedirs(f'{HERE}/img', exist_ok=True); os.makedirs(f'{HERE}/hub-cards', exist_ok=True); os.makedirs(f'{HERE}/pdf', exist_ok=True)
    for i in ids:
        name = 'back' if i == 'back' else i.zfill(2)
        shot(i, f'{HERE}/img/{name}.png', 794 / 252)
        if i != 'back': shot(i, f'{HERE}/hub-cards/{name}.png', 2)
        print(name, fit(i) if i != 'back' else '')
    pdf('print-cards.html', f'{HERE}/pdf/textilesme-cards.pdf'); pdf('print-rules.html', f'{HERE}/pdf/textilesme-rules.pdf')
    from pypdf import PdfWriter, PdfReader
    w = PdfWriter()
    for f in ('textilesme-cards.pdf', 'textilesme-rules.pdf'):
        for pg in PdfReader(f'{HERE}/pdf/{f}').pages: w.add_page(pg)
    w.write(f'{HERE}/pdf/textilesme-print-and-play.pdf'); print('built', sorted(os.listdir(f'{HERE}/pdf')))
