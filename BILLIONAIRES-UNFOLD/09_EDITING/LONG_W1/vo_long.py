"""W1 long film voiceover: Kokoro (hm_psi, Hindi), a synthetic voice. Narration is read from the approved
scene sheet (04_LONG_DOCUMENTARIES/WEEK_01_LAMBORGHINI/scene_sheet.csv), one entry per scene, split into sentences.
Writes OUT/vo.wav and OUT/beats.json (scene, sentence and word timings).
usage: python vo_long.py OUTDIR"""
import sys, os, re, csv, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, '/root/FinanceStudio/benz_long'); from tts_norm import num_hi, denukta
OUT = sys.argv[1]
SHEET = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '04_LONG_DOCUMENTARIES', 'WEEK_01_LAMBORGHINI', 'scene_sheet.csv')
MAP = [
 ("Billionaires Unfold. Before the billions, there was a story.", "बिलियनेयर्स अनफ़ोल्ड. बिफ़ोर द बिलियन्स, देयर वॉज़ अ स्टोरी."),
 ("Ferruccio Lamborghini", "फ़ेरुच्चो लैम्बोर्गिनी"), ("Automobili Lamborghini", "ऑटोमोबिली लैम्बोर्गिनी"),
 ("Lamborghini Trattori", "लैम्बोर्गिनी ट्रैटोरी"), ("Lamborghini Bruciatori", "लैम्बोर्गिनी ब्रुचातोरी"),
 ("Lamborghini", "लैम्बोर्गिनी"), ("Ferruccio", "फ़ेरुच्चो"), ("Enzo Ferrari", "एन्ज़ो फ़ेरारी"), ("Enzo", "एन्ज़ो"), ("Ferrari", "फ़ेरारी"),
 ("Turin motor show", "ट्यूरिन मोटर शो"), ("Geneva motor show", "जिनेवा मोटर शो"), ("motor show", "मोटर शो"), ("Turin", "ट्यूरिन"),
 ("Geneva", "जिनेवा"), ("sports cars", "स्पोर्ट्स कारें"), ("sports car", "स्पोर्ट्स कार"), ("grand touring car", "ग्रैंड टूरिंग कार"),
 ("car company", "कार कंपनी"), ("Stage", "स्टेज"), ("bonnet", "बॉनेट"), ("Renazzo", "रेनात्सो"), ("Antonio", "अंतोनियो"), ("Evelina", "एवेलीना"),
 ("Bologna", "बोलोन्या"), ("technical school", "टेक्निकल स्कूल"), ("Fratelli Taddia", "फ़्रातेल्ली ताद्दिया"), ("mechanics", "मैकेनिक्स"),
 ("Italian Air Force", "इटैलियन एयर फ़ोर्स"), ("Aegean", "ईजियन"), ("Rhodes", "रोड्स"), ("military", "मिलिट्री"),
 ("vehicle maintenance unit", "व्हीकल मेंटेनेंस यूनिट"), ("supervisor", "सुपरवाइज़र"), ("mechanical", "मैकेनिकल"), ("British", "ब्रिटिश"),
 ("Clelia Monti", "क्लेलिया मोंती"), ("Clelia", "क्लेलिया"), ("Pieve di Cento", "पिएवे दी चेन्तो"), ("garage", "गैराज"), ("Tonino", "तोनीनो"),
 ("idea", "आइडिया"), ("military trucks", "मिलिट्री ट्रक्स"), ("Carioca", "कारियोका"), ("Morris", "मॉरिस"), ("device", "डिवाइस"),
 ("petrol", "पेट्रोल"), ("start", "स्टार्ट"), ("company", "कंपनी"), ("L33", "एल थर्टी-थ्री"), ("loan", "लोन"), ("Annita Borgatti", "अन्निता बोर्गात्ती"),
 ("modified", "मॉडिफ़ाइड"), ("Fiat Topolino", "फ़िएट तोपोलीनो"), ("Mille Miglia", "मिल्ले मील्या"), ("race", "रेस"), ("Fano", "फ़ानो"),
 ("restaurant", "रेस्टोरेंट"), ("oil burners", "ऑयल बर्नर्स"), ("air conditioning", "एयर कंडीशनिंग"), ("heating", "हीटिंग"), ("business", "बिज़नेस"),
 ("Alfa Romeo", "अल्फ़ा रोमियो"), ("Lancia", "लांचिया"), ("Mercedes 300SL", "मर्सिडीज़ थ्री हंड्रेड एस एल"), ("Maserati", "मासेराती"),
 ("cars", "कारें"), ("Cars", "कारें"), ("car", "कार"), ("Car", "कार"), ("clutch", "क्लच"), ("Maranello", "मारानेल्लो"),
 ("250 GTO", "टू फ़िफ़्टी जी टी ओ"), ("250 GT", "टू फ़िफ़्टी जी टी"), ("350 GTV", "थ्री फ़िफ़्टी जी टी वी"), ("350 GT", "थ्री फ़िफ़्टी जी टी"),
 ("racing driver", "रेसिंग ड्राइवर"), ("racing", "रेसिंग"), ("Valentino Balboni", "वैलेंटीनो बालबोनी"), ("Balboni", "बालबोनी"),
 ("Bob Wallace", "बॉब वॉलेस"), ("Wallace", "वॉलेस"), ("test driver", "टेस्ट ड्राइवर"), ("perfect", "परफ़ेक्ट"),
 ("Sant'Agata Bolognese", "सान्त आगाता बोलोन्येज़े"), ("Sant'Agata", "सान्त आगाता"), ("Factory", "फ़ैक्ट्री"),
 ("Giotto Bizzarrini", "जोत्तो बिज़्ज़ारीनी"), ("Bizzarrini", "बिज़्ज़ारीनी"), ("Engine", "इंजन"), ("engineers", "इंजीनियर्स"), ("engineer", "इंजीनियर"),
 ("3.5 litre V12", "साढ़े तीन लीटर वी ट्वेल्व"), ("V12", "वी ट्वेल्व"), ("young team", "यंग टीम"), ("young", "यंग"),
 ("chief engineer", "चीफ़ इंजीनियर"), ("Gian Paolo Dallara", "जान पाओलो दल्लारा"), ("Paolo Stanzani", "पाओलो स्तान्त्सानी"),
 ("New Zealand", "न्यूज़ीलैंड"), ("prototype", "प्रोटोटाइप"), ("record", "रिकॉर्ड"), ("fit", "फ़िट"), ("Taurus", "टॉरस"), ("Spain", "स्पेन"),
 ("Seville", "सेविल"), ("fighting bulls", "फ़ाइटिंग बुल्स"), ("Eduardo Miura", "एदुआर्दो मियूरा"), ("Miura", "मियूरा"), ("ranch", "रैंच"),
 ("production", "प्रोडक्शन"), ("customers", "कस्टमर्स"), ("market", "मार्केट"), ("GT", "जी टी"), ("'technical bomb'", "टेक्निकल बॉम्ब"),
 ("road", "रोड"), ("show", "शो"), ("mid-engine layout", "मिड-इंजन लेआउट"), ("performance", "परफ़ॉर्मेंस"), ("standard", "स्टैंडर्ड"),
 ("motoring press", "मोटरिंग प्रेस"), ("South Africa", "साउथ अफ़्रीका"), ("importer", "इम्पोर्टर"), ("orders", "ऑर्डर्स"), ("order", "ऑर्डर"),
 ("cancel", "कैंसल"), ("Bolivia", "बोलीविया"), ("Genoa port", "जेनोआ पोर्ट"), ("ship", "शिप"), ("Swiss businessman", "स्विस बिज़नेसमैन"),
 ("Georges-Henri Rossetti", "जॉर्ज ऑन्री रोसेत्ती"), ("SAME", "सामे"), ("René Leimer", "रेने लाइमर"), ("Countach", "कुन्ताश"), ("wedge", "वेज"),
 ("Umbria", "उम्ब्रिया"), ("Lake Trasimeno", "लेक त्रासिमेनो"), ("estate", "एस्टेट"), ("wine", "वाइन"), ("Perugia", "पेरूजा"),
 ("Patrizia", "पात्रीत्सिया"), ("Mimran", "मिमरान"), ("Chrysler", "क्राइसलर"), ("Indonesia", "इंडोनेशिया"), ("Malaysia", "मलेशिया"),
 ("investors", "इन्वेस्टर्स"), ("Audi", "आउडी"), ("Volkswagen Group", "फ़ोक्सवागन ग्रुप"), ("deliver", "डिलीवर"), ("Revenue", "रेवेन्यू"),
 ("euro", "यूरो"), ("brand", "ब्रांड"), ("founder", "फ़ाउंडर"), ("Comment", "कमेंट"), ("practical petrol", "प्रैक्टिकल पेट्रोल"),
 ("Karl Benz", "कार्ल बेंज़"), ("share", "शेयर"), ("version", "वर्ज़न"), ("trucks", "ट्रक्स"), ("driver", "ड्राइवर"), ("tractor", "ट्रैक्टर"), ("Italian", "इटैलियन"),
]
MAP.sort(key=lambda x: -len(x[0]))
def yr(y):
    if y >= 2000: return 'दो हज़ार ' + (num_hi(y - 2000) if y > 2000 else '')
    a, b = divmod(y, 100); return num_hi(a) + ' सौ ' + (num_hi(b) if b else '')
def norm(t):
    for a, b in MAP: t = t.replace(a, b)
    t = t.replace('10,747', 'दस हज़ार सात सौ सैंतालीस').replace('1,100', 'ग्यारह सौ').replace('3.2', 'तीन दशमलव दो')
    t = re.sub(r'(\d+)%', lambda m: num_hi(int(m.group(1))) + ' प्रतिशत', t)
    t = re.sub(r'\b(1[89]\d\d|20[0-2]\d)\b', lambda m: yr(int(m.group(1))), t)
    t = t.replace('200', 'दो सौ')
    t = re.sub(r'\b(\d{1,2})\b', lambda m: num_hi(int(m.group(1))), t)
    t = t.replace('…', ',').replace('।', '.').replace(':', ',').replace("'", '')
    t = t.replace('ड़', 'ड').replace('ढ़', 'ढ')
    return denukta(t)
if __name__ == '__main__':
    rows = list(csv.DictReader(open(SHEET, encoding='utf-8')))
    k = Kokoro('/root/.hds/kokoro/kokoro-v1.0.onnx', '/root/.hds/kokoro/voices-v1.0.bin')
    sr = 24000; t = 0.8; parts = [np.zeros(int(0.8 * sr), np.float32)]; beats = []
    for r in rows:
        sc = int(r['scene']); txt = r['narration'].strip()
        if txt.startswith('अध्याय') and sc > 1:     # breathing room before a chapter card
            g = 0.9; parts.append(np.zeros(int(g * sr), np.float32)); t += g
        sents = [s for s in re.split(r'(?<=[।?.…:])\s+', txt) if s.strip()]
        for j, s in enumerate(sents):
            a, sr = k.create(norm(s), voice='hm_psi', speed=1.04, lang='hi')
            nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 300):nz[-1] + 1200]; d = len(a) / sr
            ws = s.split(); L = [len(norm(w)) + 1 for w in ws]; tot = sum(L); st = t; words = []
            for w, l in zip(ws, L): e = st + d * l / tot; words.append([round(st, 3), round(e, 3), w]); st = e
            beats.append(dict(scene=sc, chapter=r['chapter'], start=round(t, 3), end=round(t + d, 3), text=s, words=words))
            parts.append(a); t += d
            g = 0.5 if s.endswith(('?', '…')) else (0.28 if j < len(sents) - 1 else 0.42)
            if s.startswith('अध्याय'): g = 0.6
            parts.append(np.zeros(int(g * sr), np.float32)); t += g
        print(sc, round(t, 1), flush=True)
    parts.append(np.zeros(int(1.0 * sr), np.float32)); t += 1.0
    audio = np.concatenate(parts); sf.write(os.path.join(OUT, 'vo.wav'), audio, sr)
    json.dump(beats, open(os.path.join(OUT, 'beats.json'), 'w'), ensure_ascii=False, indent=0)
    print('VO %.1fs = %.2f min' % (len(audio) / sr, len(audio) / sr / 60))
