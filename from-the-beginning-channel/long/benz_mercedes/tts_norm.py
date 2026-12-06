import re
MAP = [("Mercedes-Benz","मर्सिडीज़ बेंज़"),("Benz and Cie.","बेंज़ ऐंड सी"),("Mercédès","मर्सिडीज़"),("Mercedes","मर्सिडीज़"),
("Karl Friedrich Michael Vaillant","कार्ल फ्रीड्रिख़ माइकल वायाँ"),("Johann Georg Benz","योहान गेओर्ग बेंज़"),
("Karl","कार्ल"),("Benz","बेंज़"),("Mannheim","मैनहाइम"),("Karlsruhe","कार्ल्सरूहे"),("Mühlburg","म्यूलबर्ग"),
("Josephine","जोसेफ़ीन"),("Lyceum","लिसीयम"),("polytechnic","पॉलिटेक्निक"),("entrance exam","एंट्रेंस एग्ज़ाम"),
("mechanical engineer","मैकेनिकल इंजीनियर"),("Pforzheim","फ़ोर्ट्सहाइम"),("Vienna","वियना"),("August Ritter","ऑगस्ट रिटर"),("Ritter","रिटर"),
("Bertha Ringer","बर्था रिंगर"),("Bertha","बर्था"),("carpenter","कारपेंटर"),("petrol engine","पेट्रोल इंजन"),("two-stroke engine","टू-स्ट्रोक इंजन"),
("four-stroke engine","फ़ोर-स्ट्रोक इंजन"),("patent","पेटेंट"),("Patent-Motorwagen","पेटेंट मोटरवागन"),("ignition","इग्निशन"),("carburettor","कार्बोरेटर"),
("clutch","क्लच"),("gear shift","गियर शिफ़्ट"),("gear","गियर"),("joint-stock","जॉइंट स्टॉक"),("Max Rose","मैक्स रोज़"),("Friedrich Eßlinger","फ़्रीड्रिख़ एस्लिंगर"),
("gas engines","गैस इंजन"),("technology","टेक्नोलॉजी"),("public demo","पब्लिक डेमो"),("public drive","पब्लिक ड्राइव"),("Berlin","बर्लिन"),
("Imperial Patent Office","इम्पीरियल पेटेंट ऑफ़िस"),("DRP 37435","डी आर पी, तीन सात चार तीन पाँच"),("birth certificate","बर्थ सर्टिफ़िकेट"),
("Ringstrasse","रिंगश्ट्रासे"),("Cannstatt","कान्नश्टाट"),("Gottlieb Daimler","गॉटलीब डेमलर"),("Daimler-Motoren-Gesellschaft","डेमलर मोटोरेन गेज़ेलशाफ़्ट"),
("Daimler-Benz","डेमलर बेंज़"),("Daimler","डेमलर"),("Wilhelm Maybach","विल्हेम मेबाख़"),("Maybach","मेबाख़"),("Mrs.","मिसेज़"),("birthday gift","बर्थडे गिफ़्ट"),
("France","फ़्रांस"),("Paris World's Fair","पेरिस वर्ल्ड्स फ़ेयर"),("Paris","पेरिस"),("Émile Roger","एमील रोजे"),("Eugen","ऑयगन"),("Richard","रिखार्ड"),
("ligroin","लिग्रोइन"),("solvent","सॉल्वेंट"),("fuel line","फ़्यूल लाइन"),("fuel station","फ़्यूल स्टेशन"),("fuel","फ़्यूल"),("Wiesloch","वीसलॉख़"),
("Stadt-Apotheke","श्टाट आपोटेके"),("hat pin","हैट पिन"),("insulation","इंसुलेशन"),("garter","गार्टर"),("brake lining","ब्रेक लाइनिंग"),
("telegram","टेलीग्राम"),("Reutlingen","रॉयटलिंगन"),("DMG","डी एम जी"),("Emil Jellinek","एमिल येलिनेक"),("Jellinek","येलिनेक"),("Nice","नीस"),
("Monsieur","मस्यू"),("goldmark","गोल्डमार्क"),("35 hp","पैंतीस एच पी"),("modern car","मॉडर्न कार"),("trademark","ट्रेडमार्क"),("design","डिज़ाइन"),
("Blitzen","ब्लिट्ज़ेन"),("226.91","दो सौ छब्बीस दशमलव नौ एक"),("mark","मार्क"),("merger","मर्जर"),("laurel wreath","लॉरेल रीथ"),("logo","लोगो"),
("Ladenburg","लाडेनबर्ग"),("concentration camp","कॉन्सन्ट्रेशन कैंप"),("Memorial Route","मेमोरियल रूट"),("Poor Boy","पुअर बॉय"),("KFC","के एफ सी"),
("Toyota","टोयोटा"),("Panasonic","पैनासोनिक"),("From The Beginning","फ़्रॉम द बिगिनिंग"),("subscribe","सब्सक्राइब"),("63,610","तिरेसठ हज़ार छह सौ दस"),
("Imperial","इम्पीरियल"),("Office","ऑफ़िस"),("Johann","योहान"),("Georg","गेओर्ग"),("engine","इंजन"),("Emil","एमिल"),("Wilhelm","विल्हेम"),("Gottlieb","गॉटलीब")]
NUKTA = {'\u095B':'ज','\u095E':'फ','\u0959':'ख','\u095A':'ग','\u0958':'क'}
def denukta(t):
    for a,b in NUKTA.items(): t=t.replace(a,b)
    return re.sub('([जफखगक])\u093C',r'\1',t)
YEARS = {}
def num_hi(n):
    ones="शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरेपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरेसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे".split()
    return ones[n]
def year(y):
    a,b=divmod(y,100)
    return num_hi(a)+" सौ "+(num_hi(b) if b else "")
MAP.append(("Patent","पेटेंट"))
MAP.sort(key=lambda x:-len(x[0]))
def norm(t):
    for a,b in MAP: t=t.replace(a,b)
    t=re.sub(r'\b(1[89]\d\d|20[0-2]\d)\b',lambda m: year(int(m.group(1))) if int(m.group(1))<2000 else "दो हज़ार "+(num_hi(int(m.group(1))-2000) if int(m.group(1))>2000 else ""),t)
    t=re.sub(r'\b(\d{1,2})\b',lambda m:num_hi(int(m.group(1))),t)
    t=t.replace('572','पाँच सौ बहत्तर').replace('430','चार सौ तीस')
    t=t.replace('...',',').replace('।','.').replace('?','?')
    t=t.replace('ड़','ड').replace('ढ़','ढ')
    return denukta(t)
