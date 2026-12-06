# -*- coding: utf-8 -*-
"""Build plan_30day.xlsx from plan_data.py + research/brand_scan_2026-12-06.csv"""
import csv, datetime as dt, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from plan_data import LONG, SHORTS, BACKUP

HERE = os.path.dirname(os.path.abspath(__file__))
F = "Arial"
HDR = PatternFill("solid", fgColor="2B2118")
HI_FILL = PatternFill("solid", fgColor="FCE9D9")   # Hindi rows
EN_FILL = PatternFill("solid", fgColor="E3ECF7")   # English rows
INPUT = PatternFill("solid", fgColor="FFF2CC")     # user-editable status
thin = Side(style="thin", color="D0C8BE")
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
TIME = {("Long", "Hindi"): "18:00 IST", ("Long", "English"): "22:30 IST (17:00 UK / 12:00 ET)",
        ("Short", "Hindi"): "19:00 IST", ("Short", "English"): "22:30 IST (17:00 UK / 12:00 ET)"}

def title_block(ws, title, sub):
    ws["A1"] = title; ws["A1"].font = Font(name=F, size=16, bold=True, color="2B2118")
    ws["A2"] = sub; ws["A2"].font = Font(name=F, size=10, italic=True, color="6B5E50")

def table(ws, row, headers, rows, widths, lang_col=None, input_cols=()):
    for c, h in enumerate(headers, 1):
        x = ws.cell(row=row, column=c, value=h)
        x.font = Font(name=F, bold=True, color="FFFFFF"); x.fill = HDR
        x.alignment = Alignment(wrap_text=True, vertical="center"); x.border = BOX
    for r, vals in enumerate(rows, row + 1):
        for c, v in enumerate(vals, 1):
            x = ws.cell(row=r, column=c, value=v)
            x.font = Font(name=F, size=10); x.border = BOX
            x.alignment = Alignment(wrap_text=True, vertical="top")
            if lang_col is not None:
                lv = vals[lang_col]
                if lv == "Hindi": x.fill = HI_FILL
                elif lv == "English": x.fill = EN_FILL
            if c - 1 in input_cols: x.fill = INPUT
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = f"A{row + 1}"
    return row + len(rows)

wb = Workbook()

# ---------- Calendar ----------
ws = wb.active; ws.title = "30-Day Calendar"
title_block(ws, "From The Beginning: 30-Day Plan (Mon 7 Dec 2026 – Wed 6 Jan 2027)",
            "13 long videos (8 Hindi, 5 English) + 18 Shorts (10 Hindi, 8 English). Orange = Hindi-first, blue = English-first. Yellow Status column is yours to update.")
by_date = {}
for L in LONG: by_date.setdefault(L["date"], []).append(("Long", L["id"], L["lang"], L["title"], L["market"], "—"))
for s in SHORTS: by_date.setdefault(s[1], []).append(("Short", s[0], s[2], s[3], "", s[5]))
rows = []
d = dt.date(2026, 12, 7)
while d <= dt.date(2027, 1, 6):
    k = d.isoformat()
    items = by_date.get(k) or [("Rest / produce", "", "", "Script, voice and edit the next videos", "", "")]
    for typ, i, lang, t, mk, rel in items:
        rows.append([d.strftime("%d %b %Y"), d.strftime("%a"), typ, i, lang, t,
                     TIME.get((typ, lang), ""), rel, "Not started" if i else ""])
    d += dt.timedelta(days=1)
end = table(ws, 4, ["Date", "Day", "Type", "ID", "Language", "Title", "Post time", "Related video (Shorts)", "Status"],
            rows, [13, 6, 13, 6, 10, 70, 24, 34, 14], lang_col=4, input_cols=(8,))

# ---------- Long videos ----------
ws = wb.create_sheet("Long Videos")
title_block(ws, "13 Long Videos (12–15 min each)", "Each one: primary-language audio plus a second audio track in the other language (YouTube multi-language audio).")
rows = [[L["id"], dt.date.fromisoformat(L["date"]).strftime("%a %d %b"), L["lang"], L["market"], L["brand"], L["title"], L["title_alt"],
         L["hook"], L["beats"], L["facts"], L["caution"], L["demand"], L["competition"], L["rpm"], L["thumb"], "Not started"] for L in LONG]
table(ws, 4, ["ID", "Date", "Primary language", "Market", "Brand", "Title (primary)", "Title (2nd language / translation)", "Hook (first 10 s)",
              "Story beats", "Verified facts", "Caution / check before script", "Demand evidence", "Competition evidence", "RPM tier (estimate)",
              "Thumbnail prompt idea", "Status"],
      rows, [5, 11, 10, 14, 18, 48, 40, 48, 60, 60, 48, 34, 34, 16, 50, 13], lang_col=2, input_cols=(15,))

# ---------- Shorts ----------
ws = wb.create_sheet("Shorts")
title_block(ws, "18 Shorts (35–50 s each)", "Every Short = one business moment and links to a long video via 'Related video'.")
rows = [[s[0], dt.date.fromisoformat(s[1]).strftime("%a %d %b"), s[2], s[3], s[4], s[5], s[6], "Not started"] for s in SHORTS]
table(ws, 4, ["ID", "Date", "Language", "Title / on-screen hook", "The business moment", "Related video", "Caution", "Status"],
      rows, [5, 11, 10, 52, 60, 40, 40, 13], lang_col=2, input_cols=(7,))

# ---------- Summary (formulas) ----------
ws = wb.create_sheet("Summary", 0)
title_block(ws, "Plan Summary", "Counts below are live formulas over the Calendar sheet.")
cal = "'30-Day Calendar'"
lines = [
 ("Long videos", f'=COUNTIF({cal}!C:C,"Long")'),
 ("…of which Hindi-first", f'=COUNTIFS({cal}!C:C,"Long",{cal}!E:E,"Hindi")'),
 ("…of which English-first", f'=COUNTIFS({cal}!C:C,"Long",{cal}!E:E,"English")'),
 ("Shorts", f'=COUNTIF({cal}!C:C,"Short")'),
 ("…of which Hindi", f'=COUNTIFS({cal}!C:C,"Short",{cal}!E:E,"Hindi")'),
 ("…of which English", f'=COUNTIFS({cal}!C:C,"Short",{cal}!E:E,"English")'),
 ("Published so far (Status = Published)", f'=COUNTIF({cal}!I:I,"Published")'),
 ("Progress", f'=IFERROR(B10/(B4+B7),0)'),
]
for i, (k, f) in enumerate(lines, 4):
    ws.cell(row=i, column=1, value=k).font = Font(name=F, size=11)
    c = ws.cell(row=i, column=2, value=f); c.font = Font(name=F, size=11, bold=True)
ws["B11"].number_format = "0%"
notes = [
 "WEEKLY RHYTHM",
 "Tue 18:00 IST: Hindi long video (Indian brand)",
 "Thu 22:30 IST: English long video (global brand; 17:00 UK / 12:00 ET)",
 "Sat 18:00 IST: Hindi long video",
 "Mon / Wed / Fri / Sun: one Short, never on a long-video day",
 "",
 "WHY THESE TOPICS",
 "Picked from a YouTube search scan of ~135 brands (Hindi + English queries, top 20 results each, 6 Dec 2026).",
 "Rule: proven demand (a similar video got 250K+ views, or the brand is huge) AND at most 1–2 strong competing videos.",
 "Past Pilot already covers Maggi, Parle-G, Fevicol, Dairy Milk, Britannia, Amul, Nirma, Haldiram's, Campa, Tata. None of those are repeated here.",
 "",
 "LANGUAGE RULE",
 "Indian brand → Hindi-first (Hindi voice + Hinglish title) + English audio track.",
 "Global brand → English-first + Hindi audio track + Hindi title translation.",
 "Shorts: one language each (no dual audio); Hindi for Indian brands, English for global ones.",
]
for i, n in enumerate(notes, 14):
    c = ws.cell(row=i, column=1, value=n)
    c.font = Font(name=F, size=10, bold=n.isupper() and n != "")
ws.column_dimensions["A"].width = 105; ws.column_dimensions["B"].width = 12

# ---------- Language & RPM ----------
ws = wb.create_sheet("Language & RPM")
title_block(ws, "Language, Voice and RPM Strategy", "RPM figures are rough public estimates (blogs/tool vendors), not your channel's data. Check Studio once monetised.")
rows = [
 ["India (Hindi)", "~$0.5–2 (long-form, estimate)", "Biggest view volume; Indian brand nostalgia wins (Maggi 1.3M, Parle-G 1.1M, Fevicol 858K on Past Pilot)", "Hindi-first long videos on Indian brands, Tue + Sat"],
 ["United States", "~$4–12 (long-form, estimate)", "Highest value per view; global brands with finance/auto/luxury angle", "English-first long videos on Thu; Visa/Mastercard, Monopoly, Gillette"],
 ["United Kingdom", "~$4–10 (long-form, estimate)", "British-origin brands travel well (KitKat, Nescafé, Horlicks)", "English-first; post 17:00 UK"],
 ["All Shorts", "Much lower than long-form", "Shorts are for discovery; they pay little", "Each Short points to a long video (Related video)"],
]
table(ws, 4, ["Market", "RPM (rough)", "What works", "Plan action"], rows, [18, 28, 70, 55])
r = 10
for line in [
 "VOICE",
 "English: Kokoro bm_george (the same free voice as the Hershey Short).",
 "Hindi: Kokoro has free Hindi voices (hm_psi, hm_omega). Tested 6 Dec: understandable, but it mispronounces some words ('Mumbai').",
 "→ For Hindi long videos, record your own voice or use a premium Hindi TTS. The free voice is fine for drafts and Shorts.",
 "",
 "TWO AUDIO TRACKS ON ONE VIDEO",
 "YouTube opened multi-language audio to all creators (Sept 2025, rolling out). Studio → Languages → add an audio track.",
 "Upload the Hindi dub on English-first videos and the English dub on Hindi-first ones, and add title/description translations too.",
 "If your Studio doesn't show it yet, upload the main language only; don't post duplicate videos in the other language.",
 "",
 "HIGH-RPM ANGLES IN THIS PLAN",
 "Finance: Visa vs Mastercard. Auto: Lamborghini. US/UK holiday ad season: KitKat, Monopoly, Nescafé, Gillette.",
]:
    c = ws.cell(row=r, column=1, value=line); c.font = Font(name=F, size=10, bold=line.isupper() and line != ""); r += 1

# ---------- Brand scan ----------
ws = wb.create_sheet("Brand Scan")
title_block(ws, "YouTube Competition Scan: ~135 brands (6 Dec 2026)",
            "Per brand: Hindi + English queries, top 20 results, kept videos ≥3 min whose title names the brand and a history word. Score is automatic and noisy (e.g. 'Dettol' picks up kids' stories); the shortlist was checked by hand.")
with open(os.path.join(HERE, "research", "brand_scan_2026-12-06.csv"), encoding="utf-8") as fh:
    R = list(csv.DictReader(fh))
rows = [[x["brand"], "India" if x["market"] == "IN" else "Global", int(x["n_long"]), int(x["n_100k"]), int(x["top_views"]),
         int(x["median_views"]), int(x["hindi_n"]), int(x["hindi_top"]), float(x["opp"]), x["top_title"], x["top_channel"]] for x in R]
end = table(ws, 4, ["Brand", "Market", "History-type videos found", "…with 100K+ views", "Top views", "Median views",
                    "Hindi videos", "Top Hindi views", "Auto opportunity score", "Top video title", "Top channel"],
            rows, [20, 9, 12, 12, 13, 12, 10, 13, 12, 60, 26])
for rr in range(5, end + 1):
    for cc in (5, 6, 8): ws.cell(row=rr, column=cc).number_format = "#,##0"

# ---------- Backup ----------
ws = wb.create_sheet("Backup Topics")
title_block(ws, "Backup topics (next month or swaps)", "From the same scan")
table(ws, 4, ["Topic", "Language", "Why / evidence"], [list(b) for b in BACKUP], [40, 14, 90])

# ---------- Sources ----------
ws = wb.create_sheet("Sources")
title_block(ws, "Sources used for fact checks (6 Dec 2026)", "")
S = [
 ("Gold Spot / Thums Up / 1993 sale", "https://en.wikipedia.org/wiki/Gold_Spot ; https://en.wikipedia.org/wiki/Thums_Up ; https://theprint.in/feature/brandma/thums-up-legendary-indian-cola-that-beverage-giant-coca-cola-tried-to-kill/1012208"),
 ("Gold Spot relaunch 2026", "https://www.coca-cola.com/in/en/media-center/gold-spot-is-back-the-zing-thing-now-in-a-can ; https://www.deccanherald.com/business/gold-spot-to-make-a-comeback-after-26-years-as-coca-cola-plans-re-launch-4228573"),
 ("Rasna", "https://www.businesstoday.in/latest/corporate/story/how-areez-khambattas-rasna-became-middle-class-indias-favourite-drink-353746-2022-11-22 ; https://en.wikipedia.org/wiki/Rasna_(drink)"),
 ("Bisleri", "https://en.wikipedia.org/wiki/Bisleri ; https://www.businesstoday.in/latest/corporate/story/bought-for-rs-4-lakh-to-be-sold-for-rs-7000-crore-bisleri-in-1969-and-bisleri-in-2022-354038-2022-11-24 ; https://theprint.in/feature/brandma/synonymous-with-paani-italian-origin-bisleri-made-water-a-commodity-in-india/1237512"),
 ("Horlicks", "https://en.wikipedia.org/wiki/Horlicks ; https://unilever.com/brands/foods/horlicks ; https://www.theweek.in/news/biz-tech/2018/12/06/how-horlicks-all-set-give-hul-boost.html"),
 ("Lakmé", "https://en.wikipedia.org/wiki/Lakm%C3%A9_Cosmetics ; https://theprint.in/feature/brandma/from-lakshmi-to-lakme-story-of-indias-first-cosmetic-brand-envisioned-by-pm-nehru/992910"),
 ("Lamborghini", "https://motor1.com/features/817109/how-ferrari-and-lamborghini-became-rivals/ ; https://www.discoveryuk.com/motoring/ferrari-vs-lamborghini/"),
 ("Everest", "https://en.wikipedia.org/wiki/Everest_Spices"),
 ("Mysore Sandal Soap", "https://en.wikipedia.org/wiki/Mysore_Sandal_Soap ; https://theprint.in/feature/brandma/this-sandalwood-soap-integral-to-most-kannadigas-identity-traces-its-origins-back-to-ww1/573078"),
 ("Visa", "https://en.wikipedia.org/wiki/Visa_Inc. ; https://a16z.com/the-fresno-free-for-all-behind-the-original-credit-card/ ; https://www.britannica.com/money/Visa-Inc"),
 ("Mastercard", "https://www.mastercard.com/brandcenter/en/brand-history ; https://www.encyclopedia.com/books/politics-and-business-magazines/mastercard-international-inc"),
 ("KitKat", "https://en.wikipedia.org/wiki/KitKat ; https://www.kitkat.com/kitkat/kitkat-history"),
 ("Nescafé", "https://nescafe.com/about-us ; https://blog.nationalmuseum.ch/en/2018/10/history-of-coffee-the-invention-of-nescafe/"),
 ("Monopoly", "https://en.wikipedia.org/wiki/The_Landlord%27s_Game ; https://www.history.com/news/monopoly-game-inventor-elizabeth-magie ; https://www.bl.uk/stories/blogs/posts/lizzie-magie-and-the-history-of-monopoly"),
 ("Gillette", "https://en.wikipedia.org/wiki/King_C._Gillette ; https://lemelson.mit.edu/resources/king-gillette"),
 ("Dalda", "https://en.wikipedia.org/wiki/Dalda ; https://business-standard.com/article/management/40-years-ago-and-now-how-dalda-built-and-lost-its-monopoly-115030501153_1.html"),
 ("Vicks", "https://en.wikipedia.org/wiki/Vicks ; https://www.aljazeera.com/features/2025/8/16/how-a-fathers-love-and-a-global-pandemic-created-a-household-name"),
 ("Multi-language audio", "https://techcrunch.com/2025/09/10/youtubes-multi-language-audio-feature-for-dubbing-videos-rolls-out-to-all-creators/ ; https://support.google.com/youtube/answer/13338784"),
 ("RPM by country (rough)", "https://air.io/en/monetization/how-much-can-creators-make-with-adsense ; https://www.digitalinformationworld.com/2025/08/youtube-cpm-rates-in-2025-how-location.html"),
]
table(ws, 4, ["Topic", "URLs"], [list(s) for s in S], [30, 150])

out = os.path.join(HERE, "plan_30day.xlsx"); wb.save(out); print("saved", out)
