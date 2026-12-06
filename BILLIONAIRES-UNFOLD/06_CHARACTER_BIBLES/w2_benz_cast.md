# W2 Cast: Karl Benz, Bertha Benz and the Mercedes story

Used in Shorts Days 5–8 and the W2 long film. Same rules as `character_system.md`: likeness from documented photos only, a 2D semi-realistic style, story-frame treatment for anything disputed.

> **Verify before G4:** the looks below describe widely published period photos of each person. Check them against the reference links when approving the sheets.

Era palette rule: before 1930 → push toward cream and sepia, blues desaturated about 30% (style guide §2).

| ID | Person | Documented role [W2 brief] | Version used | Reference | Token |
|---|---|---|---|---|---|
| CHR_BENZ_KARL | Karl Benz | Inventor of the Patent-Motorwagen (patent 1886) [M2] | **K1** 1885–1890, about 41–46 | https://commons.wikimedia.org/wiki/Category:Carl_Benz | `German engineer Karl Benz in his early 40s, dark hair combed back, full dark beard and moustache, serious thoughtful eyes, slim, dark 1880s three-piece suit with high white collar, sleeves pushed up in the workshop` |
| CHR_BENZ_KARL | Karl Benz | — | **K2** 1920s, about 80 | same | `elderly German inventor Karl Benz in his 80s, white hair, full white beard and moustache, dark 1920s suit, calm dignified expression` |
| CHR_BENZ_BERTHA | Bertha Benz | Drove the first long-distance car trip in 1888 [M6] | **B1** 1888, age 39 | https://commons.wikimedia.org/wiki/Category:Bertha_Benz | `German woman Bertha Benz aged about 39, dark hair parted in the middle and pinned back, determined calm face, high-collared dark 1880s travelling dress with long skirt, small hat with a hat pin` |
| CHR_BENZ_EUGEN | Eugen Benz | Elder son, about 15 in 1888 [M11] | 1888 | No close-up needed | `German teenage boy Eugen, about 15, short dark hair, 1880s jacket and cap, sleeves rolled, pushing a vehicle` |
| CHR_BENZ_RICHARD | Richard Benz | Younger son, 13 or 14 in 1888 [M11] | 1888 | No close-up needed | `German boy Richard, about 13, short light-brown hair, 1880s short jacket and cap, holding a lantern` |
| CHR_DAIMLER_GOTTLIEB | Gottlieb Daimler | Built engines and motor vehicles with Maybach in Cannstatt [M1, M4] | 1886, age 52 | https://commons.wikimedia.org/wiki/Category:Gottlieb_Daimler | `German engineer Gottlieb Daimler in his early 50s, receding grey hair, full grey beard, dark 1880s suit, standing in a garden workshop` |
| CHR_MAYBACH_WILHELM | Wilhelm Maybach | Designer; built the Mercedes 35 hp [M14, M15] | 1900, age 54 | https://commons.wikimedia.org/wiki/Category:Wilhelm_Maybach | `German engineer Wilhelm Maybach in his mid 50s, short grey hair, full trimmed beard, focused eyes, dark 1900 suit with waistcoat, holding drawing instruments` |
| CHR_JELLINEK_EMIL | Emil Jellinek | Businessman and consul in Nice; ordered the first Mercedes [M13, M14] | 1900, age 47 | https://commons.wikimedia.org/wiki/Category:Emil_Jellinek | `Austrian businessman Emil Jellinek in his late 40s, elegant and well-fed, dark hair with receding hairline, thick moustache, light 1900 Riviera summer suit, confident salesman's smile` |
| CHR_JELLINEK_MERCEDES | Mercédès Jellinek | His daughter; the brand is named after her [M18] | 1900, about 10–11 | https://commons.wikimedia.org/wiki/Category:Merc%C3%A9d%C3%A8s_Jellinek | `young girl Mercédès Jellinek about 10, long dark hair with a ribbon, white 1900 summer dress, quiet shy expression` (use her known childhood photo as the reference; draw her mostly in profile or at a distance) |

## Recurring assets (add to `07_VISUAL_ASSETS/prompt_blocks.py`)
| ID | Token |
|---|---|
| VEH_MOTORWAGEN_1886 | 1880s three-wheeled motor carriage with a single front wheel, two large spoked rear wheels, a bench seat, a horizontal flywheel and a single-cylinder engine at the back, belt drive, a steering tiller, dark lacquer and brass, no badge |
| VEH_MERCEDES35_1901 | 1901 early racing touring car, long and low for its time, honeycomb radiator at the front, wooden spoked wheels with pneumatic tyres, open two-seat body, white paint, no badge or text |
| LOC_MANNHEIM_WORKSHOP | 1880s German brick workshop with gas lamps, belts and pulleys on the ceiling, engine parts on benches |
| LOC_WIESLOCH_PHARMACY | 1880s small-town German pharmacy, shelves of glass bottles and wooden drawers, a counter with brass scales, a corner building on a cobbled street |
| LOC_NICE_1900 | 1900 French Riviera promenade with palm trees, a blue sea, belle-époque villas and horse carriages |

Logo rule: never draw the three-pointed star, the laurel or any Mercedes or Benz badge. When the brand must be shown, use plain text added in the edit.
