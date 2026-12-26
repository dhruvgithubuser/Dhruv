"""Narration for "The ENTIRE Anglo-Zulu War in 20 Minutes" (16:9 long video).

Each line: (scene, caption text, pause after in s). The spoken text is derived from the caption: years and figures
are spelled out so the TTS reads them the way a narrator would. Every fact is from the cited research brief
(output/research-script-sceneplan.md); quotations are verbatim from the sources listed there.

    python3 scripts/build-script.py   ->  scripts/script.json
"""
import json
import re
from pathlib import Path

L = [
    # ── 0:00 HOOK ──────────────────────────────────────────────────────────────
    (1, "You were taught the Empire always won. On January 22, 1879, it lost more than 1,300 men before sunset.", 0.7),
    (2, "That afternoon, over a hill in southern Africa called Isandlwana, the sun began to go dark.", 0.5),
    (3, "Beneath it, a British camp was being overrun by the army of the Zulu kingdom.", 0.5),
    (4, "Within eight months, the Zulu capital was ash, and its king was a prisoner.", 0.6),
    (5, "This is how the British Empire lost to an army armed mostly with spears, and still destroyed a kingdom.", 0.9),
    (6, "The entire Anglo-Zulu War. Six months. Every battle that mattered.", 1.0),
    # ── 0:40 AN ULTIMATUM BUILT TO BE REFUSED ─────────────────────────────────
    (7, "To understand the war, start with a map. Southern Africa, 1878.", 0.5),
    (8, "Britain held the Cape Colony and Natal, on the coast. Inland lay the Boer republics. Britain had annexed one of them, the Transvaal, the year before.", 0.5),
    (9, "In London, the Colonial Secretary, Lord Carnarvon, had a plan. Join it all into one confederation under British rule, the way Canada had been joined in 1867.", 0.5),
    (10, "To make it happen, he sent Sir Henry Bartle Frere to the Cape, as Britain's High Commissioner.", 0.5),
    (11, "Frere saw one obstacle above all. On Natal's border sat an independent kingdom, with an army of tens of thousands. The Zulu kingdom.", 0.5),
    (12, "Its king was Cetshwayo kaMpande. He had ruled since 1873. He did not want a war with Britain.", 0.5),
    (13, "And London did not want one either. In November 1878, the new Colonial Secretary wrote that \"we cannot have a Zulu war in addition to other greater and too possible troubles.\"", 0.6),
    (14, "But Frere was nearly 6,000 miles from London, and letters took weeks.", 0.5),
    (15, "A boundary commission had studied a land dispute between the Zulus and the Transvaal. It found almost entirely for the Zulus. Frere held back its findings.", 0.5),
    (16, "Instead, he built a case on three border incidents. Two wives of a Zulu chief, Sihayo, had fled into Natal. They were seized, taken back, and executed.", 0.5),
    (17, "A colonial surveyor and his assistant were detained on the Thukela River, and later released.", 0.5),
    (18, "By themselves, these were flimsy grounds for an invasion.", 0.6),
    (19, "On December 11, 1878, Zulu envoys were called to a fig tree beside the Thukela River.", 0.4),
    (20, "There, they were read an ultimatum. 13 demands. Hand over the accused. Pay fines in cattle. Accept a British Resident at the king's court.", 0.4),
    (21, "And the one no Zulu king could accept: disband the army.", 0.6),
    (22, "It was a demand built to be refused. The deadlines ran out on January 10, 1879.", 0.5),
    (23, "Frere had been slow to tell London what he was doing. The full text of the ultimatum only reached the government in early January. By then, it was too late.", 0.5),
    (24, "On the border, over 17,000 men were waiting. Their commander was Lieutenant General Lord Chelmsford.", 0.9),
    # ── 2:30 THE ZULU ARMY ─────────────────────────────────────────────────────
    (25, "So what was Britain about to invade?", 0.5),
    (26, "The Zulu kingdom had been built by King Shaka in the 1810s. It was a nation organised for war.", 0.5),
    (27, "Every Zulu man served the king in a regiment of men his own age, called an ibutho. Together, they were the amabutho.", 0.5),
    (28, "They were not paid professionals. They were a citizen army, called up when the king needed them.", 0.5),
    (29, "How many? Estimates run from about 35,000 to 60,000 men.", 0.5),
    (30, "Their main weapon was the iklwa, a short, heavy stabbing spear, carried with a cowhide shield.", 0.5),
    (31, "Some carried firearms, mostly old muskets and outdated rifles. Their powder was poor, and few were trained to shoot well.", 0.5),
    (32, "Their real weapons were speed, discipline, and one famous formation: the horns of the buffalo.", 0.5),
    (33, "In the centre, the chest. Its job was to drive straight at the enemy, and pin him in place.", 0.4),
    (34, "On each side, the horns. Fast, young regiments that ran wide around the enemy's flanks.", 0.4),
    (35, "Behind, the loins. A reserve of veterans, waiting to finish the job.", 0.4),
    (36, "When the horns met behind the enemy, the trap was closed.", 0.6),
    (37, "Against this, Britain had the Martini-Henry rifle. A breech-loader, firing a heavy lead bullet, deadly at long range.", 0.5),
    (38, "It had field guns, rockets, and later, Gatling guns.", 0.4),
    (39, "Chelmsford's biggest worry was not that the Zulus would beat him. It was that they would avoid a battle altogether.", 0.9),
    # ── 4:30 INVASION ──────────────────────────────────────────────────────────
    (40, "On January 11, 1879, the invasion began.", 0.5),
    (41, "Chelmsford sent three columns into Zululand, all aimed at the king's royal homestead, oNdini, which the British called Ulundi.", 0.5),
    (42, "On the coast, Colonel Charles Pearson's column crossed the lower Thukela.", 0.4),
    (43, "In the north, Colonel Evelyn Wood's column advanced from Utrecht.", 0.4),
    (44, "And in the centre, the main column crossed the Buffalo River at a mission station called Rorke's Drift. Chelmsford rode with it.", 0.5),
    (45, "A fourth force, under Colonel Anthony Durnford, waited in reserve near the border.", 0.5),
    (46, "The centre column was around 4,700 strong: British regulars, colonial volunteers, and African troops of the Natal Native Contingent.", 0.5),
    (47, "It moved slowly. Heavy ox wagons, rough tracks, and rivers to cross.", 0.5),
    (48, "On January 20, it made camp beneath a strange, sphinx-shaped hill. Isandlwana.", 0.5),
    (49, "Chelmsford did not dig in. He did not circle the wagons into a laager. The camp was temporary, and he did not believe the Zulus would dare attack it.", 0.5),
    (50, "But the Zulu army was already on its way. Around 20,000 men, under the veteran commander Ntshingwayo kaMahole.", 0.5),
    (51, "The king's order, as it was recorded: \"March slowly, attack at dawn, and eat up the red soldiers.\"", 1.0),
    # ── 6:00 ISANDLWANA ────────────────────────────────────────────────────────
    (52, "On January 21, the Zulu army slipped into the Ngwebeni Valley, about seven miles from the camp. The British had no idea it was there.", 0.5),
    (53, "Before dawn on the 22nd, Chelmsford marched out to the south-east, where Zulu groups had been seen. He took about 2,800 men.", 0.5),
    (54, "He had split his force, in enemy country, without knowing where the enemy's main army was.", 0.5),
    (55, "Left behind at Isandlwana: just over 1,300 men under Lieutenant Colonel Henry Pulleine.", 0.4),
    (56, "At about 10:30, Durnford arrived with about 500 more, most of them African horsemen, and a rocket battery.", 0.4),
    (57, "The camp now held around 1,800 men.", 0.5),
    (58, "Around 11, a troop of Durnford's scouts under Lieutenant Charles Raw chased a few Zulus over the high ground. They reached the edge of a valley, and looked down.", 0.4),
    (59, "Below them sat the main Zulu army. 20,000 men.", 0.7),
    (60, "The regiments rose and poured out of the valley. They had no time to form up as planned. They deployed on the run.", 0.4),
    (61, "And still they fell into the horns of the buffalo.", 0.4),
    (62, "The chest, 7,000 to 9,000 men, came straight at the camp. The horns ran wide around both flanks.", 0.5),
    (63, "Pulleine sent his companies of the 24th Regiment out into a long firing line, far from the tents.", 0.4),
    (64, "For a while, it worked. Volley after volley pinned the Zulu chest down in the grass.", 0.5),
    (65, "But the line was long, thin, and a long way from its reserve ammunition.", 0.5),
    (66, "On the right, Durnford's men fought from a dry riverbed. Far from the wagons, they began to run out of ammunition, and pulled back.", 0.5),
    (67, "So how did spears overrun a camp full of rifles? For a century, one story explained it all.", 0.4),
    (68, "Ammunition boxes, screwed shut, and too few screwdrivers to open them.", 0.5),
    (69, "Modern historians are not so sure. Some argue the main firing line never ran dry. The men far out on the flanks probably did.", 0.5),
    (70, "Others blame the deployment itself: too wide a front, too few men, and no laager to fall back on.", 0.5),
    (71, "What is clear is the result. The British fire slackened, the line fell back toward the camp, and the chest rose out of the grass and charged.", 0.7),
    (72, "And then, at about 2:30, the sky went wrong.", 0.6),
    (73, "The moon was passing in front of the sun. A solar eclipse.", 0.4),
    (74, "As one Zulu warrior remembered it: \"The sun turned black in the middle of the battle.\"", 0.7),
    (75, "In the strange half-light, the horns closed. The camp was surrounded.", 0.5),
    (76, "The fighting swept through the tents and the wagons, hand to hand. Small groups of soldiers stood back to back, until they had nothing left to fire.", 0.5),
    (77, "Survivors ran for the Buffalo River, down a rocky path later called Fugitives' Drift.", 0.4),
    (78, "Lieutenants Melvill and Coghill tried to save the Queen's Colour of the 24th. They were killed on the far bank. In 1907, both were awarded the Victoria Cross.", 0.6),
    (79, "By about 3:30, the camp had fallen.", 0.6),
    (80, "Of around 1,800 men in the camp, more than 1,300 were killed. 52 officers died. Only five Imperial officers survived.", 0.5),
    (81, "The Zulu army paid too. No one counted its dead. Estimates run from about 1,000 to 3,000.", 0.5),
    (82, "At sundown, Chelmsford marched back into the silent camp. His words were recorded: \"But I left over 1,000 men to guard the camp.\"", 0.7),
    (83, "But the day was not over. A Zulu reserve that had missed the main battle crossed the river into Natal, heading for the mission station at Rorke's Drift.", 0.5),
    (84, "Up to 4,000 men are now heading for about 150.", 1.0),
    # ── 10:30 RORKE'S DRIFT ────────────────────────────────────────────────────
    (85, "Rorke's Drift was a Swedish mission station, turned into a supply depot and a field hospital.", 0.4),
    (86, "It was held by B Company of the 2nd Battalion, 24th Foot, under Lieutenant Gonville Bromhead, and Lieutenant John Chard, a Royal Engineer. Chard was senior, so he took command.", 0.5),
    (87, "In the afternoon, riders from Isandlwana came in with the news. The camp was gone, and the Zulus were coming.", 0.5),
    (88, "They could have run. But Acting Assistant Commissary James Dalton pointed out that a small column in open country, with carts full of hospital patients, would be caught and destroyed.", 0.5),
    (89, "So they stayed, and built walls. Bags of maize, called mealie bags, and heavy wooden biscuit boxes, joining the hospital and the storehouse.", 0.5),
    (90, "Then, as the Zulus came into view, the African troops of the Natal Native Contingent fled. The garrison fell to around 150 men, some of them hospital patients.", 0.5),
    (91, "The force coming at them was the Undi corps, 3,000 to 4,000 men, led by Prince Dabulamanzi kaMpande, the king's half-brother.", 0.4),
    (92, "Cetshwayo had told his army not to cross into Natal. Dabulamanzi crossed anyway.", 0.6),
    (93, "At 4:30 in the afternoon, the attack began.", 0.4),
    (94, "Wave after wave came at the barricades. The defenders fired, and fought with bayonets across the mealie bags.", 0.4),
    (95, "The Zulus set the hospital's thatched roof alight. Inside, Private Henry Hook and Private John Williams hacked holes through the walls, and dragged the patients out, room by room.", 0.5),
    (96, "As darkness fell, Chard pulled his men back into a smaller ring around the storehouse, with a last redoubt of mealie bags in the middle.", 0.4),
    (97, "The burning hospital lit the yard. The fighting went on in its glow, for hour after hour.", 0.5),
    (98, "By dawn, the Zulus had gone. The defenders had fought for the better part of ten hours. Of 20,000 rounds at the mission, only 900 were left.", 0.5),
    (99, "17 of the garrison were killed. Around the post, 351 Zulu bodies were counted.", 0.5),
    (100, "11 Victoria Crosses were awarded to the defenders. Seven went to men of the 24th, the most ever received by one regiment for a single action.", 0.5),
    (101, "Not everyone was impressed. Sir Garnet Wolseley wrote: \"it is monstrous making heroes of those who, shut up in buildings at Rorke's Drift, could not bolt and fought like rats for their lives, which they could not otherwise save.\"", 0.6),
    (102, "So why did Rorke's Drift hold? Walls. A small perimeter. Ammunition within arm's reach. And men who had nowhere to run.", 0.5),
    (103, "Everything Isandlwana did not have.", 0.9),
    # ── 13:00 BRITAIN HITS BACK ────────────────────────────────────────────────
    (104, "So why did this happen? If the Zulus could destroy a British camp in a single afternoon, why didn't Isandlwana win them the war?", 0.6),
    (105, "Because Britain could send another army. London was stunned, and reinforcements were rushed out. The first troops reached Durban on March 7.", 0.5),
    (106, "On the coast, Pearson's column had won its own battle at Inyezane, the very same day as Isandlwana.", 0.4),
    (107, "Then he dug in at an abandoned Norwegian mission at Eshowe. The Zulus surrounded it. He was trapped there for more than two months.", 0.4),
    (108, "His best link to the outside world was light: a heliograph, flashing signals with a mirror, to Fort Tenedos on the Thukela.", 0.5),
    (109, "In the north, the war was still going badly. On March 12, at the Ntombe River, an escort guarding a supply convoy was overrun at dawn. 80 to 100 British were killed.", 0.5),
    (110, "On March 28, Colonel Redvers Buller's mounted troops attacked the Zulu stronghold on Hlobane mountain.", 0.4),
    (111, "Then the main Zulu army appeared. Buller's men were driven down a steep, boulder-strewn slope known as Devil's Pass, with heavy losses.", 0.5),
    (112, "The next day, that same Zulu army, some 20,000 men, attacked Wood's fortified camp at Kambula.", 0.4),
    (113, "The king had warned his commanders not to attack fortified positions. They attacked anyway.", 0.4),
    (114, "This time, the British fought from wagon laagers and a redoubt, with artillery. For four hours, the Zulus charged, and were shot down.", 0.5),
    (115, "28 British were killed. The Zulus lost up to 2,000. Kambula was the turning point of the war.", 0.5),
    (116, "On April 2, Chelmsford's relief column was attacked at Gingindlovu. He had learned. His men fought from inside a laager, and around 1,000 Zulus were killed.", 0.4),
    (117, "Eshowe was relieved the next day.", 0.5),
    (118, "So, the answer. The Zulu army could beat British soldiers in the open. It could not beat them behind walls and wagons. And from now on, the British never fought them in a thin line, far from their defences.", 1.0),
    # ── 15:00 NAPOLEON'S HEIR ──────────────────────────────────────────────────
    (119, "Then the war claimed a victim that shocked all of Europe.", 0.5),
    (120, "Louis-Napoléon, the Prince Imperial. The only child of Emperor Napoleon III.", 0.4),
    (121, "When his father lost his throne, the family went into exile in England. The prince trained at the Royal Military Academy, Woolwich. To French Bonapartists, he was Napoleon IV.", 0.5),
    (122, "He wanted to fight. With help from his mother, Empress Eugénie, and from Queen Victoria, he was allowed to go to Zululand.", 0.5),
    (123, "Chelmsford ordered that he must be escorted at all times. Lieutenant Jahleel Carey was given charge of him.", 0.5),
    (124, "On June 1, 1879, the prince rode out on patrol with Carey and a few troopers. At noon, they stopped to rest at a deserted Zulu homestead. No lookout was posted.", 0.5),
    (125, "About 40 Zulus opened fire, and rushed them.", 0.4),
    (126, "The prince grabbed at the holster on his saddle as his horse bolted. The strap broke. He fell, and his horse trampled his arm.", 0.4),
    (127, "He got up, drew his revolver with his left hand, and ran. The Zulus caught him.", 0.5),
    (128, "When his body was recovered the next day, a surgeon counted 18 wounds.", 0.5),
    (129, "Two troopers and a guide were also killed. Carey and the rest escaped.", 0.4),
    (130, "Carey was court-martialled. In Europe, the death of Napoleon's heir, in a war London had never wanted, became an international sensation.", 1.0),
    # ── 16:30 ULUNDI ───────────────────────────────────────────────────────────
    (131, "By now, Chelmsford was a man in a hurry. London had sent Sir Garnet Wolseley to replace him.", 0.4),
    (132, "Chelmsford wanted one final battle before Wolseley arrived.", 0.4),
    (133, "Cetshwayo sent messengers, asking for peace. They brought elephant tusks as a gift. They were turned away.", 0.5),
    (134, "On July 4, 1879, Chelmsford's army crossed the White Mfolozi River and marched onto the plain in front of oNdini.", 0.4),
    (135, "He formed his army into a giant hollow square. More than 5,000 men, with field guns and Gatling guns at the corners and sides.", 0.4),
    (136, "This time, there would be no thin line far from the camp. The square was the fortress.", 0.5),
    (137, "Around 12,000 to 15,000 Zulus attacked from every side.", 0.4),
    (138, "None of them reached the square.", 0.5),
    (139, "After about half an hour of concentrated fire from artillery, Gatling guns and thousands of rifles, the Zulu attack broke.", 0.4),
    (140, "Then the 17th Lancers rode out of the square, and chased down the retreating warriors.", 0.4),
    (141, "British losses: 13 killed. Zulu casualties: around 1,500.", 0.5),
    (142, "On Chelmsford's orders, the royal homestead was set on fire. It burned for days.", 0.5),
    (143, "Chelmsford handed his command to Wolseley, and went home. He never commanded in the field again.", 0.5),
    (144, "Cetshwayo escaped, and was hunted for weeks. On August 28, he was captured in the Ngome forest, and sent into exile at Cape Town.", 1.0),
    # ── 18:00 WHAT HAPPENED NEXT ───────────────────────────────────────────────
    (145, "Britain did not annex Zululand. Wolseley broke it into 13 separate chiefdoms.", 0.4),
    (146, "Within a few years, rival Zulu factions were at war with each other.", 0.5),
    (147, "In 1882, Cetshwayo was allowed to come to London to plead his case. He met Queen Victoria. This photograph was taken that year.", 0.5),
    (148, "Britain restored him to part of his kingdom in 1883. It failed. Rivals drove him out, and in February 1884, he died at Eshowe.", 0.5),
    (149, "In 1887, Britain annexed what was left of Zululand.", 0.5),
    (150, "In London, the war helped bring down Disraeli's government in the 1880 election. Frere was recalled.", 0.9),
    # ── 19:00 ENDING ───────────────────────────────────────────────────────────
    (151, "So why did Britain win? Not because it won every battle. Because it could lose an army, and send another.", 0.5),
    (152, "The Zulu kingdom could not. Every victory cost it thousands of men it could never replace.", 0.6),
    (153, "On January 22, 1879, the sun went dark over Isandlwana. For the Zulu kingdom, the light never fully came back.", 0.8),
    (154, "If you want that afternoon minute by minute, the full story of Isandlwana is next.", 1.2),
]

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def words(n):
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000:
        return ONES[n // 100] + " hundred" + (" and " + words(n % 100) if n % 100 else "")
    if 1100 <= n < 2000 and n % 100 == 0:
        return words(n // 100) + " hundred"
    if n < 1_000_000:
        return words(n // 1000) + " thousand" + ((" and " if n % 1000 < 100 else " ") + words(n % 1000) if n % 1000 else "")
    raise ValueError(n)


def year(y):
    return words(y // 100) + " " + ("hundred" if y % 100 == 0 else ("oh-" + ONES[y % 100] if y % 100 < 10 else words(y % 100)))


ORD = {1: "first", 2: "second", 3: "third", 4: "fourth", 7: "seventh", 10: "tenth", 11: "eleventh", 12: "twelfth", 20: "twentieth",
       21: "twenty-first", 22: "twenty-second", 24: "twenty-fourth", 28: "twenty-eighth", 17: "seventeenth"}
MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December"


def spoken(c):
    s = c
    s = re.sub(rf"\b({MONTHS}) (\d{{1,2}})\b", lambda m: f"{m.group(1)} {ORD[int(m.group(2))]}", s)
    s = re.sub(r"\bthe (\d{1,2})(st|nd|rd|th)\b", lambda m: "the " + ORD[int(m.group(1))], s)
    s = re.sub(r"\b(\d{1,2})(st|nd|rd|th)\b", lambda m: ORD[int(m.group(1))], s)
    s = s.replace("Napoleon III", "Napoleon the Third").replace("Napoleon IV", "Napoleon the Fourth")
    s = s.replace("1810s", "eighteen-tens")
    s = re.sub(r"\b(\d{1,2}):(\d{2})\b", lambda m: words(int(m.group(1))) + "-" + words(int(m.group(2))), s)
    s = re.sub(r"\b(1[6-9]\d\d)\b", lambda m: year(int(m.group(1))), s)
    s = re.sub(r"\b\d{1,3}(,\d{3})+\b|\b\d+\b", lambda m: words(int(m.group(0).replace(",", ""))), s)
    s = s.replace("kaMpande", "ka Mpande").replace("kaMahole", "ka Mahole").replace("Eugénie", "Eugenie")
    s = s.replace("Louis-Napoléon", "Louis Napoleon").replace("oNdini", "Ondini")
    return s


if __name__ == "__main__":
    out = [[n, spoken(c), c, p] for n, c, p in L]
    assert [x[0] for x in out] == list(range(1, len(out) + 1)), "scenes must be 1..N in order"
    (Path(__file__).resolve().parent / "script.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
    w = sum(len(c.split()) for _, c, _ in L)
    print(f"{len(out)} scenes, {w} words, ~{w / 145:.1f} min at 145 wpm")
    for x in out:
        if re.search(r"\d", x[1]):
            print("DIGIT LEFT:", x[1])
