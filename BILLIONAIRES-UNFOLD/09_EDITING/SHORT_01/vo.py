"""Short 01 voiceover: Kokoro (hm_psi, Hindi), synthetic voice. Narration text is the approved Day 1 script
(05_SHORTS/DAY_01/short.md), one line per scene. Writes OUT/vo.wav and OUT/beats.json (scene + word timings).
usage: python vo.py OUTDIR"""
import sys, os, re, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, '/root/FinanceStudio/benz_long'); from tts_norm import num_hi, year, denukta
OUT = sys.argv[1]
LINES = [
 "एक ट्रैक्टर बनाने वाले ने Ferrari के पड़ोस में ही अपनी sports car factory खोल दी।",
 "1963. Ferruccio Lamborghini ट्रैक्टरों से अमीर बन चुके थे, और ख़ुद कई Ferrari चला चुके थे।",
 "अब उन्हें ख़ुद एक बेहतर grand touring car बनानी थी। Factory बनी Sant'Agata में, Maranello से ज़्यादा दूर नहीं।",
 "Engine के लिए बुलाया Giotto Bizzarrini को, वही engineer जिसने Ferrari की 250 GTO पर काम किया था।",
 "1964 में पहली car आई, 350 GT. साल भर में 13 customers के लिए cars बनीं, और हर एक घाटे में बेची गई, ताकि क़ीमत Ferrari से टक्कर ले सके।",
 "दो साल बाद आई Miura, और दुनिया ने ध्यान दिया।",
 "पर 1974 तक Ferruccio के पास इस company का एक भी share नहीं बचा। क्यों? पूरी कहानी इस Saturday.",
]
MAP = [("Ferruccio Lamborghini", "फ़ेरुच्चो लैम्बोर्गिनी"), ("Ferruccio", "फ़ेरुच्चो"), ("Ferrari", "फ़ेरारी"),
 ("sports car factory", "स्पोर्ट्स कार फ़ैक्ट्री"), ("grand touring car", "ग्रैंड टूरिंग कार"), ("Factory", "फ़ैक्ट्री"),
 ("Sant'Agata", "सान्त आगाता"), ("Maranello", "मारानेल्लो"), ("Giotto Bizzarrini", "जोत्तो बिज़्ज़ारीनी"),
 ("Engine", "इंजन"), ("engineer", "इंजीनियर"), ("250 GTO", "टू फ़िफ़्टी, जी टी ओ"), ("350 GT", "थ्री फ़िफ़्टी जी टी"),
 ("customers", "कस्टमर्स"), ("cars", "कारें"), ("car", "कार"), ("Miura", "मियूरा"), ("company", "कंपनी"),
 ("share", "शेयर"), ("Saturday", "सैटरडे")]
def norm(t):
    for a, b in MAP: t = t.replace(a, b)
    t = re.sub(r'\b(19\d\d)\b', lambda m: year(int(m.group(1))), t)
    t = re.sub(r'\b(\d{1,2})\b', lambda m: num_hi(int(m.group(1))), t)
    t = t.replace('।', '.').replace('ड़', 'ड').replace('ढ़', 'ढ')
    return denukta(t)
k = Kokoro('/root/.hds/kokoro/kokoro-v1.0.onnx', '/root/.hds/kokoro/voices-v1.0.bin')
sr = 24000; t = 0.25; parts = [np.zeros(int(0.25 * sr), np.float32)]; beats = []
for i, txt in enumerate(LINES):
    sents = [s for s in re.split(r'(?<=[।?.])\s+', txt) if s.strip()]
    for j, s in enumerate(sents):
        a, sr = k.create(norm(s), voice='hm_psi', speed=1.1, lang='hi')
        nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 300):nz[-1] + 1200]; d = len(a) / sr
        ws = s.split(); L = [len(norm(w)) + 1 for w in ws]; tot = sum(L); st = t; words = []
        for w, l in zip(ws, L): e = st + d * l / tot; words.append([round(st, 3), round(e, 3), w]); st = e
        beats.append(dict(scene=i + 1, start=round(t, 3), end=round(t + d, 3), text=s, words=words))
        parts.append(a); t += d
        g = 0.5 if s.endswith('?') else (0.22 if j < len(sents) - 1 else 0.3)
        parts.append(np.zeros(int(g * sr), np.float32)); t += g
parts.append(np.zeros(int(0.2 * sr), np.float32)); t += 0.2
audio = np.concatenate(parts); sf.write(os.path.join(OUT, 'vo.wav'), audio, sr)
json.dump(beats, open(os.path.join(OUT, 'beats.json'), 'w'), ensure_ascii=False, indent=0)
print('VO %.1fs' % (len(audio) / sr)); [print(b['scene'], b['start'], b['end'], norm(b['text'])) for b in beats]
