"""The Phil Knight Story: From a Car Trunk to Nike. Full ~10.5 minute film, channel style (consistency bible)."""
import sys, os
ENGINE = '/root/.claude/skills/finance-documentary-studio/engine'
sys.path.insert(0, ENGINE)
import fin as F
# ---------------------------------------------------------------- channel palette (consistency bible §4): charcoal, bronze, gold, brown
F.BG, F.PANEL, F.GRID, F.TXT, F.MUTED = '#141210', '#1E1915', '#2A221B', '#F1E9DA', '#A89A86'
F.GREEN, F.RED, F.GOLD, F.BLUE, F.CYAN = '#C9A55A', '#C0503F', '#D9B25F', '#8FA3B5', '#B9834A'
from fin import *
from fin import BG, PANEL, GRID, TXT, MUTED, GREEN, RED, GOLD, BLUE, CYAN
import skia, math, random, json

_FD = os.path.join(ENGINE, '..', 'assets', 'fonts') + os.sep
CINZEL = skia.Typeface.MakeFromFile(_FD + 'Cinzel-Variable.ttf')
ITAL = skia.Typeface.MakeFromFile(_FD + 'CormorantGaramond-Italic-Variable.ttf')
HAND = skia.Typeface.MakeFromFile(_FD + 'Kalam-Bold.ttf')
D = os.path.dirname(os.path.abspath(__file__))
PARCH = skia.Image.open(os.path.join(D, 'media', 'parchment.png'))
INK, BRONZE, BROWN = '#3B2A1E', '#A8743A', '#5A4330'

def warm_bg(c, t, glow_at=(W * .72, H * .28), tint=None):
    """charcoal background with a soft bronze glow (replaces the green market grid)"""
    c.drawRect(skia.Rect(0, 0, W, H), fp(BG))
    sh = skia.GradientShader.MakeRadial(glow_at, W * .75, [col(BRONZE, 46), col(BRONZE, 0)], [0, 1])
    p = skia.Paint(); p.setShader(sh); c.drawRect(skia.Rect(0, 0, W, H), p)
F.market_bg = warm_bg
# warm, slightly desaturated photo grade (era-adaptive warmth instead of the cool terminal grade)
F._GRADE = skia.ColorFilters.Matrix([.93, .07, .02, 0, .015,  .04, .90, .05, 0, .008,  .03, .08, .80, 0, 0,  0, 0, 0, 1, 0])

ROMAN = {'ONE': 'I', 'TWO': 'II', 'THREE': 'III', 'FOUR': 'IV', 'FIVE': 'V', 'SIX': 'VI'}
SUBS = {'THE BEGINNING': 'Portland, Oregon  ·  1938', 'THE STRUGGLE': 'Portland  ·  1964', 'THE TURNING POINT': 'Kobe and Portland  ·  1971',
        'THE EMPIRE': 'Beaverton, Oregon  ·  1975', 'THE PRICE': 'Washington, D.C.  ·  1998', 'THE LEGACY': 'Oregon  ·  2016'}

def parchment_card(c, t, t0, dur, num, title, sub=None):
    """consistency bible §3.1: parchment, Roman numeral in bronze, chapter name in serif small caps, place and year in italic"""
    a = min(1, K(t, t0, .35)) * (1 - K(t, t0 + dur - .3, .35))
    if a <= 0: return
    c.saveLayerAlpha(None, int(255 * a)); c.drawImage(PARCH, 0, 0)
    u = ease_out(K(t, t0 + .05, .8))
    rn = ROMAN.get(num.split()[-1].upper(), num)
    text(c, rn, W / 2, 470, 190, CINZEL, BRONZE, 'center', 255, 4, 700)
    c.drawLine(W / 2 - 280 * u, 540, W / 2 + 280 * u, 540, line(2, INK, 220))
    text(c, title.upper(), W / 2, 640, 88, CINZEL, INK, 'center', 255, 20, 700)
    c.drawLine(W / 2 - 280 * u, 690, W / 2 + 280 * u, 690, line(2, INK, 220))
    s = SUBS.get(title.upper())
    if s: text(c, s, W / 2, 770, 46, ITAL, BROWN, 'center', 255 * u)
    c.restore()
F.chapter_card = parchment_card

def title_card(c, t, t0, dur, small, big):
    """episode title after the cold open: charcoal, serif, a bronze rule"""
    a = min(1, K(t, t0, .25)) * (1 - K(t, t0 + dur - .35, .4))
    if a <= 0: return
    c.saveLayerAlpha(None, int(255 * a)); warm_bg(c, t, (W / 2, H / 2))
    u = ease_out(K(t, t0, .9)); sc = 1.06 - .06 * u
    c.save(); c.translate(W / 2, H / 2); c.scale(sc, sc)
    text(c, small.upper(), 0, -110, 50, CINZEL, GOLD, 'center', 255, 14, 600)
    size = 120
    while tw(big.upper(), size, CINZEL, 6) > W - 220: size -= 6
    text(c, big.upper(), 0, 40, size, CINZEL, TXT, 'center', 255, 6, 700)
    c.drawLine(-380 * u, 100, 380 * u, 100, line(3, BRONZE, 255))
    c.restore(); finish(c, t, .6); c.restore()
F.title_slam = title_card

film = Film(__file__, vo='vo.wav', words='words.json', mood='money')
T = film.cue
CH = lambda name: film.chapter_at(name)
fin = Fin(film)

FALLBACK = {'burnside_1937.jpg': 'waffle_racer.jpg', 'stanford_knight_center.jpg': 'deady_hall_1951.jpg', 'kobe_harbor.jpg': 'onitsuka_shop.jpg',
            'psu_campus.jpg': 'deady_hall_1951.jpg', 'nike_hq_2010.jpg': 'nike_campus.jpg', 'autzen.jpg': 'hayward_2011.jpg'}
HAVE = lambda f: os.path.exists(os.path.join(D, 'media', f))
def M(f):
    """media path; a not-yet-downloaded photo falls back to a related one already on disk"""
    return 'media/' + (f if os.path.exists(os.path.join(D, 'media', f)) else FALLBACK.get(f, f))
_photo_add = fin.photo
fin.photo = lambda t0, src, *a, **k: _photo_add(t0, M(os.path.basename(src)) if src.startswith('media/') and src.endswith(('.jpg', '.png')) else src, *a, **k)

def cr(f):
    p = os.path.join(D, 'media', f + '.credit.txt')
    if not os.path.exists(p): return ''
    s = open(p, encoding='utf-8').read().splitlines()[0]
    return ('Photo: ' + s) if 'Maps' not in f else s

# ---------------------------------------------------------------- custom scenes
def cashflow(c, t, u):
    """the growth trap: order and pay first, sell, get paid later"""
    steps = [('ORDER MORE SHOES', GOLD), ('PAY FOR THEM FIRST', RED), ('SELL THEM', TXT), ('CASH ARRIVES LATER', MUTED)]
    for k, (s, h) in enumerate(steps):
        a = ease_out(K(u * 9, k * 1.6, .8))
        x = 260 + k * 470
        c.drawRoundRect(skia.Rect(x - 200, H / 2 - 90, x + 200, H / 2 + 90), 14, 14, fp(PANEL, 230 * a))
        c.drawRoundRect(skia.Rect(x - 200, H / 2 - 90, x + 200, H / 2 + 90), 14, 14, line(3, h, 230 * a))
        text(c, s, x, H / 2 + 16, 40, OSWALD, h, 'center', 255 * a, 2, 600)
        if k < 3: text(c, '›', x + 235, H / 2 + 22, 80, OSWALD, BRONZE, 'center', 255 * a)
    text(c, 'THE GROWTH TRAP', W / 2, 250, 64, CINZEL, GOLD, 'center', 255 * ease_out(K(u * 9, 0, .6)), 10, 700)

def crossroads(c, t, u):
    """consistency bible §3: the Crossroads card on parchment, the decision and the options that were open"""
    c.drawImage(PARCH, 0, 0)
    text(c, 'THE CROSSROADS', W / 2, 180, 70, CINZEL, INK, 'center', 255, 14, 700)
    text(c, 'Kobe and Portland  ·  1971', W / 2, 245, 42, ITAL, BROWN, 'center')
    for k, (head, a1, a2, h) in enumerate((('GIVE UP CONTROL', 'Onitsuka takes 51 percent', 'He keeps his only supplier', '#6F8496'),
                                           ('KEEP CONTROL', 'He keeps his company', 'He risks losing everything he sold', BRONZE))):
        a = ease_out(K(u * 12, .4 + k * 1.4, .8)); x = W / 2 + (-420 if k == 0 else 420)
        c.drawRoundRect(skia.Rect(x - 360, 360, x + 360, 800), 10, 10, line(3, h, 255 * a))
        text(c, head, x, 470, 58, CINZEL, h, 'center', 255 * a, 6, 700)
        text(c, a1, x, 590, 46, ITAL, INK, 'center', 255 * a)
        text(c, a2, x, 670, 46, ITAL, INK, 'center', 255 * a)
    text(c, 'OR', W / 2, 600, 60, CINZEL, BROWN, 'center', 255 * ease_out(K(u * 12, 1.2, .6)), 4, 700)

def quote_scene(c, t, u):
    """the 1998 National Press Club line, on screen as said; source under it"""
    a = ease_out(K(u * 10, 0, .8))
    text(c, '“', 260, 400, 260, CINZEL, BRONZE, 'center', 200 * a)
    lines = ['The Nike product has become', 'synonymous with slave wages,', 'forced overtime, and arbitrary abuse.']
    for k, s in enumerate(lines): text(c, s, W / 2, 430 + k * 105, 76, ITAL, TXT, 'center', 255 * ease_out(K(u * 10, .3 + k * .5, .8)))
    text(c, 'PHIL KNIGHT  ·  NATIONAL PRESS CLUB, WASHINGTON  ·  MAY 12, 1998', W / 2, 800, 30, MONO, GOLD, 'center', 255 * a, 4)
    text(c, 'As reported by CNN Money and Business of Fashion', W / 2, 850, 26, OSWALD, MUTED, 'center', 255 * a, 2, 400)

LEDGER = [('1938', 'Portland, Oregon'), ('1964', 'Blue Ribbon Sports, $500 each'), ('1975', 'The bank freezes the account'),
          ('1971', 'Keeps control, builds Nike'), ('2025', 'Nike revenue $46.3 billion (fiscal year)'),
          ('2026', 'About $25 billion, family (Forbes, Bloomberg est.)'), ('1990s', 'The factory labour scandal')]
LEDGER_KEYS = ['BORN', 'FIRST VENTURE', 'LOWEST POINT', 'TURNING POINT', 'EMPIRE', 'EST. NET WORTH', 'THE PRICE']

def ledger_page(c, t, u):
    """consistency bible §3.2: the full Ledger page in Chapter VI"""
    c.drawImage(PARCH, 0, 0)
    text(c, 'THE LEDGER', W / 2, 140, 76, CINZEL, INK, 'center', 255, 18, 700)
    text(c, 'Phil Knight  ·  1938 –', W / 2, 200, 40, ITAL, BROWN, 'center')
    c.drawLine(260, 235, W - 260, 235, line(3, INK, 230))
    for k, (key, (yr, s)) in enumerate(zip(LEDGER_KEYS, LEDGER)):
        a = ease_out(K(u * 16, .3 + k * .9, .7)); y = 320 + k * 100
        text(c, key, 300, y, 40, CINZEL, BRONZE, 'left', 255 * a, 4, 700)
        text(c, f'{yr}  ·  {s}', 760, y, 44, HAND, INK, 'left', 255 * a)
        c.drawLine(300, y + 32, W - 300, y + 32, line(1, '#A98C66', 170 * a))
    text(c, 'Estimates are dated and sourced in the description.', W / 2, 1030, 26, OSWALD, BROWN, 'center', 220, 2, 400)

def ledger_line(c, t, t0, t1, year, s):
    """one handwritten Ledger line at the end of a chapter, on a parchment strip"""
    a = fade(t, t0, t1, .5, .4)
    if a <= 0: return
    w = 1100; x0 = W / 2 - w / 2; y0 = H - 210
    c.save(); c.clipRect(skia.Rect(x0, y0, x0 + w, y0 + 120))
    p = skia.Paint(); p.setAlphaf(.96 * a); c.drawImage(PARCH, x0 - 400, y0 - 480, skia.SamplingOptions(), p); c.restore()
    c.drawRect(skia.Rect(x0, y0, x0 + w, y0 + 120), line(2, BRONZE, 220 * a))
    text(c, 'THE LEDGER', x0 + 30, y0 + 42, 24, CINZEL, BRONZE, 'left', 255 * a, 6, 700)
    u = K(t, t0 + .3, 1.2); full = f'{year}  ·  {s}'; shown = full[:int(len(full) * u)]
    text(c, shown, x0 + 30, y0 + 98, 46, HAND, INK, 'left', 255 * a)

# ================================================================= COLD OPEN (thriller treatment until the title)
fin.photo(0, 'media/waffle_racer.jpg', frm=(.5, .55, 1.2), to=(.5, .5, 1.45))
fin.statement(T('A small shoe company') - .1, 'RECORD SALES', sub='A small shoe company in Oregon', color=GOLD, size=200)
fin.statement(T('And it cannot pay') - .1, 'IT CANNOT PAY ITS BANK', color=RED, size=150)
fin.statement(T('The bank freezes') - .1, 'ACCOUNT FROZEN', color=RED, size=200)
fin.statement(T('As the founder tells it') - .1, 'THE BANK CALLS THE FBI', sub="As Phil Knight tells it in his memoir, Shoe Dog (2016)", color=GOLD, size=150)
fin.photo(T('The founder is') - .1, 'media/runners_1958.jpg', frm=(.64, .3, 1.9), to=(.64, .28, 2.2))
fin.photo(T('He has bet everything') - .1, 'media/waffle_racer.jpg', frm=(.5, .4, 1.6), to=(.5, .4, 1.9))
fin.statement(T('His company is still') - .1, 'BLUE RIBBON SPORTS', color=CYAN, size=190)
fin.statement(T('Nike', after=T('new name')) - .1, 'NIKE', color=GOLD, size=300)

# ================================================================= I · THE BEGINNING
(fin.photo(CH('THE BEGINNING') + 2.4, 'media/burnside_1937.jpg', frm=(.5, .5, 1.0), to=(.52, .5, 1.12)) if HAVE('burnside_1937.jpg') else fin.statement(CH('THE BEGINNING') + 2.4, 'PORTLAND, OREGON', sub='February 24, 1938', color=GOLD, size=190))
fin.statement(T('His father, Bill') - .1, 'LAWYER, THEN PUBLISHER', sub="Knight's father, Bill", color=GOLD, size=150)
fin.photo(T('The boy found') - .1, 'media/hayward_2011.jpg', frm=(.5, .55, 1.0), to=(.5, .55, 1.12))
fin.photo(T('At the University of Oregon') - .1, 'media/runners_1958.jpg', frm=(.5, .45, 1.0), to=(.6, .42, 1.25))
fin.photo(T('for a coach named') - .1, 'media/bowerman_1958.jpg', card=.42, label='Bill Bowerman, Oregon track coach, 1958')
fin.photo(T('Bowerman was always') - .1, 'media/knight_bowerman_1958.jpg', frm=(.4, .45, 1.0), to=(.45, .45, 1.15))
fin.photo(T('Knight graduated') - .1, 'media/deady_hall_1951.jpg', frm=(.5, .4, 1.0), to=(.5, .35, 1.15))
fin.statement(T('He served a year') - .1, 'U.S. ARMY', sub='One year of active duty', color=BLUE, size=200)
(fin.photo(T('Then he went to Stanford') - .1, 'media/stanford_knight_center.jpg', frm=(.5, .5, 1.0), to=(.55, .5, 1.12)) if HAVE('stanford_knight_center.jpg') else fin.statement(T('Then he went to Stanford') - .1, 'STANFORD', sub='Graduate School of Business', color=CYAN, size=230))
fin.statement(T('It asked one question') - .1, 'JAPANESE CAMERAS BEAT GERMAN CAMERAS', sub='Could Japanese running shoes do the same?', color=GOLD, size=110)
fin.photo(T('It was a class assignment') - .1, 'media/knight_1957.jpg', card=.42, label='Phil Knight, University of Oregon yearbook, 1957')
fin.footage(T('After graduating') - .3, 'media/map1_westcoast.mp4')
(fin.photo(T('By his own account') - .2, 'media/kobe_harbor.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.1)) if HAVE('kobe_harbor.jpg') else fin.statement(T('By his own account') - .2, 'KOBE, JAPAN', sub='November 1962: Knight meets Onitsuka', color=GOLD, size=200))
fin.statement(T('He thought of the blue') - .1, 'BLUE RIBBON SPORTS', sub='By his own account, named after the ribbons from his running days', color=CYAN, size=170)
fin.photo(T('He left Japan') - .1, 'media/onitsuka_shop.jpg', frm=(.5, .45, 1.0), to=(.5, .4, 1.15))

# ================================================================= II · THE STRUGGLE
fin.photo(CH('THE STRUGGLE') + 2.4, 'media/knight_bowerman_1958.jpg', frm=(.6, .5, 1.25), to=(.55, .5, 1.4))
fin.number(T('Each man put in') - .1, 500, label='Each man put in', sub='Knight and Bowerman, 1964', dur=1.2, color=GOLD)
fin.statement(T('There was no store') - .1, 'NO STORE', sub='Knight sold the shoes from the trunk of his car', color=GOLD, size=230)
fin.number(T('In the first year') - .1, 1300, prefix='', label='Pairs sold in the first year', sub='about', dur=1.2, color=GREEN)
fin.photo(T('Total sales came') - .4, 'media/waffle_racer.jpg', frm=(.5, .7, 1.3), to=(.5, .7, 1.5))
fin.number(T('Total sales came') + .6, 8000, label='Sales in the first year', sub='about, 1964', dur=1.2, color=GREEN)
fin.statement(T('That was not enough') - .1, 'CERTIFIED PUBLIC ACCOUNTANT', sub='Coopers & Lybrand, then Price Waterhouse', color=BLUE, size=120)
(fin.photo(T('He also taught') - .1, 'media/psu_campus.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.12)) if HAVE('psu_campus.jpg') else fin.statement(T('He also taught') - .1, 'PORTLAND STATE UNIVERSITY', sub='Where Knight taught accounting', color=CYAN, size=130))
fin.statement(T('One of his students') - .1, 'PENNY PARKS', sub='His student. In 1968, his wife.', color=GOLD, size=190)
fin.number(T('By 1965') - .1, 20000, label='Sales, 1965', sub='about', dur=1.2, color=GREEN)
fin.statement(T('and Blue Ribbon hired') - .1, 'EMPLOYEE NUMBER ONE', sub='Jeff Johnson', color=CYAN, size=160)
fin.photo(T('The business kept growing') - .1, 'media/runners_1958.jpg', frm=(.3, .45, 1.6), to=(.36, .45, 1.8))
fin.scene(T('To sell more shoes') - .1, cashflow)
fin.statement(T('his bank kept asking') - .2, 'SLOW DOWN', sub='His bank, as Knight tells it', color=RED, size=240)
fin.statement(T('He found a lifeline') - .1, 'NISSHO IWAI', sub='A Japanese trading company that helped finance his orders', color=GOLD, size=180)
fin.photo(T('He was growing fast') - .1, 'media/kobe_harbor.jpg', frm=(.6, .5, 1.3), to=(.62, .5, 1.45))

# ================================================================= III · THE TURNING POINT
fin.photo(CH('THE TURNING POINT') + 2.4, 'media/onitsuka_shop.jpg', frm=(.5, .3, 1.4), to=(.5, .3, 1.6))
fin.footage(T('Onitsuka made every') - .2, 'media/map2_kobe.mp4')
fin.number(T('It pushed for') - .1, 51, prefix='', suffix='%', label='The stake Onitsuka pushed for', sub="of Knight's company, 1971", dur=1.0, color=RED)
fin.scene(T('Knight had a choice') - .1, crossroads)
fin.statement(T('He chose control') - .1, 'HE CHOSE CONTROL', color=GOLD, size=200)
fin.photo(T('Blue Ribbon began building') - .1, 'media/nike_campus.jpg', frm=(.5, .4, 1.0), to=(.5, .4, 1.12))
fin.statement(T('Knight asked Carolyn') - .1, 'CAROLYN DAVIDSON', sub='A design student at Portland State University', color=CYAN, size=170)
fin.number(T('She was paid') - .1, 35, label='Paid for the logo, 1971', dur=.8, color=GOLD)
fin.photo(T('Her design became') - .1, 'media/air_jordan_1.jpg', frm=(.62, .52, 1.6), to=(.62, .52, 1.9))
fin.statement(T('The brand also needed') - .1, 'DIMENSION SIX', sub="Knight's own favourite name, as he tells it", color=BLUE, size=200)
fin.statement(T('Nike', after=T('in a dream')) - .1, 'NIKE', sub='The Greek goddess of victory', color=GOLD, size=300)
fin.photo(T('Meanwhile, Bill Bowerman') - .1, 'media/bowerman_1958.jpg', card=.42, label='Bill Bowerman, 1958')
fin.photo(T('He was experimenting') - .1, 'media/waffle_racer.jpg', frm=(.5, .55, 1.0), to=(.5, .5, 1.25))
fin.photo(T('at the United States Olympic Trials') - 1.0, 'media/olympic_trials_2024.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.12))
fin.statement(T('That same year') - .1, 'THE DEAL IS OVER', sub='Onitsuka ends the partnership, 1972', color=RED, size=170)
fin.statement(T('Knight would later count') - .1, 'THE REAL BEGINNING OF NIKE', color=GOLD, size=130)
fin.statement(T('The two companies went') - .1, 'BLUE RIBBON v. ONITSUKA', sub='The fight goes to court', color=TXT, size=140)
fin.photo(T('and kept the name') - .2, 'media/onitsuka_shop.jpg', frm=(.5, .75, 1.5), to=(.5, .75, 1.7))

# ================================================================= IV · THE EMPIRE
fin.photo(CH('THE EMPIRE') + 2.4, 'media/burnside_1937.jpg', frm=(.4, .5, 1.3), to=(.45, .5, 1.45))
fin.statement(T('the cash crisis from') - .3, 'ACCOUNT FROZEN', sub='As Knight describes it in Shoe Dog, the bank also contacted the FBI', color=RED, size=190)
fin.statement(T('stepped in and paid') - .1, 'NISSHO IWAI PAYS THE BANK', color=GOLD, size=140)
fin.photo(T('Blue Ribbon survived') - .1, 'media/hayward_2011.jpg', frm=(.4, .55, 1.2), to=(.45, .55, 1.35))
fin.photo(T("Bowerman's waffle") - .1, 'media/waffle_racer.jpg', frm=(.5, .45, 1.15), to=(.5, .4, 1.35))
fin.statement(T('Nike went public') - 1.6, 'NIKE GOES PUBLIC', sub='December 2, 1980', color=GOLD, size=200)
fin.photo(T('The man who once') - .1, 'media/nike_hq_2010.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.12))
fin.statement(T('Then came the bet') - .1, 'THE BET', color=GOLD, size=280)
fin.photo(T('Nike signed a rookie') - 1.2, 'media/jordan_jersey_1984.jpg', frm=(.5, .32, 1.0), to=(.5, .3, 1.15))
fin.photo(T('The first Air Jordan') - .1, 'media/air_jordan_1.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.1))
fin.number(T('By most accounts') - .1, 100_000_000, label='First-year Air Jordan sales', sub='more than, by most accounts', dur=1.4, color=GREEN)
fin.photo(T("Nike's advertising agency") - 1.4, 'media/jordan_dunk_1985.jpg', frm=(.5, .4, 1.0), to=(.5, .35, 1.15))
fin.statement(T('Just Do It') - .1, 'JUST DO IT.', sub='Wieden+Kennedy, 1988  ·  written by Dan Wieden', color=TXT, size=250)
fin.photo(T('Nike was no longer') - .1, 'media/nike_campus.jpg', frm=(.5, .45, 1.2), to=(.55, .45, 1.35))
fin.number(T('In its 2025') - .1, 46_300_000_000, label='Nike revenue, fiscal 2025', sub='Source: Nike Form 10-K (year to May 31, 2025)', dur=1.8, color=GOLD)

# ================================================================= V · THE PRICE
fin.photo(CH('THE PRICE') + 2.4, 'media/nike_hq_2010.jpg', frm=(.3, .5, 1.3), to=(.35, .5, 1.45))
fin.statement(T('Nike did not own') - .1, 'NIKE DID NOT OWN THE FACTORIES', sub='Contractors in Asia made its shoes', color=BLUE, size=110)
fin.statement(T('In the 1990s') - .1, 'LOW PAY  ·  LONG HOURS  ·  ABUSE', sub='What activists, journalists and students accused those factories of', color=RED, size=110)
fin.photo(T('On May') - .1, 'media/knight_1996.png', card=.36, label='Phil Knight at a White House event on working conditions, 1996')
fin.scene(T('The Nike product has') - .3, quote_scene)
fin.statement(T('He announced reforms') - .1, 'REFORMS ANNOUNCED', sub='Including a higher minimum age for factory workers', color=GOLD, size=170)
fin.statement(T('Critics said') - .1, 'NOT FAR ENOUGH', sub='said critics', color=RED, size=200)
fin.photo(T('The cost was personal') - .1, 'media/matt_knight_arena.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.1))
fin.statement(T('Later that year') - .1, 'STEPS DOWN AS CEO', sub='November 2004  ·  chairman until 2016', color=BLUE, size=170)

# ================================================================= VI · THE LEGACY
fin.photo(CH('THE LEGACY') + 2.4, 'media/knight_2010.jpg', frm=(.4, .3, 1.0), to=(.38, .28, 1.12))
fin.statement(T('He called it') - .1, 'SHOE DOG', sub='Memoir, 2016', color=GOLD, size=240)
fin.bars(T('He has also given') - .1, [('Stanford, 2016', 400, GOLD), ('OHSU challenge, met 2015', 500, GOLD), ('OHSU pledge, 2025', 2000, GOLD), ('Univ. of Oregon, 2026', 1000, GOLD)],
         'Selected Knight gifts, millions of dollars', fmt=lambda v: f'${v:,.0f}M', stagger=1.6)
fin.photo(T('And in September') - .1, 'media/autzen.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.1))
fin.number(T('In late 2026') - .1, 25_000_000_000, label="Knight family's estimated fortune, late 2026", sub='about; Forbes and Bloomberg estimates', dur=1.6, color=GOLD)
fin.photo(T('Most of it is still') - .1, 'media/nike_campus.jpg', frm=(.5, .4, 1.0), to=(.5, .4, 1.1))
fin.statement(T('But the most important') - .1, 'THE MOST IMPORTANT NUMBER', color=GOLD, size=130)
fin.number(film.end('much smaller') + .4, 500, label='Each man put in', sub='January 25, 1964', dur=1.0, color=GOLD)
fin.photo(T('That is what each man') - .1, 'media/knight_bowerman_1958.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.15))
fin.scene(T("Phil Knight's story") - .1, ledger_page)
fin.photo(T('Somewhere in your life') - .1, 'media/runners_1958.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.1))
fin.statement(T('If they walked away') - .1, 'WHAT HAVE YOU BUILT THAT IS YOURS?', color=GOLD, size=110)
fin.statement(T('Next Saturday') - .1, 'NEXT SATURDAY', sub='Jensen Huang  ·  The story before the fortune', color=CYAN, size=200)


# ================================================================= overlays
_CREDITS = []
def _credits():
    if _CREDITS: return _CREDITS
    sh = sorted(fin.shots, key=lambda s: s['t0'])
    for i, s in enumerate(sh):
        t1 = sh[i + 1]['t0'] - .2 if i + 1 < len(sh) else film.end_time
        if s['kind'] == 'photo': _CREDITS.append((s['t0'] + .2, t1, cr(os.path.basename(s['src']))))
    return _CREDITS

LEDGER_LINES = [('THE STRUGGLE', '1962', 'Rights to sell Tiger shoes in the western U.S.'), ('THE TURNING POINT', '1964', 'Blue Ribbon Sports founded, $500 each'),
                ('THE EMPIRE', '1972', 'First Nike shoes, Olympic Trials, Eugene'), ('THE PRICE', '1980', 'Nike goes public'),
                ('THE LEGACY', '1998', 'Knight answers the factory critics in public')]

@fin.screen
def words(c, t):
    for t0, t1, s in _credits():
        if s: credit_line(c, t, t0, t1, s)
    # cold open
    datestamp(c, t, .05, T('A small shoe company') - .3, 'PORTLAND, OREGON  ·  1975', 'A SHOE COMPANY RUNS OUT OF CASH')
    stamp(c, t, T('freezes'), 'FROZEN', RED, y=H - 230, size=150, t1=T('As the founder tells it') - .2)
    name_tag(c, t, T('The founder is') + .3, T('He has bet everything') - .3, 'Phil Knight', 'Second from right, at Oregon in 1958', None, x=120, y=560)
    # I
    year_badge(c, t, CH('THE BEGINNING') + 2.6, T('His father, Bill') - .3, 1938, 'Born February 24')
    if HAVE('burnside_1937.jpg'): tag(c, t, CH('THE BEGINNING') + 2.8, T('His father, Bill') - .3, 'Portland, Oregon', 'Burnside Street, 1937', 'His hometown')
    tag(c, t, T('The boy found') + .2, T('At the University of Oregon') - .3, 'Hayward Field, Eugene', "University of Oregon's track (photo: 2011)", 'The track')
    tag(c, t, T('At the University of Oregon') + .2, T('for a coach named') - .3, 'Oregon runners, 1958', 'Phil Knight, second from right', 'Real photo')
    tag(c, t, T('Bowerman was always') + .2, T('Knight graduated') - .3, 'Bowerman advises his runners', 'Phil Knight among them, 1958', 'Oregon')
    year_badge(c, t, T('Knight graduated') + .1, T('He served a year') - .3, 1959, 'Business degree')
    tag(c, t, T('Knight graduated') + .2, T('He served a year') - .3, 'University of Oregon', 'Deady Hall, 1951', 'Campus')
    year_badge(c, t, T('Then he went to Stanford') + .2, T('It asked one question') - .3, 1962, 'Stanford MBA')
    if HAVE('stanford_knight_center.jpg'): tag(c, t, T('Then he went to Stanford') + .2, T('It asked one question') - .3, 'Stanford Graduate School of Business', 'Its Knight Management Center today (photo: 2011)', 'Stanford')
    if HAVE('kobe_harbor.jpg'): tag(c, t, T('By his own account') + .2, T('He thought of the blue') - .3, 'Kobe, Japan', 'Home of Onitsuka (photo: 2019)', 'November 1962')
    tag(c, t, T('He left Japan') + .2, CH('THE STRUGGLE') - 5.0, 'Onitsuka Tiger', 'A Tiger shop in 2016: the brand Knight first sold', 'The supplier')
    # II
    year_badge(c, t, CH('THE STRUGGLE') + 2.6, T('Each man put in') - .3, 1964, 'January 25')
    tag(c, t, CH('THE STRUGGLE') + 2.8, T('Each man put in') - .3, 'Coach and runner', 'Bowerman with his Oregon runners, Knight among them (photo: 1958)', 'Partners')
    if HAVE('psu_campus.jpg'): tag(c, t, T('He also taught') + .2, T('One of his students') - .3, 'Portland State University', 'Where Knight taught accounting (photo: 2014)', 'Day job')
    stamp(c, t, T('stopped extending'), 'NO MORE CREDIT', RED, y=H - 200, size=120, t1=T('He found a lifeline') - .2)
    # III
    year_badge(c, t, CH('THE TURNING POINT') + 2.6, T('Onitsuka made every') - .4, 1971, 'The threat')
    tag(c, t, T('Blue Ribbon began building') + .2, T('Knight asked Carolyn') - .3, 'Nike campus, Beaverton', 'What the brand became (photo: 2013)', 'Today')
    tag(c, t, T('Her design became') + .2, T('The brand also needed') - .3, 'The Swoosh', 'On an Air Jordan 1', 'The logo')
    stamp(c, t, T('His team hated'), 'REJECTED', RED, y=H - 200, size=140, t1=T('Then Jeff Johnson') - .2)
    tag(c, t, T('He was experimenting') + .2, T('at the United States Olympic Trials') - 1.2, 'The waffle sole', 'On a vintage Nike Waffle Racer', 'The idea')
    year_badge(c, t, T('at the United States Olympic Trials') - .8, T('That same year') - .3, 1972, 'Olympic Trials')
    tag(c, t, T('at the United States Olympic Trials') - .6, T('That same year') - .3, 'Hayward Field, Eugene', 'U.S. Olympic Trials (photo: 2024 Trials)', 'Where Nike debuted')
    year_badge(c, t, T('In 1974') - .2, T('and kept the name') - .3, 1974, 'The verdict')
    stamp(c, t, T('Blue Ribbon won'), 'WON', GREEN, y=H - 200, size=170, t1=T('and kept the name') - .2)
    tag(c, t, T('and kept the name') + .2, CH('THE EMPIRE') - 5.0, 'The Cortez', 'Designed by Bowerman; the name stayed with Blue Ribbon', 'The verdict')
    # IV
    year_badge(c, t, T('the cash crisis from') - .2, T('Blue Ribbon survived') - .3, 1975, 'The crisis')
    tag(c, t, T("Bowerman's waffle") + .2, T('Nike went public') - 1.8, 'The Waffle Trainer', "Nike's first blockbuster", 'The sole')
    year_badge(c, t, T('Nike went public') - 1.4, T('The man who once') - .3, 1980, 'December 2')
    tag(c, t, T('The man who once') + .2, T('Then came the bet') - .3, 'Nike World Headquarters', 'Beaverton, Oregon (photo: 2010)' if HAVE('nike_hq_2010.jpg') else 'Beaverton, Oregon (photo: 2013)', 'Public company')
    year_badge(c, t, T('Nike signed a rookie') - 1.0, T('The first Air Jordan') - .3, 1984, 'The signing')
    name_tag(c, t, T('Nike signed a rookie') - .6, T('The first Air Jordan') - .3, 'Michael Jordan', 'Chicago Bulls, September 12, 1984', None, x=120, y=560)
    tag(c, t, T('The first Air Jordan') + .2, T('By most accounts') - .3, 'Air Jordan 1', 'First released 1985', 'The shoe')
    year_badge(c, t, T("Nike's advertising agency") - 1.2, T('Just Do It') - .3, 1988, 'Three words')
    tag(c, t, T("Nike's advertising agency") - 1.0, T('Just Do It') - .3, 'Michael Jordan', 'NBA Slam Dunk Contest, 1985', 'Air')
    # V
    year_badge(c, t, T('On May') + .1, T('The Nike product has') - .5, 1998, 'May 12')
    tag(c, t, T('The cost was personal') + .2, T('Later that year') - .3, 'Matthew Knight Arena, Eugene', 'Named in memory of his son', '2004')
    # VI
    name_tag(c, t, CH('THE LEGACY') + 2.8, T('He called it') - .3, 'Phil Knight', 'At an Oregon football game, 2010', None, x=120, y=560)
    tag(c, t, T('And in September') + .2, T('In late 2026') - .3, 'University of Oregon' if HAVE('autzen.jpg') else 'University of Oregon (Hayward Field)', '$1 billion for an engineering college, September 2026', 'The gift')
    # the Ledger: one line at the end of each chapter (consistency bible §3.2)
    for ch, yr, s in LEDGER_LINES:
        ledger_line(c, t, CH(ch) - 4.6, CH(ch) - .2, yr, s)

film.music = {'hits': [T('freezes') + .1, T('He chose control'), T('Just Do It')],
              'drops': [(T('He chose control') - 1.6, T('He chose control') - .2), (T('The Nike product has') - .5, T('arbitrary abuse') + 1.0)]}
fin.render()
film.main()
