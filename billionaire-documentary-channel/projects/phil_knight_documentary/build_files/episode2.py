"""The Phil Knight Story v2: cinematic CapCut-style cut. Same narration and facts as v1, new visual language."""
import sys, os
ENGINE = '/root/.claude/skills/finance-documentary-studio/engine'
sys.path.insert(0, ENGINE); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fin as F
F.BG, F.PANEL, F.GRID, F.TXT, F.MUTED = '#1A120C', '#24180F', '#2E2116', '#FFF6E6', '#D8C7AE'
F.GREEN, F.RED, F.GOLD, F.BLUE, F.CYAN = '#F7C548', '#FF6F61', '#F7C548', '#9DB7CC', '#FFB061'
from cine import *
from fin import TXT, MUTED, GREEN, RED, GOLD, BLUE, CYAN
import skia, math, json

D = os.path.dirname(os.path.abspath(__file__))
_FD = os.path.join(ENGINE, '..', 'assets', 'fonts') + os.sep
CINZEL = skia.Typeface.MakeFromFile(_FD + 'Cinzel-Variable.ttf')
ITAL = skia.Typeface.MakeFromFile(_FD + 'CormorantGaramond-Italic-Variable.ttf')
HAND = skia.Typeface.MakeFromFile(_FD + 'Kalam-Bold.ttf')
PARCH = skia.Image.open(os.path.join(D, 'media', 'parchment.png'))
INK, BRONZE, BROWN = '#3B2A1E', '#A8743A', '#5A4330'

HAVE = lambda p: os.path.exists(os.path.join(D, p))
FALL = {'media/ai/': 'media/waffle_racer.jpg'}
def A(name):
    """AI reconstruction still (upscaled copy if present); falls back to a real photo until it exists"""
    for p in (f'media/ai/up/{name}.jpg', f'media/ai/{name}.png'):
        if HAVE(p): return p
    return {'co_desk': 'media/waffle_racer.jpg', 'co_bank': 'media/burnside_1937.jpg', 'b_track': 'media/hayward_2011.jpg', 's_trunk': 'media/runners_1958.jpg',
            'b_factory': 'media/onitsuka_shop.jpg', 'e_stock': 'media/nike_hq_2010.jpg', 'p_factory': 'media/nike_campus.jpg',
            'l_sunrise': 'media/olympic_trials_2024.jpg'}.get(name, 'media/waffle_racer.jpg')
def P(name, alt=None): return f'media/{name}' if HAVE(f'media/{name}') or not alt else f'media/{alt}'
def isai(p): return '/ai/' in p

film = Film(__file__, vo='vo.wav', words='words.json', mood='money')
film.build = os.path.join(D, 'build2' if not os.environ.get('SAMPLE') else 'build_sample'); os.makedirs(film.build, exist_ok=True)
if os.environ.get('SAMPLE'): film.end_time = float(os.environ['SAMPLE'])
T = film.cue; CH = film.chapter_at
fin = Cine(film)

# ---------------------------------------------------------------- chapter + title cards: cinematic, over a blurred scene
ROMAN = {'ONE': 'I', 'TWO': 'II', 'THREE': 'III', 'FOUR': 'IV', 'FIVE': 'V', 'SIX': 'VI'}
CHAP = {'THE BEGINNING': ('Portland, Oregon  ·  1938', 'b_track'), 'THE STRUGGLE': ('Portland  ·  1964', 's_trunk'),
        'THE TURNING POINT': ('Kobe and Portland  ·  1971', 'b_factory'), 'THE EMPIRE': ('Beaverton, Oregon  ·  1975', 'e_stock'),
        'THE PRICE': ('Washington, D.C.  ·  1998', 'p_factory'), 'THE LEGACY': ('Oregon  ·  2016', 'l_sunrise')}
def cine_card(c, t, t0, dur, num, title, sub=None):
    a = min(1, K(t, t0, .3)) * (1 - K(t, t0 + dur - .3, .35))
    if a <= 0: return
    place, bg = CHAP.get(title.upper(), ('', 'l_sunrise'))
    c.saveLayerAlpha(None, int(255 * a)); u = K(t, t0, dur)
    cover(c, load(os.path.join(D, A(bg))), .5, .5, 1.25 - .1 * u, blur=10); c.drawRect(skia.Rect(0, 0, W, H), fp('#120B06', 120))
    rn = ROMAN.get(num.split()[-1].upper(), num); b = ease_out(K(t, t0, .7))
    bp = skia.Paint(); bp.setImageFilter(skia.ImageFilters.Blur(30, 30)); c.saveLayer(None, bp); text(c, rn, W / 2, 500, 300, CINZEL, GOLDC, 'center', 200, 4, 700); c.restore()
    text(c, rn, W / 2, 500, 300 * (1.15 - .15 * b), CINZEL, '#FFE7A8', 'center', 255, 4, 700)
    text(c, title.upper(), W / 2, 640, 84, CINZEL, '#FFFFFF', 'center', 255 * b, 22, 700)
    c.drawLine(W / 2 - 320 * b, 680, W / 2 + 320 * b, 680, line(2, GOLDC, 230))
    text(c, place, W / 2, 750, 46, ITAL, CREAM, 'center', 255 * ease_out(K(t, t0 + .4, .6)))
    fin._leaks(c, t, .5 * math.exp(-max(0, t - t0) * 2)); c.restore()
F.chapter_card = cine_card

def cine_title(c, t, t0, dur, small, big):
    a = min(1, K(t, t0, .2)) * (1 - K(t, t0 + dur - .35, .4))
    if a <= 0: return
    c.saveLayerAlpha(None, int(255 * a)); u = K(t, t0, dur)
    cover(c, load(os.path.join(D, A('b_runner_back'))), .5, .45, 1.1 + .12 * u, blur=6); c.drawRect(skia.Rect(0, 0, W, H), fp('#120B06', 120))
    b = ease_out(K(t, t0, .8))
    text(c, small.upper(), W / 2, 430, 46, CINZEL, GOLDC, 'center', 255 * b, 16, 700)
    size = 118
    while tw(big.upper(), size, MONT, 4) > W - 200: size -= 6
    c.save(); c.translate(W / 2, 560); s = 1.2 - .2 * b; c.scale(s, s)
    text(c, big.upper(), 0, 0, size, MONT, '#FFFFFF', 'center', 255 * b, 4); c.restore()
    c.drawLine(W / 2 - 420 * b, 610, W / 2 + 420 * b, 610, line(4, GOLDC, 255))
    fin._leaks(c, t, .8 * math.exp(-max(0, t - t0) * 1.5)); c.restore()
F.title_slam = cine_title

# ---------------------------------------------------------------- custom scenes (parchment texture kept for the signature devices)
def crossroads(c, t, u):
    c.drawImage(PARCH, 0, 0); tt = u * 12
    text(c, 'THE CROSSROADS', W / 2, 180, 70, CINZEL, INK, 'center', 255, 14, 700)
    text(c, 'Kobe and Portland  ·  1971', W / 2, 245, 42, ITAL, BROWN, 'center')
    for k, (head, a1, a2, h) in enumerate((('GIVE UP CONTROL', 'Onitsuka takes 51 percent', 'He keeps his only supplier', '#5F7FA0'),
                                           ('KEEP CONTROL', 'He keeps his company', 'He risks losing everything he sold', '#B5651D'))):
        a = ease_out(K(tt, .4 + k * 1.4, .8)); x = W / 2 + (-420 if k == 0 else 420); s = .9 + .1 * a
        c.save(); c.translate(x, 580); c.scale(s, s); c.translate(-x, -580)
        c.drawRoundRect(skia.Rect(x - 360, 360, x + 360, 800), 14, 14, fp(h, 40 * a)); c.drawRoundRect(skia.Rect(x - 360, 360, x + 360, 800), 14, 14, line(4, h, 255 * a))
        text(c, head, x, 470, 58, CINZEL, h, 'center', 255 * a, 6, 700)
        text(c, a1, x, 590, 46, ITAL, INK, 'center', 255 * a); text(c, a2, x, 670, 46, ITAL, INK, 'center', 255 * a); c.restore()
    text(c, 'OR', W / 2, 600, 60, CINZEL, BROWN, 'center', 255 * ease_out(K(tt, 1.2, .6)), 4, 700)

def quote_scene(t0):
    def fn(c, t, u):
        bg_image(c, t, t0, os.path.join(D, A('p_podium')), blur=12, dim=150)
        a = ease_out(K(t, t0, .8)); text(c, '“', 250, 420, 280, CINZEL, GOLDC, 'center', 220 * a)
        lines = ['The Nike product has become', 'synonymous with slave wages,', 'forced overtime, and arbitrary abuse.']
        for k, s in enumerate(lines): text(c, s, W / 2, 440 + k * 108, 80, ITAL, '#FFFFFF', 'center', 255 * ease_out(K(t, t0 + .4 + k * .7, .8)))
        text(c, 'PHIL KNIGHT  ·  NATIONAL PRESS CLUB, WASHINGTON  ·  MAY 12, 1998', W / 2, 810, 30, MONO, GOLDC, 'center', 255 * a, 4)
        text(c, 'As reported by CNN Money and Business of Fashion', W / 2, 860, 28, POP, CREAM, 'center', 220 * a)
    return fn

def cashflow(t0):
    def fn(c, t, u):
        bg_image(c, t, t0, os.path.join(D, A('s_ship')), blur=14, dim=140)
        text(c, 'THE GROWTH TRAP', W / 2, 250, 72, MONT, GOLDC, 'center', 255 * ease_out(K(t, t0, .5)), 6)
        for k, (s, h) in enumerate([('ORDER MORE SHOES', GOLDC), ('PAY FOR THEM FIRST', ROSE), ('SELL THEM', '#FFFFFF'), ('CASH ARRIVES LATER', '#D8C7AE')]):
            a = ease_out(K(t, t0 + .5 + k * 1.3, .5)); x = 260 + k * 470; s_ = .7 + .3 * a
            c.save(); c.translate(x, H / 2); c.scale(s_, s_); c.translate(-x, -H / 2)
            c.drawRoundRect(skia.Rect(x - 205, H / 2 - 95, x + 205, H / 2 + 95), 18, 18, fp('#1A120C', 220 * a))
            c.drawRoundRect(skia.Rect(x - 205, H / 2 - 95, x + 205, H / 2 + 95), 18, 18, line(4, h, 255 * a))
            text(c, s, x, H / 2 + 14, 36, MONT, h, 'center', 255 * a, 1); c.restore()
            if k < 3: text(c, '›', x + 238, H / 2 + 24, 90, MONT, GOLDC, 'center', 255 * a)
    return fn

LEDGER = [('1938', 'Portland, Oregon'), ('1964', 'Blue Ribbon Sports, $500 each'), ('1975', 'The bank freezes the account'),
          ('1971', 'Keeps control, builds Nike'), ('2025', 'Nike revenue $46.3 billion (fiscal year)'),
          ('2026', 'About $25 billion, family (Forbes, Bloomberg est.)'), ('1990s', 'The factory labour scandal')]
LEDGER_KEYS = ['BORN', 'FIRST VENTURE', 'LOWEST POINT', 'TURNING POINT', 'EMPIRE', 'EST. NET WORTH', 'THE PRICE']
def ledger_page(c, t, u):
    c.drawImage(PARCH, 0, 0)
    text(c, 'THE LEDGER', W / 2, 140, 76, CINZEL, INK, 'center', 255, 18, 700)
    text(c, 'Phil Knight  ·  1938 –', W / 2, 200, 40, ITAL, BROWN, 'center'); c.drawLine(260, 235, W - 260, 235, line(3, INK, 230))
    for k, (key, (yr, s)) in enumerate(zip(LEDGER_KEYS, LEDGER)):
        a = ease_out(K(u * 16, .3 + k * .9, .7)); y = 320 + k * 100
        text(c, key, 300, y, 40, CINZEL, BRONZE, 'left', 255 * a, 4, 700); text(c, f'{yr}  ·  {s}', 760, y, 44, HAND, INK, 'left', 255 * a)
        c.drawLine(300, y + 32, W - 300, y + 32, line(1, '#A98C66', 170 * a))
    text(c, 'Estimates are dated and sourced in the description.', W / 2, 1030, 26, POP, BROWN, 'center', 220)

def ledger_line(c, t, t0, t1, year, s):
    a = fade(t, t0, t1, .5, .4)
    if a <= 0: return
    w = 1100; x0 = W / 2 - w / 2; y0 = H - 210
    c.save(); c.clipRect(skia.Rect(x0, y0, x0 + w, y0 + 120)); p = skia.Paint(); p.setAlphaf(.96 * a); c.drawImage(PARCH, x0 - 400, y0 - 480, skia.SamplingOptions(), p); c.restore()
    c.drawRect(skia.Rect(x0, y0, x0 + w, y0 + 120), line(2, BRONZE, 220 * a))
    text(c, 'THE LEDGER', x0 + 30, y0 + 42, 24, CINZEL, BRONZE, 'left', 255 * a, 6, 700)
    full = f'{year}  ·  {s}'; text(c, full[:int(len(full) * K(t, t0 + .3, 1.2))], x0 + 30, y0 + 98, 46, HAND, INK, 'left', 255 * a)

def cr(f):
    p = os.path.join(D, 'media', f + '.credit.txt')
    return ('Photo: ' + open(p, encoding='utf-8').read().splitlines()[0]) if os.path.exists(p) else ''

# ================================================================= COLD OPEN
fin.img(0, A('co_desk'), frm=(.5, .5, 1.0), to=(.5, .45, 1.3), tr='cut', ai=isai(A('co_desk')))
fin.kin(T('A small shoe company') - .1, ['RECORD', 'SALES'], 'A small shoe company in Oregon', bg=A('s_trunk'), hl=('RECORD',), size=170)
fin.img(T('And it cannot pay') - .1, A('co_bank'), frm=(.5, .5, 1.05), to=(.55, .5, 1.3), tr='whip', ai=isai(A('co_bank')))
fin.kin(T('The bank freezes') - .1, ['ACCOUNT', 'FROZEN'], bg=A('co_bank'), hl=('FROZEN',), accent=ROSE, size=170, tr='flash'); fin.hit(T('freezes'), 1.2)
fin.kin(T('As the founder tells it') - .1, ['THE BANK CALLS', 'THE FBI'], 'As Phil Knight tells it in his memoir, Shoe Dog (2016)', bg=A('co_phone'), hl=('FBI',), size=130)
RUN1 = fin.img(T('The founder is') - .1, 'media/runners_1958.jpg', frm=(.6, .32, 1.25), to=(.62, .3, 1.5), depth=True, tr='flash')
fin.img(T('An accountant by') - .1, A('s_ledger'), frm=(.5, .5, 1.0), to=(.48, .5, 1.25), tr='whip', ai=isai(A('s_ledger')))
fin.img(T('He has bet everything') - .1, 'media/waffle_racer.jpg', frm=(.5, .45, 1.5), to=(.5, .4, 2.0), tr='zoom')
fin.kin(T('His company is still') - .1, ['BLUE RIBBON', 'SPORTS'], bg=A('b_track'), hl=('BLUE',), size=150)
fin.shoe(film.end('new name') + .45, 'media/cut/air_jordan_1.png' if not HAVE('media/cut/nike_cortez.png') else 'media/cut/nike_cortez.png', 'NIKE', 'A NEW NAME', None, None, tr='flash')
fin.hit(film.end('new name') + .5, 1.0)

# ================================================================= I · THE BEGINNING
fin.img(CH('THE BEGINNING') + 1.6, P('burnside_1937.jpg', 'deady_hall_1951.jpg'), frm=(.5, .5, 1.0), to=(.55, .48, 1.2), tr='fade')
fin.lite(T('His father, Bill') - .1, ['A LAWYER', 'TURNED PUBLISHER'], "Knight's father, Bill", bg=P('burnside_1937.jpg', 'deady_hall_1951.jpg'), hl=('PUBLISHER',), size=120)
fin.img(T('The boy found') - .1, A('b_track'), frm=(.5, .55, 1.0), to=(.55, .55, 1.25), tr='whip', ai=isai(A('b_track')))
fin.stack(T('At the University of Oregon') - .1, [('media/runners_1958.jpg', 'Oregon track team, 1958'), ('media/bowerman_1958.jpg', 'Coach Bill Bowerman'), ('media/knight_1957.jpg', 'Phil Knight, 1957')], 'UNIVERSITY OF OREGON', bg=A('b_track'))
fin.img(T('for a coach named') - .1, 'media/bowerman_1958.jpg', card=.5, label='Bill Bowerman, Oregon track coach, 1958', tr='flash')
fin.img(T('Bowerman was always') - .1, 'media/knight_bowerman_1958.jpg', frm=(.4, .45, 1.0), to=(.45, .45, 1.3), depth=True, tr='zoom')
fin.img(T('Remember that name') - .1, A('b_spikes'), frm=(.5, .5, 1.1), to=(.5, .5, 1.4), tr='zoom', ai=isai(A('b_spikes')))
fin.img(T('Knight graduated') - .1, 'media/deady_hall_1951.jpg', frm=(.5, .4, 1.0), to=(.5, .35, 1.25), tr='whip')
fin.lite(T('He served a year') - .1, ['ONE YEAR IN THE', 'U.S. ARMY'], bg='media/deady_hall_1951.jpg', hl=('ARMY',), size=120)
fin.img(T('Then he went to Stanford') - .1, P('stanford_knight_center.jpg', 'deady_hall_1951.jpg'), frm=(.5, .5, 1.0), to=(.58, .5, 1.25), tr='zoom')
fin.img(T('There, in') - .1, A('b_library'), frm=(.5, .5, 1.0), to=(.5, .45, 1.25), tr='fade', ai=isai(A('b_library')))
fin.split(T('It asked one question') - .1, (A('b_camera_shoes'), 'Japanese cameras', GOLDC), ('media/onitsuka_shop.jpg', 'Japanese shoes?', ROSE), 'HIS 1962 CLASS PAPER', badge='→')
fin.img(T('It was a class assignment') - .1, 'media/knight_1957.jpg', card=.5, label='Phil Knight, University of Oregon yearbook, 1957', tr='flash')
fin.clip(T('After graduating') - .3, 'media/map1_westcoast.mp4', tr='burn')
fin.img(T('arrived in Kobe') - .3, A('b_kobe1962'), frm=(.5, .5, 1.0), to=(.55, .5, 1.25), tr='zoom', ai=isai(A('b_kobe1962')))
fin.img(T('By his own account') - .2, P('asics_hq_kobe.jpg', 'kobe_harbor.jpg'), frm=(.5, .5, 1.0), to=(.5, .45, 1.2), tr='whip')
fin.kin(T('He thought of the blue') - .1, ['BLUE RIBBON', 'SPORTS'], 'By his own account, named after the ribbons from his running days', bg=A('b_track'), hl=('BLUE',), size=150)
fin.img(T('He left Japan') - .1, A('b_factory'), frm=(.5, .5, 1.0), to=(.55, .5, 1.25), tr='zoom', ai=isai(A('b_factory')))
fin.img(T('western United States') - .4, 'media/onitsuka_shop.jpg', frm=(.5, .45, 1.0), to=(.5, .4, 1.25), tr='flash')

# ================================================================= II · THE STRUGGLE
fin.img(CH('THE STRUGGLE') + 1.6, A('s_handshake'), frm=(.5, .5, 1.0), to=(.5, .5, 1.25), tr='fade', ai=isai(A('s_handshake')))
fin.num(T('Each man put in') - .1, 500, 'Each man put in', 'Knight and Bowerman, 1964', bg=A('s_cash')); fin.hit(T('Each man put in') + 1.5, .8)
fin.img(T('There was no store') - .1, A('s_trunk'), frm=(.5, .5, 1.0), to=(.6, .55, 1.3), tr='zoom', ai=isai(A('s_trunk')))
fin.num(T('In the first year') - .1, 1300, 'Pairs sold in year one', 'about', bg=A('s_trunk'), prefix='', tr='whip')
fin.num(T('Total sales came') - .1, 8000, 'Sales in the first year', 'about, 1964', bg=A('s_cash'))
fin.lite(T('That was not enough') - .1, ['CERTIFIED PUBLIC', 'ACCOUNTANT'], 'Coopers & Lybrand, then Price Waterhouse', bg=A('s_ledger'), hl=('ACCOUNTANT',), size=120)
fin.img(T('He also taught') - .1, A('s_classroom'), frm=(.5, .5, 1.0), to=(.55, .5, 1.25), tr='whip', ai=isai(A('s_classroom')))
fin.lite(T('One of his students') - .1, ['PENNY PARKS'], 'His student. In 1968, his wife.', bg=A('s_classroom'), hl=('PENNY',), size=150)
fin.num(T('By 1965') - .1, 20000, 'Sales, 1965', 'about', bg=A('s_cash'))
fin.lite(T('and Blue Ribbon hired') - .1, ['EMPLOYEE', 'NUMBER ONE'], 'Jeff Johnson', bg=A('b_track'), hl=('ONE',), size=140)
fin.img(T('The business kept growing') - .1, 'media/onitsuka_shop.jpg', frm=(.5, .3, 1.3), to=(.5, .3, 1.6), tr='whip')
fin.custom(T('To sell more shoes') - .1, cashflow(T('To sell more shoes') - .1), tr='zoom')
fin.kin(T('his bank kept asking') - .2, ['SLOW', 'DOWN'], 'His bank, as Knight tells it', bg=A('co_bank'), hl=('SLOW',), accent=ROSE, size=170, tr='flash')
fin.hit(T('stopped extending'), 1.0)
fin.lite(T('He found a lifeline') - .1, ['NISSHO IWAI'], 'A Japanese trading company that helped finance his orders', bg=A('s_ship'), hl=('NISSHO',), size=140, tr='burn')
fin.img(T('He was growing fast') - .1, A('co_phone'), frm=(.5, .5, 1.0), to=(.5, .5, 1.3), tr='whip', ai=isai(A('co_phone')))

# ================================================================= III · THE TURNING POINT
fin.img(CH('THE TURNING POINT') + 1.6, P('asics_hq_kobe.jpg', 'onitsuka_shop.jpg'), frm=(.5, .45, 1.0), to=(.5, .4, 1.2), tr='fade')
fin.clip(T('Onitsuka made every') - .2, 'media/map2_kobe.mp4', tr='burn')
fin.num(T('It pushed for') - .1, 51, 'The stake Onitsuka pushed for', "of Knight's company, 1971", bg=A('t_tea'), prefix='', suffix='%', dur=1.0, color=ROSE); fin.hit(T('It pushed for') + 1.2, 1.2)
fin.custom(T('Knight had a choice') - .1, crossroads, tr='zoom')
fin.kin(T('He chose control') - .1, ['HE CHOSE', 'CONTROL'], bg=A('b_runner_back'), hl=('CONTROL',), size=170, tr='flash'); fin.hit(T('He chose control') + .3, 1.3)
fin.img(T('Blue Ribbon began building') - .1, 'media/nike_campus.jpg', frm=(.5, .4, 1.0), to=(.55, .4, 1.25), tr='whip')
fin.lite(T('Knight asked Carolyn') - .1, ['CAROLYN', 'DAVIDSON'], 'A design student at Portland State University', bg=A('t_sketch'), hl=('DAVIDSON',), size=140)
fin.num(T('She was paid') - .1, 35, 'Paid for the logo, 1971', bg=A('t_sketch'), dur=.8); fin.hit(T('She was paid') + 1.0, 1.0)
fin.shoe(T('Her design became') - .1, 'media/cut/air_jordan_1.png', 'THE SWOOSH', '1971', 'Seen here on an Air Jordan 1', cr('air_jordan_1.jpg'))
fin.lite(T('The brand also needed') - .1, ['DIMENSION', 'SIX'], "Knight's own favourite name, as he tells it", bg=A('co_desk'), hl=('SIX',), accent='#9DB7CC', size=160)
fin.kin(T('Nike', after=T('in a dream')) - .1, ['NIKE'], 'The Greek goddess of victory', bg=A('l_sunrise'), hl=('NIKE',), size=260, tr='flash'); fin.hit(T('Nike', after=T('in a dream')) + .1, 1.3)
fin.img(T('Meanwhile, Bill Bowerman') - .1, A('t_kitchen'), frm=(.5, .5, 1.0), to=(.5, .55, 1.3), tr='whip', ai=isai(A('t_kitchen')))
fin.shoe(T('He was experimenting') - .1, 'media/cut/waffle_racer.png', 'THE WAFFLE SOLE', 'PATENT', 'U.S. Patent No. 3,793,750, granted 1974', cr('waffle_racer.jpg'), side='left')
fin.img(T('at the United States Olympic Trials') - 1.0, A('t_olympic'), frm=(.5, .5, 1.0), to=(.55, .5, 1.25), tr='zoom', ai=isai(A('t_olympic')))
fin.kin(T('That same year') - .1, ['THE DEAL', 'IS OVER'], 'Onitsuka ends the partnership, 1972', bg=A('t_tea'), hl=('OVER',), accent=ROSE, size=160, tr='flash')
fin.lite(T('Knight would later count') - .1, ['THE REAL', 'BEGINNING OF NIKE'], bg=A('l_sunrise'), hl=('BEGINNING',), size=120)
fin.img(T('The two companies went') - .1, A('t_court'), frm=(.5, .5, 1.0), to=(.5, .5, 1.3), tr='whip', ai=isai(A('t_court'))); fin.hit(T('Blue Ribbon won'), 1.2)
if HAVE('media/corsair_cortez.jpg'):
    fin.img(T('and kept the name') - .2, 'media/corsair_cortez.jpg', card=.5, label='Onitsuka Tiger Corsair and Nike Cortez', tr='flash')
    if HAVE('media/cut/nike_cortez.png'): fin.shoe(T('a shoe Bowerman') - .1, 'media/cut/nike_cortez.png', 'CORTEZ', '1974', 'The name stayed with Blue Ribbon', cr('nike_cortez.jpg'))
else:
    fin.kin(T('and kept the name') - .2, ['THE CORTEZ'], 'Designed by Bowerman. The name stayed with Blue Ribbon.', bg=A('t_court'), hl=('CORTEZ',), size=150, tr='flash')

# ================================================================= IV · THE EMPIRE
fin.img(CH('THE EMPIRE') + 1.6, A('co_desk'), frm=(.5, .5, 1.1), to=(.45, .5, 1.3), tr='fade', ai=isai(A('co_desk')))
fin.kin(T('the cash crisis from') - .3, ['ACCOUNT', 'FROZEN'], 'As Knight describes it in Shoe Dog, the bank also contacted the FBI', bg=A('co_bank'), hl=('FROZEN',), accent=ROSE, size=170, tr='flash'); fin.hit(T('the cash crisis from') + .2, 1.0)
fin.kin(T('stepped in and paid') - .1, ['NISSHO IWAI', 'PAYS THE BANK'], bg=A('s_ship'), hl=('PAYS',), size=130, tr='burn')
fin.img(T('Blue Ribbon survived') - .1, A('l_sunrise'), frm=(.5, .5, 1.0), to=(.5, .5, 1.25), tr='zoom', ai=isai(A('l_sunrise')))
fin.lens(T("Bowerman's waffle") - .1, 'media/waffle_racer.jpg', (.53, .425), 'U.S. PATENT No. 3,793,750', z0=(.5, .5, 1.0), mag=1.9, tr='whip')
fin.img(T('Nike went public') - 1.6, A('e_stock'), frm=(.5, .5, 1.0), to=(.55, .5, 1.25), tr='zoom', ai=isai(A('e_stock')))
fin.lite(T('Nike went public') + .2, ['NIKE GOES', 'PUBLIC'], 'December 2, 1980', bg=A('e_stock'), hl=('PUBLIC',), size=160, tr='flash'); fin.hit(T('Nike went public') + .3, 1.0)
fin.img(T('The man who once') - .1, P('nike_hq_2010.jpg', 'nike_campus.jpg'), frm=(.5, .5, 1.0), to=(.55, .5, 1.2), depth=True, tr='zoom')
fin.kin(T('Then came the bet') - .1, ['THE BET'], bg=A('e_arena'), hl=('BET',), size=240, tr='flash'); fin.hit(T('Then came the bet') + .3, 1.2)
fin.img(T('Nike signed a rookie') - 1.2, 'media/jordan_jersey_1984.jpg', frm=(.5, .32, 1.0), to=(.5, .28, 1.25), depth=True, tr='zoom')
fin.shoe(T('The first Air Jordan') - .1, 'media/cut/air_jordan_1.png', 'AIR JORDAN 1', '1985', 'First released in 1985', cr('air_jordan_1.jpg'))
fin.num(T('By most accounts') - .1, 100_000_000, 'First-year Air Jordan sales', 'more than, by most accounts', bg=A('e_arena'), tr='whip')
fin.img(T("Nike's advertising agency") - 1.4, 'media/jordan_dunk_1985.jpg', frm=(.5, .4, 1.0), to=(.5, .35, 1.3), tr='zoom')
fin.kin(T('Just Do It') - .1, ['JUST', 'DO IT.'], 'Wieden+Kennedy, 1988  ·  written by Dan Wieden', bg=A('e_city'), hl=('DO', 'IT.'), size=200, tr='flash'); fin.hit(T('Just Do It'), 1.3)
fin.img(T('Nike was no longer') - .1, A('e_city'), frm=(.5, .5, 1.0), to=(.55, .5, 1.25), tr='whip', ai=isai(A('e_city')))
fin.num(T('In its 2025') - .1, 46_300_000_000, 'Nike revenue, fiscal 2025', 'Source: Nike Form 10-K (year to May 31, 2025)', bg='media/nike_campus.jpg', dur=1.8)

# ================================================================= V · THE PRICE
fin.img(CH('THE PRICE') + 1.6, P('nike_hq_2010.jpg', 'nike_campus.jpg'), frm=(.3, .5, 1.3), to=(.35, .5, 1.5), tr='fade')
fin.kin(T('Nike did not own') - .1, ['NIKE DID NOT OWN', 'THE FACTORIES'], 'Contractors in Asia made its shoes', bg=A('p_factory'), hl=('FACTORIES',), size=110)
fin.kin(T('In the 1990s') - .1, ['LOW PAY.', 'LONG HOURS.', 'ABUSE.'], 'What activists, journalists and students accused those factories of', bg=A('p_factory'), hl=('ABUSE.',), accent=ROSE, size=110, tr='whip')
fin.img(T('On May') - .1, A('p_podium'), frm=(.5, .5, 1.0), to=(.5, .5, 1.25), tr='zoom', ai=isai(A('p_podium')))
fin.img(T('Knight stood') - .1, 'media/knight_1996.png', card=.5, label='Phil Knight at a White House event on working conditions, 1996', tr='flash')
fin.custom(T('The Nike product has') - .3, quote_scene(T('The Nike product has') - .3), tr='fade')
fin.lite(T('He announced reforms') - .1, ['REFORMS', 'ANNOUNCED'], 'Including a higher minimum age for factory workers', bg=A('p_podium'), hl=('REFORMS',), size=150)
fin.kin(T('Critics said') - .1, ['NOT FAR', 'ENOUGH'], 'said critics', bg=A('p_factory'), hl=('ENOUGH',), accent=ROSE, size=160, tr='whip')
fin.img(T('The cost was personal') - .1, 'media/matt_knight_arena.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.2), depth=True, tr='burn')
fin.lite(T('Later that year') - .1, ['STEPS DOWN', 'AS CEO'], 'November 2004  ·  chairman until 2016', bg=P('nike_hq_2010.jpg', 'nike_campus.jpg'), hl=('CEO',), size=150)

# ================================================================= VI · THE LEGACY
fin.stack(CH('THE LEGACY') + 1.6, [('media/knight_1957.jpg', '1957'), ('media/runners_1958.jpg', '1958'), ('media/knight_1996.png', '1996'), ('media/knight_2010.jpg', '2010')], 'PHIL KNIGHT, IN FOUR PHOTOS', bg=A('l_sunrise'), tr='fade')
fin.lite(T('He called it') - .1, ['SHOE DOG'], 'Memoir, 2016', bg=A('co_desk'), hl=('DOG',), size=220, tr='flash')
fin.bars(T('He has also given') - .1, [('Stanford, 2016', 400, GOLDC), ('OHSU challenge, met 2015', 500, GOLDC), ('OHSU pledge, 2025', 2000, GOLDC), ('Univ. of Oregon, 2026', 1000, GOLDC)],
         'Selected Knight gifts, millions of dollars', fmt=lambda v: f'${v:,.0f}M', stagger=1.6); fin._tag('zoom')
fin.img(T('And in September') - .1, A('l_campus'), frm=(.5, .5, 1.0), to=(.55, .5, 1.25), tr='whip', ai=isai(A('l_campus')))
fin.num(T('In late 2026') - .1, 25_000_000_000, "Knight family's estimated fortune", 'late 2026  ·  Forbes and Bloomberg estimates', bg='media/nike_campus.jpg', dur=1.6)
fin.img(T('Most of it is still') - .1, 'media/nike_campus.jpg', frm=(.5, .4, 1.0), to=(.5, .4, 1.2), tr='whip')
fin.lite(T('But the most important') - .1, ['THE MOST IMPORTANT', 'NUMBER'], bg=A('l_sunrise'), hl=('NUMBER',), size=120)
fin.num(film.end('much smaller') + .4, 500, 'Each man put in', 'January 25, 1964', bg=A('s_handshake'), dur=1.0); fin.hit(film.end('much smaller') + 1.4, 1.0)
fin.img(T('That is what each man') - .1, 'media/knight_bowerman_1958.jpg', frm=(.5, .5, 1.0), to=(.5, .5, 1.25), depth=True, tr='zoom')
fin.custom(T("Phil Knight's story") - .1, ledger_page, tr='burn')
fin.img(T('Somewhere in your life') - .1, A('b_runner_back'), frm=(.5, .5, 1.0), to=(.5, .45, 1.3), tr='fade', ai=isai(A('b_runner_back')))
fin.kin(T('If they walked away') - .1, ['WHAT HAVE YOU BUILT', 'THAT IS YOURS?'], bg=A('l_sunrise'), hl=('YOURS?',), size=104)
fin.kin(T('Next Saturday') - .1, ['NEXT SATURDAY'], 'Jensen Huang  ·  The story before the fortune', bg=A('e_city'), hl=('SATURDAY',), size=150, tr='flash')

# ================================================================= overlays
_CR = []
def _credits():
    if _CR: return _CR
    sh = sorted(fin.shots, key=lambda s: s['t0'])
    for i, s in enumerate(sh):
        t1 = sh[i + 1]['t0'] - .2 if i + 1 < len(sh) else film.end_time
        if s['kind'] == 'photo' and not s.get('ai'): _CR.append((s['t0'] + .3, t1, cr(os.path.basename(s['src']))))
    return _CR

LEDGER_LINES = [('THE STRUGGLE', '1962', 'Rights to sell Tiger shoes in the western U.S.'), ('THE TURNING POINT', '1964', 'Blue Ribbon Sports founded, $500 each'),
                ('THE EMPIRE', '1972', 'First Nike shoes, Olympic Trials, Eugene'), ('THE PRICE', '1980', 'Nike goes public'),
                ('THE LEGACY', '1998', 'Knight answers the factory critics in public')]

@fin.screen
def words(c, t):
    for t0, t1, s in _credits():
        if s: credit_line(c, t, t0, t1, s)
    datestamp(c, t, .05, T('A small shoe company') - .3, 'PORTLAND, OREGON  ·  1975', 'A SHOE COMPANY RUNS OUT OF CASH')
    if T('The founder is') + .2 < t < T('An accountant by') - .2:
        x, y, k = track(fin, RUN1, t, .615, .18); ring(c, t, T('The founder is') + .3, T('An accountant by') - .3, x, y, 70 * k, 88 * k, 'PHIL KNIGHT, 1958')
    year_badge(c, t, CH('THE BEGINNING') + 2.6, T('His father, Bill') - .3, 1938, 'Born February 24')
    if HAVE('media/burnside_1937.jpg'): tag(c, t, CH('THE BEGINNING') + 2.8, T('His father, Bill') - .3, 'Portland, Oregon', 'Burnside Street, 1937', 'His hometown')
    tag(c, t, T('Bowerman was always') + .2, T('Remember that name') - .3, 'Bowerman advises his runners', 'Phil Knight among them, 1958', 'Oregon')
    year_badge(c, t, T('Knight graduated') + .1, T('He served a year') - .3, 1959, 'Business degree')
    tag(c, t, T('Knight graduated') + .2, T('He served a year') - .3, 'University of Oregon', 'Deady Hall, 1951', 'Campus')
    year_badge(c, t, T('Then he went to Stanford') + .2, T('It asked one question') - .3, 1962, 'Stanford MBA')
    if HAVE('media/stanford_knight_center.jpg'): tag(c, t, T('Then he went to Stanford') + .2, T('There, in') - .3, 'Stanford Graduate School of Business', 'Knight Management Center (photo: 2011)', 'Stanford')
    tag(c, t, T('By his own account') + .2, T('He thought of the blue') - .3, 'Kobe, Japan',
        'ASICS (formerly Onitsuka) headquarters (photo: 2015)' if HAVE('media/asics_hq_kobe.jpg') else 'Kobe harbor (photo: 2019)', 'November 1962')
    tag(c, t, T('western United States') - .2, CH('THE STRUGGLE') - 5.0, 'Onitsuka Tiger', 'A Tiger shop in 2016: the brand Knight first sold', 'The supplier')
    year_badge(c, t, CH('THE STRUGGLE') + 2.6, T('Each man put in') - .3, 1964, 'January 25')
    stamp(c, t, T('stopped extending'), 'NO MORE CREDIT', ROSE, y=H - 200, size=120, t1=T('He found a lifeline') - .2)
    year_badge(c, t, CH('THE TURNING POINT') + 2.6, T('Onitsuka made every') - .4, 1971, 'The threat')
    tag(c, t, T('Blue Ribbon began building') + .2, T('Knight asked Carolyn') - .3, 'Nike campus, Beaverton', 'What the brand became (photo: 2013)', 'Today')
    stamp(c, t, T('His team hated'), 'REJECTED', ROSE, y=H - 200, size=140, t1=T('Then Jeff Johnson') - .2)
    year_badge(c, t, T('at the United States Olympic Trials') - .8, T('That same year') - .3, 1972, 'Olympic Trials')
    year_badge(c, t, T('In 1974') - .2, T('and kept the name') - .3, 1974, 'The verdict')
    stamp(c, t, T('Blue Ribbon won'), 'WON', GOLDC, y=H - 200, size=170, t1=T('and kept the name') - .2)
    year_badge(c, t, T('the cash crisis from') - .2, T('Blue Ribbon survived') - .3, 1975, 'The crisis')
    tag(c, t, T("Bowerman's waffle") + .2, T('Nike went public') - 1.8, 'The Waffle Trainer', "Nike's first blockbuster", 'The sole')
    tag(c, t, T('The man who once') + .2, T('Then came the bet') - .3, 'Nike World Headquarters', 'Beaverton, Oregon (photo: 2010)' if HAVE('media/nike_hq_2010.jpg') else 'Beaverton, Oregon (photo: 2013)', 'Public company')
    year_badge(c, t, T('Nike signed a rookie') - 1.0, T('The first Air Jordan') - .3, 1984, 'The signing')
    name_tag(c, t, T('Nike signed a rookie') - .6, T('The first Air Jordan') - .3, 'Michael Jordan', 'Chicago Bulls, September 12, 1984', None, x=120, y=560)
    year_badge(c, t, T("Nike's advertising agency") - 1.2, T('Just Do It') - .3, 1988, 'Three words')
    tag(c, t, T("Nike's advertising agency") - 1.0, T('Just Do It') - .3, 'Michael Jordan', 'NBA Slam Dunk Contest, 1985', 'Air')
    year_badge(c, t, T('On May') + .1, T('The Nike product has') - .5, 1998, 'May 12')
    tag(c, t, T('The cost was personal') + .2, T('Later that year') - .3, 'Matthew Knight Arena, Eugene', 'Named in memory of his son', '2004')
    tag(c, t, T('And in September') + .2, T('In late 2026') - .3, 'University of Oregon', '$1 billion for an engineering college, September 2026', 'The gift')
    flipdate(c, t, CH('THE STRUGGLE') + 2.0, CH('THE STRUGGLE') + 7.5, 'JAN', '25', '1964')
    flipdate(c, t, T('Nike went public') - 1.4, T('The man who once') - .3, 'DEC', '2', '1980')
    flipdate(c, t, T('On May') - .1, T('Knight stood') + 1.5, 'MAY', '12', '1998')
    for ch, yr in (('THE BEGINNING', 1938), ('THE STRUGGLE', 1964), ('THE TURNING POINT', 1971), ('THE EMPIRE', 1975), ('THE PRICE', 1998), ('THE LEGACY', 2016)):
        ribbon(c, t, CH(ch) + 2.4, CH(ch) + 7.5, yr)
    for ch, yr, s in LEDGER_LINES: ledger_line(c, t, CH(ch) - 4.6, CH(ch) - .2, yr, s)

film.music = {'hits': [h for h, _ in fin.hits], 'drops': [(T('He chose control') - 1.6, T('He chose control') - .2), (T('The Nike product has') - .5, T('arbitrary abuse') + 1.0)]}
fin.render()
film.main()
