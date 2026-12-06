"""Locked prompt blocks and recurring character/asset tokens for Billionaires Unfold.

Imported by every build script (long-form and Shorts). Change a token here and rebuild;
never edit a token inside a single scene. Sources: 07_VISUAL_ASSETS/visual_style_guide.md, 06_CHARACTER_BIBLES/.
"""

PREFIX = ("2D hand-drawn illustrated business documentary animation, consistent character design, "
          "clean outlines, detailed illustrated environment, layered 2D composition, professional editorial illustration")
TAIL = ("semi-realistic illustrated characters, controlled dark-charcoal ink outlines of medium even weight, "
        "flat colour fills with two-step cel shading and soft painted gradients in the background only, "
        "muted editorial palette anchored on sky blue #4DA8DA, ice blue #EAF4FF, royal blue #2F6FED, "
        "crimson accent #E63946, cream #F5EBDD and charcoal #202124, warm consistent key light from the upper left, "
        "subtle paper grain texture")
NEG = ("3D render, CGI, photorealistic, photograph, live action, stock footage, anime, manga, chibi, stick figure, "
       "cartoon caricature, exaggerated proportions, plastic shading, lens flare, bokeh, depth-of-field blur, text, "
       "watermark, logo, signature, extra fingers, deformed hands")
ANIM = ("Animate the existing 2D illustration only. Keep the exact drawing style, outlines, colours and character "
        "design. No 3D conversion, no camera parallax that reveals new geometry, no photorealism.")
STORY = " Story-frame treatment: thin cream torn-paper border, saturation -20%."

# Character tokens (from 06_CHARACTER_BIBLES)
T = {
 'F_A1': "young Italian farm boy Ferruccio, about 14, thick short dark hair, square face, dark brows, rough cream cotton shirt with braces, scuffed boots, curious focused expression",
 'F_A2': "young Italian mechanic Ferruccio, early 20s, dark hair combed back, square face, thick dark brows, stocky build, charcoal work overalls with rolled sleeves, oil on hands",
 'F_A3': "Italian air-force vehicle mechanic Ferruccio, mid 20s, short dark military haircut, square face, thick dark brows, stocky, faded grey-green 1940s work uniform without insignia, sleeves rolled, holding a spanner",
 'F_A4': "Italian industrialist Ferruccio in his 30s, dark hair combed straight back with slightly rising hairline, square face, thick dark brows, stocky, cream work shirt with sleeves rolled, dark charcoal trousers, confident grin",
 'F_A5': "Italian industrialist Ferruccio Lamborghini in his late 40s, dark hair combed straight back with high receding hairline, broad square face, straight strong nose, thick dark brows, stocky solid build, charcoal 1960s suit with white shirt and dark tie, confident practical expression",
 'F_A6': "Italian industrialist Ferruccio in his late 50s, greying hair combed back, broad square face, thick brows now grey-flecked, stocky, charcoal suit with loosened tie, tired thoughtful expression",
 'F_A7': "elderly Italian winemaker Ferruccio in his 70s, white hair combed back, broad lined face, thick white brows, stocky, open-collar cream shirt and light jacket, calm content expression",
 'ENZO': "Italian motor-racing chief Enzo Ferrari in his early 60s, tall and upright, grey-white hair combed straight back, long face with strong large nose and heavy brows, dark tinted glasses, dark charcoal 1960s suit with white shirt and dark tie, reserved stern expression",
 'BIZ': "Italian engineer Giotto Bizzarrini in his mid 30s, dark hair, slim, white shirt with sleeves rolled, intense focused expression",
 'DAL': "young Italian chassis engineer Gian Paolo Dallara in his late 20s, short dark hair, slim, white shirt and thin dark tie, holding chassis blueprints",
 'STA': "young Italian engineer Paolo Stanzani in his late 20s, dark hair, slim, white shirt with rolled sleeves, sketching on a clipboard",
 'WAL': "New Zealand test driver Bob Wallace in his late 20s, lean, short light-brown hair, light short-sleeve shirt, driving gloves",
 'ANN': "Italian woman Annita Borgatti seen from behind, mid 20s, dark hair pinned up, 1940s cream blouse and dark skirt",
 'CLE': "silhouette of a young Italian woman in a 1940s dress, face not visible, soft back-light",
 'CARIOCA': "small 1940s Italian farm tractor improvised from war-surplus parts, exposed engine, large rear wheels with deep treads, single seat, faded olive and grey paint",
 'F250': "late-1950s Italian two-seat grand touring coupé, long bonnet, rounded fastback roof, oval front grille, wire wheels, deep red paint, no badge visible",
 'GTV': "1963 low Italian prototype coupé, sharp-nosed front with hidden headlamps, tapering fastback tail, six exhaust tips, metallic pale blue-grey paint, no badge visible",
 'MIURA': "1966 Italian mid-engine sports coupé, very low and curved, louvred rear window cover, eyelash headlamp surrounds, orange paint, no badge visible",
 'COUNTACH': "1974 Italian wedge-shaped sports car, sharp straight lines, scissor doors, side air ducts, lime-yellow paint, no badge visible",
 'SANTAGATA': "1960s Italian low industrial factory with long sawtooth roof, cream walls, big glass windows, poplar trees, flat Emilian farmland",
 'CENTO': "late-1940s small Italian workshop yard, brick walls, stacked army-surplus engines and wheels under a tin roof",
}



def tok(*keys):
    return "; ".join(T[k] for k in keys)

# ---- W2 Benz / Mercedes cast and assets (06_CHARACTER_BIBLES/w2_benz_cast.md) ----
T.update({
 'KB_K1': "German engineer Karl Benz in his early 40s, dark hair combed back, full dark beard and moustache, serious thoughtful eyes, slim, dark 1880s three-piece suit with high white collar, sleeves pushed up",
 'KB_K2': "elderly German inventor Karl Benz in his 80s, white hair, full white beard and moustache, dark 1920s suit, calm dignified expression",
 'BERTHA': "German woman Bertha Benz aged about 39, dark hair parted in the middle and pinned back, determined calm face, high-collared dark 1880s travelling dress with long skirt, small hat with a hat pin",
 'EUGEN': "German teenage boy Eugen, about 15, short dark hair, 1880s jacket and cap, sleeves rolled",
 'RICHARD': "German boy Richard, about 13, short light-brown hair, 1880s short jacket and cap",
 'DAIMLER': "German engineer Gottlieb Daimler in his early 50s, receding grey hair, full grey beard, dark 1880s suit",
 'MAYBACH': "German engineer Wilhelm Maybach in his mid 50s, short grey hair, full trimmed beard, focused eyes, dark 1900 suit with waistcoat",
 'JELLINEK': "Austrian businessman Emil Jellinek in his late 40s, elegant and well-fed, dark hair with receding hairline, thick moustache, light 1900 Riviera summer suit, confident smile",
 'MERCEDES_GIRL': "young girl Mercedes Jellinek about 10, long dark hair with a ribbon, white 1900 summer dress, quiet shy expression",
 'MOTORWAGEN': "1880s three-wheeled motor carriage with a single front wheel, two large spoked rear wheels, a bench seat, a horizontal flywheel and a single-cylinder engine at the back, belt drive, a steering tiller, dark lacquer and brass, no badge",
 'MERC35': "1901 early racing touring car, long and low for its time, honeycomb radiator at the front, wooden spoked wheels with pneumatic tyres, open two-seat body, white paint, no badge or text",
 'MANNHEIM_WS': "1880s German brick workshop with gas lamps, belts and pulleys on the ceiling, engine parts on benches",
 'WIESLOCH': "1880s small-town German pharmacy, shelves of glass bottles and wooden drawers, a counter with brass scales, on a cobbled street corner",
 'NICE1900': "1900 French Riviera promenade with palm trees, a blue sea, belle-epoque villas and horse carriages",
})

ERA_PRE1930 = "Era palette: pushed toward cream and sepia, blues desaturated about 30%, same line style"
