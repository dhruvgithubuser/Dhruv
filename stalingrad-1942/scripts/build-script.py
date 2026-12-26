"""Bastogne narration: writes scripts/script.json as [scene, spoken (for the TTS), caption (exact wording), pause_after].

One phrase = one scene. Spoken text spells names the way the American narrator should say them.
Facts: Wikipedia "Siege of Bastogne", "Battle of the Bulge", "Anthony McAuliffe", "Renée Lemaire" (read 19 Dec 2026),
which cite Cole (CMH), Mitchell (1986), Bando, Pogue and contemporary records.
"""
import json
import re
from pathlib import Path

SAY = [
    (r"Bastogne", "Bastone"), (r"McAuliffe", "Mac-Awliff"), (r"Lüttwitz", "Lutvitz"), (r"Noville", "No-veel"),
    (r"Meuse", "Mooz"), (r"Wiltz", "Vilts"), (r"Desobry", "Dezzo-bree"), (r"Lemaire", "Le-mair"), (r"Chiwy", "Shee-wee"),
    (r"Ardennes", "Ar-den"), (r"Manteuffel", "Man-toy-fel"), (r"Champs", "Shomp"), (r"Antwerp", "Antwerp"),
    (r"Wacht am Rhein", "Vahkt am Rine"), (r"Heintz", "Hines"), (r"101st", "hundred and first"), (r"Mourmelon", "Moor-melon"),
]

# (caption text, pause after). Scenes are numbered in order.
LINES = [
    # COLD OPEN
    ("You have two hours to answer. Surrender Bastogne, or the German guns open fire.", 0.5),
    ("You're surrounded. You're outnumbered. You're short of ammunition, food and medicine.", 0.5),
    ("And for days, the clouds have been too thick for a single plane to reach you.", 0.6),
    ("December 22nd, 1944. The demand reaches the American commander, Brigadier General Anthony McAuliffe.", 0.5),
    ("He reads it. He crumples it up. And his written answer is one word.", 0.7),
    ("This is the siege of Bastogne, day by day: how a ring of frozen Americans held the most important crossroads in Belgium.", 0.6),
    ("And why his one-word answer is still remembered today.", 1.0),
    # CH1 SEVEN ROADS
    ("To understand Bastogne, start with a map.", 0.4),
    ("December 1944. The Allies have liberated France and most of Belgium. Germany looks beaten.", 0.5),
    ("But Hitler has saved one last army for one last gamble.", 0.5),
    ("Its code name is Wacht am Rhein, Watch on the Rhine.", 0.5),
    ("More than four hundred and ten thousand men. Over fourteen hundred tanks and armored vehicles.", 0.5),
    ("The plan: smash through the thinly held forests of the Ardennes, cross the river Meuse by the fourth day, and drive on to the port of Antwerp.", 0.6),
    ("If it works, four Allied armies are cut off from their supplies.", 0.6),
    ("But to get there, the tanks need roads. And in the Ardennes, the roads are few.", 0.5),
    ("All seven main roads in this part of the Ardennes meet in one small Belgian town.", 0.5),
    ("Bastogne.", 0.8),
    ("Whoever holds Bastogne controls the road network. And the Americans barely know it's in danger.", 1.0),
    # CH2 16 DECEMBER
    ("Day one. December 16th.", 0.5),
    ("At five thirty in the morning, German artillery opens up along the front.", 0.4),
    ("Telephone lines are cut. Then the infantry come out of the fog.", 0.5),
    ("The Allied commanders had thought the Ardennes was a quiet sector. Rough terrain, tired German divisions, nothing to worry about.", 0.5),
    ("They were wrong. The attack is a near-total surprise.", 0.5),
    ("In front of Bastogne stands the American 28th Infantry Division, worn out after months of fighting.", 0.4),
    ("Two of its battalions hold a front of nine miles against three German divisions.", 0.6),
    ("They can't stop the attack. But they can slow it.", 0.4),
    ("Village by village, the men of the 28th fight and fall back. At the town of Wiltz, they make a last stand.", 0.5),
    ("Every hour they buy is an hour for someone else to reach Bastogne first.", 1.0),
    # CH3 THE RACE
    ("Day two. The Allied high command finally understands what's happening.", 0.5),
    ("Its only reserves are two airborne divisions resting in France, the 82nd and the 101st.", 0.5),
    ("The 101st Airborne is rushed in by truck to Bastogne, a hundred and seven miles away.", 0.5),
    ("Many of the paratroopers leave without winter coats, and without enough ammunition.", 0.5),
    ("Their commander, Major General Maxwell Taylor, is at a conference in the United States.", 0.4),
    ("So command falls to his artillery chief, Brigadier General Anthony McAuliffe.", 0.6),
    ("Tanks of the 10th Armored Division race in too. So do the tank destroyers of the 705th battalion.", 0.6),
    ("Day four. December 19th. The paratroopers march out of Bastogne straight into the German advance.", 0.5),
    ("North of town, at the village of Noville, one battalion of paratroopers and a tank-infantry team led by Major William Desobry face an entire panzer division.", 0.5),
    ("For two days they hold it. The Germans think the village is defended by a much bigger force.", 0.5),
    ("When the battalion finally fights its way back, it has lost more than two hundred of its six hundred men.", 0.5),
    ("But it has bought the 101st the time it needed.", 0.6),
    ("German tanks swing around the town to the south and west.", 0.4),
    ("By noon on December 21st, all seven roads into Bastogne are cut.", 0.6),
    ("The Americans are surrounded.", 1.0),
    # CH4 INSIDE THE RING
    ("Inside the ring, there are more than twenty-two thousand American soldiers.", 0.4),
    ("Outside it, some fifty-four thousand Germans. By one estimate, the defenders are outnumbered about five to one.", 0.6),
    ("The paratroopers dig in on a circle around the town, a perimeter with no back door.", 0.5),
    ("It's the worst winter weather anyone can remember. Snow, fog, and freezing nights in open foxholes.", 0.5),
    ("On the first night, a German raid hits the division's rear area. The 101st loses almost its entire medical company.", 0.6),
    ("Three battalions of heavy guns can fire in every direction. But ammunition is so short that every shell counts.", 0.5),
    ("Colonel Roberts of the 10th Armored gathers more than six hundred stragglers from broken units into a reserve force.", 0.4),
    ("The men call it Team SNAFU.", 0.6),
    ("Every unit has a job. Tanks and tank destroyers wait in the middle, ready to rush to wherever the Germans break in.", 0.6),
    ("But there's one thing the Americans can't fix. The sky.", 0.5),
    ("Low cloud means no supply planes and no fighter-bombers.", 0.5),
    ("As long as the weather holds, Bastogne is on its own.", 1.0),
    # CH5 THE DEMAND
    ("Day seven. December 22nd.", 0.5),
    ("A small German party walks toward the American lines under a flag of truce.", 0.5),
    ("They bring a typed letter from the German corps commander, General Heinrich von Lüttwitz.", 0.5),
    ("It says the Americans are encircled by strong German armored units.", 0.4),
    ("There is, it says, only one possibility to save them from total annihilation: the honorable surrender of the town.", 0.5),
    ("They will have two hours to think it over.", 0.4),
    ("If they refuse, one German artillery corps and six heavy anti-aircraft battalions are ready to open fire.", 0.7),
    ("The letter is carried to McAuliffe's headquarters.", 0.4),
    ("According to those in the room, he reads it, crumples it into a ball, throws it in the wastebasket, and mutters: Aw, nuts.", 0.6),
    ("But a formal demand needs a formal reply.", 0.4),
    ("So the official answer is typed.", 0.5),
    ("To the German Commander. Nuts! The American Commander.", 1.0),
    ("Colonel Joseph Harper of the 327th Glider Infantry hands it to the German major. He's confused. What does it mean?", 0.5),
    ("Harper tells them: in plain English, go to hell.", 1.2),
    # CH6 THE SKY CLEARS
    ("The attacks keep coming. The ring holds.", 0.5),
    ("Then, on the morning of December 23rd, the men in the foxholes look up.", 0.5),
    ("The clouds are breaking.", 0.8),
    ("Out of a clear, freezing sky come the transport planes. C-47s.", 0.4),
    ("Hundreds of parachutes fill the air above the town.", 0.4),
    ("On four of the next five days, supplies fall on Bastogne, most of all the thing the defenders need most: ammunition.", 0.5),
    ("Fighter-bombers hunt the German tanks and guns around the perimeter.", 0.5),
    ("For the first time in a week, the sky is on the Americans' side.", 1.0),
    # CH7 CHRISTMAS
    ("Day nine. Christmas Eve.", 0.5),
    ("That night, German bombers attack Bastogne.", 0.4),
    ("Bombs hit an aid station in the town. Twenty-one people are killed.", 0.5),
    ("One of them is Renée Lemaire, a Belgian nurse from Bastogne who had volunteered to care for the American wounded.", 0.5),
    ("By one account, she carried six soldiers out of the burning building, and died trying to save a seventh.", 0.6),
    ("Another volunteer nurse, Augusta Chiwy, survived. In 2011, the United States honored her for her service.", 0.8),
    ("Day ten. Christmas Day. The Germans launch their biggest assault yet, against the western side of the ring.", 0.5),
    ("German tanks break through the line in the west.", 0.4),
    ("But the glider infantry hold their foxholes, and the panzers behind them are destroyed by paratroopers and tank destroyers.", 0.5),
    ("By the end of the day, the line is closed again.", 0.6),
    ("On Christmas Eve, McAuliffe had sent a message to every man in the town.", 0.4),
    ("What's merry about all this, you ask? We're fighting. It's cold. We aren't home.", 0.5),
    ("Then: We have stopped cold everything that has been thrown at us from the North, East, South and West.", 0.5),
    ("And it printed, for every soldier to read, the German demand and his one-word reply.", 0.6),
    ("On Christmas Day, he ate dinner with his staff inside the town's Heintz Barracks. They were still surrounded.", 1.0),
    # CH8 COBRA KING
    ("Help was coming. From the south.", 0.5),
    ("Back on December 19th, at a meeting of Allied generals in Verdun, Eisenhower had asked General George Patton a question.", 0.4),
    ("How long would it take him to turn his Third Army north and attack?", 0.4),
    ("To the disbelief of the other generals, Patton said he could attack with two divisions within forty-eight hours.", 0.5),
    ("He had already ordered his staff to prepare the plans.", 0.6),
    ("Now his 4th Armored Division was fighting its way north through the snow, village by village.", 0.5),
    ("Day eleven. December 26th.", 0.5),
    ("At about ten to five in the afternoon, a Sherman tank named Cobra King rolls up to the American line southwest of Bastogne.", 0.5),
    ("It's the first tank of the relief force to reach the defenders.", 0.6),
    ("The ring is broken. The siege is over.", 1.0),
    # CH9 AFTER
    ("So, did Patton save Bastogne?", 0.5),
    ("That question can still start an argument. Many men of the 101st always insisted they never needed rescuing.", 0.5),
    ("They'd held the town with or without the tanks. The tanks opened the road.", 0.6),
    ("And McAuliffe himself said the tanks of the 10th Armored Division inside the ring were never given enough credit.", 0.6),
    ("The fighting around Bastogne went on for weeks. The Battle of the Bulge didn't end until January 25th, 1945.", 0.5),
    ("It was the largest and bloodiest single battle the United States fought in the Second World War.", 0.6),
    ("From December 19th to January 6th, the 101st alone lost three hundred and forty-one men killed, sixteen hundred and ninety-one wounded, and five hundred and sixteen missing.", 0.6),
    ("Hitler's tanks never crossed the Meuse. The offensive ran out of time, out of fuel, and out of roads.", 0.6),
    ("The defenders became known as the Battered Bastards of Bastogne.", 0.5),
    ("And McAuliffe, for the rest of his life, was known by one nickname. Nuts.", 0.8),
    # ENDING
    ("Today, a Sherman tank stands in the main square of Bastogne. The square is named after McAuliffe.", 0.5),
    ("Two hours to answer. Surrounded, outnumbered, out of almost everything.", 0.5),
    ("And all he needed was one word.", 0.8),
    ("And if you want to see how the US Army fooled the Germans with rubber tanks, the Ghost Army story is next.", 1.2),
]


def spoken(t: str) -> str:
    s = t
    for a, b in SAY:
        s = re.sub(a, b, s)
    s = s.replace("C-47s", "C forty-sevens").replace("Nuts!", "Nuts.")
    s = s.replace("1944", "nineteen forty-four").replace("1945", "nineteen forty-five").replace("2011", "twenty eleven")
    s = s.replace("December 22nd", "December twenty-second").replace("December 16th", "December sixteenth").replace("December 19th", "December nineteenth")
    s = s.replace("December 21st", "December twenty-first").replace("December 23rd", "December twenty-third").replace("December 26th", "December twenty-sixth")
    s = s.replace("January 25th", "January twenty-fifth").replace("January 6th", "January sixth")
    s = s.replace("28th", "twenty-eighth").replace("82nd", "eighty-second").replace("10th", "tenth").replace("705th", "seven oh fifth")
    s = s.replace("327th", "three twenty-seventh").replace("4th Armored", "fourth Armored")
    s = s.replace("SNAFU", "Snafu")
    return s


rows = [[i + 1, spoken(t), t, p] for i, (t, p) in enumerate(LINES)]
Path(__file__).with_name("script.json").write_text(json.dumps(rows, indent=1, ensure_ascii=False))
words = sum(len(t.split()) for t, _ in LINES)
print(f"{len(rows)} phrases, {words} words, ~{words / 150:.1f} min at 150 wpm")
