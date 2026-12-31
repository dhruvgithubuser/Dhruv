"""Battle off Samar narration: writes scripts/script.json as [scene, spoken (for the TTS), caption (exact wording), pause_after].
One phrase = one scene (52). Text = the approved script in docs/samar-long-2027-01-02.md; facts and citations live there."""
import json
import re
from pathlib import Path

SAY = [(r"Yamato", "Yah-mah-toh"), (r"Kurita", "Koo-ree-tah"), (r"Ozawa", "Oh-zah-wah"), (r"Shō-Go", "Show-Go"), (r"Kumano", "Koo-mah-no"),
       (r"Chikuma", "Chee-koo-mah"), (r"Musashi", "Moo-sah-shee"), (r"Samar", "Sah-mar"), (r"Leyte", "Lay-tee"), (r"Yukikaze", "Yoo-kee-kah-zay"),
       (r"Heermann", "Hair-man"), (r"Gambier", "Gam-beer"), (r"St\. Lo", "Saint Low"), (r"Nagato", "Nah-gah-toh"), (r"Sprague", "Sprayg")]

LINES = [
    ("Thirteen small ships, against the biggest battleship ever built. By every rule of naval war, you lose. So why did Yamato run? At dawn on the 25th of October 1944, an American pilot radioed something nobody wanted to hear.", 0.45),
    ("'I can see pagoda masts. I see the biggest meatball flag on the biggest battleship I ever saw.'", 0.45),
    ("That battleship was Yamato, the largest ever built. Behind her came three more battleships, eight cruisers and eleven destroyers.", 0.45),
    ("Between them and the American invasion beaches stood thirteen small ships. Six of them were escort carriers, built on merchant hulls. The rest were destroyers. Not one carried a gun bigger than five inches.", 0.45),
    ("They should have been wiped out by breakfast. Instead, three hours later, the most powerful fleet Japan had left turned around and went home. This is how it happened, and why historians still argue about it.", 1.6),
    ("To understand Samar, you have to understand the bait.", 0.45),
    ("In October 1944, a hundred and thirty thousand American soldiers had landed on Leyte. Japan's answer was a plan called Shō-Go: one last throw of the dice.", 0.45),
    ("Admiral Ozawa would sail south with Japan's last carriers, nearly empty of planes. Their job was to be seen, and to drag Admiral Halsey's mighty Third Fleet away.", 0.45),
    ("While Halsey chased the decoy, two battle fleets would close on Leyte Gulf like pincers, one from the south, one from the north through the San Bernardino Strait.", 0.45),
    ("Kurita's fleet was hit hard on the way in. Submarines sank his flagship, and US aircraft sank Yamato's giant sister, Musashi. For a moment, it looked like he was retreating.", 0.45),
    ("Halsey took the bait. That night he led his entire fleet north after Ozawa's carriers, and left the strait unguarded.", 0.45),
    ("At three in the morning, Kurita's ships slipped through it and turned south. Nobody was waiting for them, except Taffy 3.", 1.0),
    ("Taffy 3 was a support group. Its job was to bomb the beaches and hunt submarines, not to fight battleships.", 0.45),
    ("Its commander, Rear Admiral Clifton Sprague, didn't believe the sighting at first. Then the shells started falling.", 0.45),
    ("At about seven o'clock, Yamato opened fire from seventeen miles away. Her shells were packed with coloured dye so each ship could see its own splashes. The Americans watched columns of red, yellow and green water rise around their carriers.", 0.45),
    ("Sprague had seconds to decide. His carriers could make eighteen knots. The Japanese cruisers could make thirty. He couldn't outrun them.", 0.45),
    ("So he did three things. He turned into a rain squall. He launched every plane he had, armed or not. And he ordered his escorts to hide the carriers behind smoke.", 0.45),
    ("Some of those pilots flew at battleships carrying depth charges, or nothing at all, making dummy runs just to draw fire.", 1.0),
    ("One captain didn't wait for orders.", 0.45),
    ("Commander Ernest Evans, of Cherokee and Creek descent, had told his crew on the day his ship was commissioned exactly who he was.", 0.45),
    ("His crew remembered him saying: 'This is going to be a fighting ship. I intend to go in harm's way, and anyone who doesn't want to go along had better get off right now.'", 0.45),
    ("Now the destroyer Johnston turned and charged straight at the Japanese fleet, alone.", 0.45),
    ("Battleship shells bracketed her as she ran in. At five miles she fired all ten of her torpedoes. One hit the heavy cruiser Kumano and blew her bow clean off. A second cruiser stopped to help, and both were out of the battle.", 0.45),
    ("Then Yamato found her. Three of the biggest shells ever fired at a destroyer tore through Johnston's stern. More hit her bridge, and Evans lost two fingers. He wrapped his hand and kept fighting.", 0.45),
    ("Johnston limped into a rain squall to patch herself up. She wasn't finished.", 1.0),
    ("At sixteen minutes past seven, Sprague gave the order every destroyer man understood: attack.", 0.45),
    ("Hoel and Heermann went in next. Behind them came the smallest warship in the fight: the destroyer escort Samuel B. Roberts, built to hunt submarines.", 0.45),
    ("Her captain, Lieutenant Commander Robert Copeland, told his crew they were going into a fight against overwhelming odds, from which survival could not be expected.", 0.45),
    ("Hoel's torpedoes did something nobody expected. To dodge them, Yamato turned away north, and ran from the battle for precious minutes, taking Admiral Kurita with her.", 0.45),
    ("Samuel B. Roberts closed so near the cruiser Chikuma that the Japanese guns couldn't aim low enough to hit her. Her engineers pushed the engines far past their limits. When she ran out of high-explosive shells, she fired armour-piercing, then practice rounds, then star shells, and set Chikuma's decks on fire.", 0.45),
    ("Japanese commanders were now reporting American cruisers, even battleships. The smoke, the squalls and the sheer aggression were working.", 1.0),
    ("But courage doesn't stop an eighteen-inch shell.", 0.45),
    ("The carrier Gambier Bay fell behind. Battleship and cruiser fire tore into her: at least fifteen hits in forty minutes. She rolled over and sank, the only American aircraft carrier ever sunk by enemy gunfire.", 0.45),
    ("Hoel was hit more than forty times before she went down. Samuel B. Roberts, holed below the waterline, sank soon after.", 0.45),
    ("And Johnston, crippled, came out of the rain one last time. She threw herself between the carriers and a cruiser leading a column of destroyers, and fought them until she couldn't move.", 0.45),
    ("As she went down, the Japanese destroyer Yukikaze came alongside. Her crew lined the rail, and her captain saluted.", 0.45),
    ("More than a hundred and eighty men died with Johnston. Commander Evans was never found.", 1.2),
    ("By nine in the morning, Kurita was winning. Three American warships and a carrier were gone. Leyte Gulf, and the invasion fleet, lay open ahead of him.", 0.45),
    ("At about twenty past nine, he sent a signal: 'All ships, my course north, speed twenty.'", 0.45),
    ("Why? Start with what he thought he was fighting. Kurita believed those little escort carriers were Halsey's big fleet carriers. In his mind, he'd met the main American fleet, and more of it could be coming.", 0.45),
    ("Second, he had lost control. Dodging torpedoes had dragged Yamato out of the battle, and his fleet was scattered across miles of smoke and rain.", 0.45),
    ("Third, he was blind. He never received the signal that Halsey had taken the bait. For all he knew, the Third Fleet was over the horizon.", 0.45),
    ("Fourth, fuel, and the planes that never stopped coming. Three of his heavy cruisers had been sunk or crippled from the air.", 0.45),
    ("Kurita's own explanations changed over the years. He spoke of exhaustion. A friend said he talked of not wanting thousands of men to die for nothing. Historians are still arguing.", 0.45),
    ("But on the bridge of the escort carriers, nobody was arguing. A sailor watching the giants leave shouted, 'Damn it, boys, they're getting away!'", 1.0),
    ("It wasn't over. Within hours, Japanese suicide planes struck. The carrier St. Lo was sunk, one of the first ships lost to a planned kamikaze attack.", 0.45),
    ("Hundreds of survivors from the sunken ships drifted for two days because their position had been radioed wrongly. Men died of thirst, exposure and sharks.", 0.45),
    ("When a rescue ship finally came, its captain shouted one question to prove they were American: 'Who won the World Series?' 'St. Louis Cardinals!'", 0.45),
    ("More than a thousand Americans died off Samar. Japan lost three heavy cruisers and close to three thousand men, and the invasion of the Philippines went on.", 0.45),
    ("Admiral Nimitz called Taffy 3's survival 'nothing short of special dispensation from the Lord Almighty.' Evans received the Medal of Honor. Taffy 3 received the Presidential Unit Citation.", 0.45),
    ("And in 2021 and 2022, explorers found Johnston and Samuel B. Roberts, almost seven kilometres down. They are the deepest shipwrecks ever found, still lying where they fell.", 0.45),
    ("Thirteen small ships, against the biggest battleship ever built. Most historians agree it shouldn't have been a fight. It was one of the greatest last stands in naval history.", 0.5),
]


def spoken(t: str) -> str:
    s = t
    for a, b in SAY:
        s = re.sub(a, b, s)
    s = s.replace("1944", "nineteen forty-four").replace("2021", "twenty twenty-one").replace("2022", "twenty twenty-two")
    s = s.replace("25th", "twenty-fifth").replace("'", "'")
    return s

rows = [[i + 1, spoken(t), t, p] for i, (t, p) in enumerate(LINES)]
Path(__file__).with_name("script.json").write_text(json.dumps(rows, indent=1, ensure_ascii=False))
words = sum(len(t.split()) for t, _ in LINES)
print(f"{len(rows)} phrases, {words} words, ~{words / 145:.1f} min at 145 wpm")
