import json, re, sys, datetime, statistics, collections
sys.path.insert(0, '/root/.claude/skills/synced/434226c3-e4ed-43c2-a4b2-cb6b15493670_9841b9d8-e2dc-4087-9dcd-313f714223f1/yt-viral')
from swipe import classify
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.formula import ArrayFormula
from openpyxl.formatting.rule import CellIsRule, DataBarRule
from openpyxl.chart import BarChart, Reference

SP = '/tmp/claude-0/-home-user-Dhruv/c2435671-202b-5a8a-84fa-3eefb75a44a8/scratchpad/'
OUT = '/home/user/Dhruv/billionaire-documentary-channel/channel/reports/shorts_outlier_report_2026-12-05.xlsx'
PLAN = '/home/user/Dhruv/billionaire-documentary-channel/channel/shorts_plan_2wk_dec2026.md'
data = json.load(open(SP + 'collected.json'))

NAVY, GOLD, CRIM, LIGHT = '1D3557', 'E7C26A', 'E63946', 'F4F1EA'
F = 'Arial'
def hdr(ws, row, labels, widths=None):
    for i, l in enumerate(labels, 1):
        c = ws.cell(row, i, l); c.font = Font(name=F, bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor=NAVY)
        c.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center')
    if widths:
        for i, w in enumerate(widths): ws.column_dimensions[chr(65 + i)].width = w
    ws.freeze_panes = f'A{row + 1}'
def body(ws, r0=2):
    thin = Side(style='thin', color='DDDDDD')
    for row in ws.iter_rows(min_row=r0):
        for c in row:
            if c.font is None or c.font.name != F or not c.font.bold:
                c.font = Font(name=F, size=10, color=c.font.color.rgb if c.font and c.font.color and isinstance(c.font.color.rgb, str) else '000000', bold=c.font.bold if c.font else False)
            c.alignment = Alignment(wrap_text=True, vertical='top', horizontal=c.alignment.horizontal)
            c.border = Border(bottom=thin)
def title(ws, text, sub):
    ws['A1'] = text; ws['A1'].font = Font(name=F, size=16, bold=True, color=NAVY)
    ws['A2'] = sub; ws['A2'].font = Font(name=F, size=10, italic=True, color='666666')

MARKET = {'Think School': 'India', 'Sahil Bhadviya': 'India', 'warikoo': 'India', 'Kalamkaar': 'India', 'Dhruv Rathee': 'India',
          'ColdFusion': 'Global (AU)', 'Economics Explained': 'Global (AU)'}
NOTE = {'Kalamkaar': 'Off-niche (music label): context only', 'Dhruv Rathee': 'General explainer, huge base', 'Asher Uncovers': 'Story/drama format',
        'MagnatesMedia': 'Direct competitor (business stories)', 'Logically Answered': 'Direct competitor (company stories)',
        'How Money Works': 'Direct competitor (money stories)', 'Think School': 'Direct competitor (India business)',
        'School of Hard Knocks': 'Interview clips: "He made $X" format', 'warikoo': 'India money questions (Hindi)',
        'ColdFusion': 'Tech/business documentary', 'Forbes': 'News peg: billionaire news', 'CNBC': 'News / business',
        'CNBC Make It': 'Money lifestyle', 'Business Insider': 'Business features', 'Economics Explained': 'Economics explainer',
        'Graham Stephan': 'Personal finance', 'Sahil Bhadviya': 'India stocks'}

wb = Workbook()
# ---------- All Shorts (data) ----------
al = wb.active; al.title = 'All Shorts'
chans = sorted({d['channel'] for d in data})
N = len(data); last = N + 1
hdr(al, 1, ['Channel', 'Title', 'Views', 'Duration (s)', 'URL', 'Channel median views', 'Outlier multiple', 'Title formula (judgement)', 'Outlier?'],
    [22, 60, 12, 10, 36, 14, 11, 24, 10])
rows = sorted(data, key=lambda d: (d['channel'], -d['views']))
for i, d in enumerate(rows, 2):
    al.append([d['channel'], d['title'], d['views'], d['duration'], d['url'],
               f"=INDEX(Channels!$C$5:$C${4+len(chans)},MATCH(A{i},Channels!$A$5:$A${4+len(chans)},0))",
               f"=IFERROR(C{i}/F{i},0)", classify(d['title']), f'=IF(G{i}>=2,"Outlier","")'])
    al[f'C{i}'].number_format = '#,##0'; al[f'F{i}'].number_format = '#,##0'; al[f'G{i}'].number_format = '0.0"x"'
    for col in 'ABCDEH': al[f'{col}{i}'].font = Font(name=F, size=10, color='0000FF')
al.auto_filter.ref = f'A1:I{last}'
body(al)

# ---------- Channels ----------
ch = wb.create_sheet('Channels', 0)
title(ch, 'Competitor Channels Scanned', 'Latest ~60 public Shorts per channel, read 5 Dec 2026 with yt-dlp (no login). Median = typical Short on that channel.')
hdr(ch, 4, ['Channel', 'Market', 'Median views', 'Shorts scanned', 'Best Short views', 'Best multiple', 'Outliers ≥2x', 'Outliers ≥10x', 'Relevance'],
    [24, 13, 14, 11, 15, 11, 11, 11, 38])
for j, c in enumerate(chans, 5):
    ch[f'A{j}'] = c; ch[f'B{j}'] = MARKET.get(c, 'US / UK')
    ch[f'C{j}'] = ArrayFormula(f'C{j}', f"=MEDIAN(IF('All Shorts'!$A$2:$A${last}=A{j},'All Shorts'!$C$2:$C${last}))")
    ch[f'D{j}'] = f"=COUNTIF('All Shorts'!$A$2:$A${last},A{j})"
    ch[f'E{j}'] = f"=_xlfn.MAXIFS('All Shorts'!$C$2:$C${last},'All Shorts'!$A$2:$A${last},A{j})"
    ch[f'F{j}'] = f"=IFERROR(E{j}/C{j},0)"
    ch[f'G{j}'] = f"=COUNTIFS('All Shorts'!$A$2:$A${last},A{j},'All Shorts'!$G$2:$G${last},\">=2\")"
    ch[f'H{j}'] = f"=COUNTIFS('All Shorts'!$A$2:$A${last},A{j},'All Shorts'!$G$2:$G${last},\">=10\")"
    ch[f'I{j}'] = NOTE.get(c, '')
    for col, fmt in zip('CDEFGH', ['#,##0', '0', '#,##0', '0.0"x"', '0', '0']): ch[f'{col}{j}'].number_format = fmt
cl = 4 + len(chans)
body(ch, 5)
ch.conditional_formatting.add(f'F5:F{cl}', DataBarRule(start_type='min', end_type='max', color=GOLD))

# ---------- Top Outliers ----------
to = wb.create_sheet('Top Outliers', 1)
title(to, 'Top Outliers (3x or more over their own channel)', 'Multiple = views ÷ that channel\'s median. The formula label judges the TITLE only, not why the video worked.')
hdr(to, 4, ['Rank', 'Multiple', 'Views', 'Channel', 'Title', 'Title formula', 'Market', 'URL'], [7, 11, 13, 22, 62, 22, 13, 36])
med = {c: statistics.median(d['views'] for d in data if d['channel'] == c) for c in chans}
idx = {id(d): i for i, d in enumerate(rows, 2)}
top = sorted([d for d in rows if d['views'] / med[d['channel']] >= 3], key=lambda d: -d['views'] / med[d['channel']])
for k, d in enumerate(top, 5):
    r = idx[id(d)]
    to.append([k - 4, f"='All Shorts'!G{r}", f"='All Shorts'!C{r}", f"='All Shorts'!A{r}", f"='All Shorts'!B{r}", f"='All Shorts'!H{r}",
               MARKET.get(d['channel'], 'US / UK'), f"='All Shorts'!E{r}"])
    to[f'B{k}'].number_format = '0.0"x"'; to[f'C{k}'].number_format = '#,##0'
body(to, 5)
for k in range(5, 5 + len(top)):
    for col in 'BCDEFH': to[f'{col}{k}'].font = Font(name=F, size=10, color='008000')
to.conditional_formatting.add(f'B5:B{4+len(top)}', CellIsRule(operator='greaterThanOrEqual', formula=['50'], fill=PatternFill('solid', fgColor='FDE2E4'), font=Font(name=F, bold=True, color=CRIM)))

# ---------- Formula Breakdown ----------
fb = wb.create_sheet('Title Formulas', 2)
title(fb, 'Which Title Formulas Show Up Among Outliers', 'Counts only Shorts at 2x or more. Labels are a judgement on the title text (21-formula hook library).')
hdr(fb, 4, ['Title formula', 'Outliers (≥2x)', 'Share of outliers', 'Avg multiple', 'Best multiple'], [26, 14, 15, 13, 13])
cats = sorted({classify(d['title']) for d in data})
for j, c in enumerate(cats, 5):
    fb[f'A{j}'] = c
    fb[f'B{j}'] = f"=COUNTIFS('All Shorts'!$H$2:$H${last},A{j},'All Shorts'!$G$2:$G${last},\">=2\")"
    fb[f'C{j}'] = f"=IFERROR(B{j}/SUM($B$5:$B${4+len(cats)}),0)"
    fb[f'D{j}'] = f"=IFERROR(AVERAGEIFS('All Shorts'!$G$2:$G${last},'All Shorts'!$H$2:$H${last},A{j},'All Shorts'!$G$2:$G${last},\">=2\"),0)"
    fb[f'E{j}'] = f"=_xlfn.MAXIFS('All Shorts'!$G$2:$G${last},'All Shorts'!$H$2:$H${last},A{j})"
    fb[f'C{j}'].number_format = '0.0%'; fb[f'D{j}'].number_format = '0.0"x"'; fb[f'E{j}'].number_format = '0.0"x"'
fl = 4 + len(cats)
fb[f'A{fl+1}'] = 'Total'; fb[f'A{fl+1}'].font = Font(name=F, bold=True)
fb[f'B{fl+1}'] = f'=SUM(B5:B{fl})'; fb[f'B{fl+1}'].font = Font(name=F, bold=True)
body(fb, 5)
chart = BarChart(); chart.type = 'bar'; chart.title = 'Outliers by title formula'; chart.style = 10
chart.add_data(Reference(fb, min_col=2, min_row=4, max_row=fl), titles_from_data=True)
chart.set_categories(Reference(fb, min_col=1, min_row=5, max_row=fl))
chart.legend = None; chart.roundedCorners = False; chart.title.overlay = False
chart.x_axis.delete = False; chart.y_axis.delete = False; chart.height = 9; chart.width = 16
chart.series[0].graphicalProperties.solidFill = NAVY
fb.add_chart(chart, 'G4')

# ---------- 30 Shorts Plan ----------
pl = wb.create_sheet('30 Shorts Plan', 3)
title(pl, '30 Shorts Topics: Sun 6 – Sun 20 Dec 2026', 'Slot A 07:30 IST (US evening) · Slot B 18:30 IST (locked slot). ★ = top 6, post first if you keep Mon/Wed/Fri. ⚠ = re-check live numbers on the day.')
hdr(pl, 4, ['#', 'Priority', 'Date', 'Slot (IST)', 'On-screen title', 'Hook (first 2 s)', 'Core verified fact', 'Formula & evidence', 'Market', 'Re-check?', 'Status'],
    [5, 9, 12, 9, 34, 40, 58, 26, 9, 10, 12])
lines = [l for l in open(PLAN).read().splitlines() if re.match(r'\| \d+( ★)? \|', l)]
for k, l in enumerate(lines, 5):
    num, day, ttl, hook, fact, form, mkt = [c.strip() for c in l.strip().strip('|').split('|')]
    d, slot = [x.strip() for x in day.split('·')]
    dt = datetime.date(2026, 12, int(d.split()[1]))
    fact_c = fact.replace('**', '')
    pl.append([int(num.replace('★', '')), '★ Top 6' if '★' in num else '', dt, '07:30' if slot == 'A' else '18:30', ttl.replace('**', ''),
               hook.strip('"'), fact_c.replace('⚠ ', ''), form.replace('**', ''), mkt, 'Yes' if '⚠' in fact else '', 'Idea'])
    pl[f'C{k}'].number_format = 'ddd d mmm'
    pl[f'K{k}'].fill = PatternFill('solid', fgColor='FFFF00')
pe = 4 + len(lines)
body(pl, 5)
for k in range(5, pe + 1):
    if pl[f'B{k}'].value: pl[f'B{k}'].font = Font(name=F, size=10, bold=True, color=CRIM)
    if pl[f'J{k}'].value: pl[f'J{k}'].font = Font(name=F, size=10, bold=True, color=CRIM)
pl[f'A{pe+2}'] = 'Legend: edit only the yellow Status column (Idea → Scripted → Voiced → Edited → Scheduled → Posted). Everything else is the plan.'
pl[f'A{pe+2}'].font = Font(name=F, size=9, italic=True, color='666666')

# ---------- Summary ----------
sm = wb.create_sheet('Summary', 0)
sm.column_dimensions['A'].width = 38; sm.column_dimensions['B'].width = 24; sm.column_dimensions['C'].width = 70
title(sm, 'Billionaires Unfold: Shorts Outlier Report', 'Prepared 5 Dec 2026 · competitor Shorts scan + 2-week Shorts plan (6–20 Dec 2026)')
r = 4
def sec(t):
    global r
    sm[f'A{r}'] = t; sm[f'A{r}'].font = Font(name=F, size=12, bold=True, color='FFFFFF')
    for col in 'ABC': sm[f'{col}{r}'].fill = PatternFill('solid', fgColor=NAVY)
    r += 1
def kv(k, v, note='', fmt=None, bold=False):
    global r
    sm[f'A{r}'] = k; sm[f'B{r}'] = v; sm[f'C{r}'] = note
    sm[f'A{r}'].font = Font(name=F, size=10, bold=True); sm[f'B{r}'].font = Font(name=F, size=11, bold=True, color=CRIM if bold else NAVY)
    sm[f'C{r}'].font = Font(name=F, size=10, color='444444'); sm[f'C{r}'].alignment = Alignment(wrap_text=True, vertical='top')
    sm[f'B{r}'].alignment = Alignment(horizontal='left', vertical='top'); sm[f'A{r}'].alignment = Alignment(vertical='top', wrap_text=True)
    if fmt: sm[f'B{r}'].number_format = fmt
    r += 1
sec('1. Channel check')
kv('@BillionairesUnfold on YouTube', 'Not found (404)', 'Handle not claimed yet or channel not public, so there is no own-channel data. Claim the handle before launch.', bold=True)
kv('vidIQ connected channel', 'Toon Tales Ki Duniya', 'Wrong channel (10 subs, 10 videos). Reconnect vidIQ to Billionaires Unfold once it exists.', bold=True)
kv('vidIQ credits', 0, 'Renews 18 Dec 2026 (150/month). Outliers tool costs 5 credits, so this scan used public listings via yt-dlp instead.')
r += 1
sec('2. Scan at a glance (live formulas)')
kv('Shorts scanned', f"=COUNTA('All Shorts'!A2:A{last})", 'Latest ~60 Shorts per channel', '#,##0')
kv('Competitor channels', f'=COUNTA(Channels!A5:A{cl})', 'US, UK, India and global business channels', '0')
kv('Outliers at 2x or more', f"=COUNTIF('All Shorts'!G2:G{last},\">=2\")", 'Beat their own channel median at least 2x', '0')
kv('Outliers at 10x or more', f"=COUNTIF('All Shorts'!G2:G{last},\">=10\")", 'Breakout ideas', '0')
kv('Biggest outlier multiple', f"=MAX('All Shorts'!G2:G{last})", '"GoPro Is Going Bankrupt?" (Logically Answered, 8.0M views)', '0.0"x"', bold=True)
kv('Most common outlier title formula', '', 'Excludes "Unclassified" (titles that match none of the 21 formulas)')
sm[f'B{r-1}'] = ArrayFormula(f'B{r-1}', f"=INDEX('Title Formulas'!A5:A{fl},MATCH(MAX(IF('Title Formulas'!A5:A{fl}<>\"Unclassified\",'Title Formulas'!B5:B{fl})),'Title Formulas'!B5:B{fl},0))")
r += 1
sec('3. Key findings')
for k, v in [
    ('What the outliers share', 'Each title names ONE real company or person and attaches ONE stake (bankrupt, a $ figure, a death, a contradiction), usually phrased as a question. Generic "billionaire mindset" titles do not appear among the outliers.'),
    ('Biggest pattern: "Is X going bankrupt?"', 'GoPro Is Going Bankrupt? hit 571x; Newegg 3.8x. Company-in-trouble questions are the strongest single format in the scan.'),
    ('"How this person made $X doing Y"', 'How Money Works repeats it at 23x to 43x; School of Hard Knocks "He made $X doing THIS" at 3x to 15x.'),
    ('News pegs work, but expire fast', 'Forbes: "Warren Buffett Dies At 96" 26x, tributes 6x; Anthropic IPO share sale 31x. Buffett died 1 Dec 2026, so Buffett Shorts go first.'),
    ('India: money questions in Hindi', 'warikoo "Kitni Kamai" 21x; "Ambani Ke Paas Zameen" 8x. Consider Hindi captions or titles for India topics.'),
    ('Deliberately excluded', 'Jensen Huang affair and espionage story: conflicting accounts and unproven claims about a living person (defamation risk).'),
    ('Caveat', 'The formula label judges the title only. Thumbnail, timing and the algorithm also affect results. vidIQ search-volume data is not included (0 credits).'),
]:
    kv(k, '', v)
    sm.merge_cells(f'B{r-1}:C{r-1}'); sm[f'B{r-1}'] = v; sm[f'B{r-1}'].font = Font(name=F, size=10); sm[f'B{r-1}'].alignment = Alignment(wrap_text=True, vertical='top')
    sm.row_dimensions[r-1].height = 42
r += 1
sec('4. The 2-week plan (live formulas)')
kv('Shorts topics planned', f"=COUNTA('30 Shorts Plan'!E5:E{pe})", 'Sun 6 – Sun 20 Dec 2026, 2 per day', '0')
kv('India-focused topics', f"=COUNTIF('30 Shorts Plan'!I5:I{pe},\"IN*\")", 'Identity rule: at least 1 in every 5 uploads', '0')
kv('US / UK topics', f"=COUNTIF('30 Shorts Plan'!I5:I{pe},\"US*\")+COUNTIF('30 Shorts Plan'!I5:I{pe},\"UK*\")", '', '0')
kv('Global topics', f"=COUNTIF('30 Shorts Plan'!I5:I{pe},\"G\")", '', '0')
kv('Top-6 priority (★)', f"=COUNTIF('30 Shorts Plan'!B5:B{pe},\"★*\")", 'Post these first if you keep the Mon/Wed/Fri schedule', '0')
kv('Need live re-check on the day', f"=COUNTIF('30 Shorts Plan'!J5:J{pe},\"Yes\")", 'GoPro status, Musk net worth, Ambani vs Adani, IPO size', '0', bold=True)
kv('Posted so far', f"=COUNTIF('30 Shorts Plan'!K5:K{pe},\"Posted\")", 'Updates as you change the Status column', '0')
r += 1
sec('5. Next actions')
for i, a in enumerate(['Claim @BillionairesUnfold and reconnect vidIQ to it.',
                       'Make Shorts #1 and #2 (Buffett) first: news value drops daily.',
                       'Cut #11 to #13 (Phil Knight) from the finished film: all assets exist.',
                       'After 18 Dec: rerun outliers in vidIQ and check keyword volume for each topic.'], 1):
    kv(f'Step {i}', '', a); sm.merge_cells(f'B{r-1}:C{r-1}'); sm[f'B{r-1}'] = a; sm[f'B{r-1}'].font = Font(name=F, size=10)

# ---------- Sources ----------
so = wb.create_sheet('Sources')
title(so, 'Sources', 'News facts used in the plan. Competitor data: public YouTube Shorts listings, read 5 Dec 2026.')
hdr(so, 4, ['Topic', 'Source', 'URL'], [30, 34, 90])
for t, s, u in [
    ('Buffett death (1 Dec 2026)', 'Axios', 'https://www.axios.com/2026/12/01/warren-buffett-dies-berkshire-hathaway-obitutary'),
    ('Buffett death', 'ABC7 Chicago', 'https://abc7chicago.com/story/warren-buffett-legendary-investor-philanthropist-dies-age-96/20108246/'),
    ('Buffett fortune and children\'s trust', 'Fortune', 'https://fortune.com/2026/12/01/warren-buffett-children-inheritance-160-billion-foundations-susie-howard-peter/'),
    ('Buffett fortune plan', 'Fox Business', 'https://www.foxbusiness.com/business-leaders/where-warren-buffetts-157b-fortune-goes-next-strict-rule-his-three-kids-must-follow.amp'),
    ('GoPro going-concern warning', 'Bloomberg Law', 'https://news.bloomberglaw.com/bankruptcy-law/gopro-warns-of-going-concern-risk-amid-ai-fueled-memory-crunch'),
    ('GoPro sale review', 'Powersports Business', 'https://powersportsbusiness.com/news/distributors-aftermarket/2026/06/18/gopro-warns-of-going-concern-risk-as-sale-review-continues/'),
    ('Forbes top 10, Dec 2026 (Musk ~$890B)', 'Nairametrics', 'https://nairametrics.com/2026/12/01/top-10-richest-people-in-the-world-as-of-december-2026/'),
    ('Ambani Forbes gainers, Nov 2026', 'YourStory', 'https://yourstory.com/2026/11/-ambani-tops-forbes-global-billionaire-gainers-list-7-bn-wealth-jump-reliance-shares-soar'),
    ('Adani vs Ambani (Hurun 2026)', 'Gulf News', 'https://gulfnews.com/business/gautam-adani-overtakes-mukesh-ambani-as-indias-richest-with-rs922-billion-wealth-1.500685196'),
    ('Anthropic IPO (19 Nov 2026)', 'Interesting Engineering', 'https://interestingengineering.com/ai-robotics/anthropic-ipo-1-5-trillion-valuation'),
    ('Jensen Huang scandal (excluded)', 'SF Standard', 'https://sfstandard.com/2026/11/11/defenders-detractors-disbelief-reaction-jensen-huang-s-scandal/'),
    ('Jensen Huang scandal (excluded)', 'Futurism', 'https://futurism.com/future-society/jensen-huang-scandal-getting-worse'),
]:
    so.append([t, s, u])
body(so, 5)

order = ['Summary', '30 Shorts Plan', 'Top Outliers', 'Channels', 'Title Formulas', 'All Shorts', 'Sources']
wb._sheets = [wb[n] for n in order]
for ws in wb: ws.sheet_view.showGridLines = False
wb['Summary'].sheet_properties.tabColor = CRIM; wb['30 Shorts Plan'].sheet_properties.tabColor = GOLD
wb.active = 0
wb.save(OUT); print('saved', OUT, len(top), 'top outliers', len(lines), 'plan rows')
