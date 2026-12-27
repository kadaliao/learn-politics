"""批量生成木刻风格插画：概念图每 6 张拼一版再裁开，政体海报单张。
用法: python3 tools/art.py [sheets|posters|covers|all] [--only 名称]"""
import json, os, subprocess, sys, concurrent.futures as cf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'art-raw'); os.makedirs(RAW, exist_ok=True)
MODEL = 's2a-cclsp-top/gpt-image-2.6-sunburst'
STYLE = ("Linocut relief print in the spirit of 1930s Vienna pictorial statistics (Isotype) and Gerd Arntz: bold simplified human figures with small round heads and no facial features, "
 "crisp carved edges, flat inks only: vermilion red, deep prussian blue, warm ochre yellow, black, and bone white; slight speckled ink texture, tiny misregistration, long hard diagonal shadows falling to the lower right, strong geometric composition, generous empty space. "
 "Absolutely no text, no letters, no numbers, no flags of real countries, no watermark. ")
GRID = ("A contact sheet: exactly 6 separate square illustrations arranged in a precise grid of 3 columns and 2 rows, all cells equal size, separated by plain pure white gutters of equal width, each cell with its own flat solid background colour filling the cell to its edges. ")
P = "In portrait cells draw a bold linocut bust of a historical thinker with simplified carved facial planes (portraits are the only exception to the no-face rule). "
S = {
 's01': [('power','vermilion','one hand holding a bundle of puppet strings, but the strings lead down to a crowd of tiny people who are the ones holding the hand up'),
  ('legitimacy','prussian blue','a king on a throne that floats in the air, held up only by a crowd of people looking up and believing; one person has turned away and that corner of the throne is tilting'),
  ('state','ochre yellow','a big empty suit of official clothes standing upright with nobody inside, a crown-like hat above the empty collar, small people walking in and out of it through a door in the chest'),
  ('sovereignty','bone white','a circle drawn on the ground, one figure inside it standing with arms folded, several larger figures outside whose feet stop exactly at the line'),
  ('violence-monopoly','black','a crowd of people queueing to drop swords and clubs into one enormous chest, a single guard beside the chest holds the only remaining sword'),
  ('bureaucracy','ochre yellow','an endless staircase of identical desks, at each desk an identical clerk stamping one sheet of paper and passing it up')],
 's02': [('state-of-nature','cool grey','scattered lone figures on an empty plain, each one holding a club and looking over the shoulder at the others, long shadows crossing'),
  ('social-contract','prussian blue','a ring of people all holding the edge of one huge sheet of paper like a trampoline, one small figure standing safely on it'),
  ('leviathan','vermilion','a colossal crowned figure rising behind a tiny town, its whole body composed of hundreds of tiny people, sword in one hand and staff in the other'),
  ('collective-action','ochre yellow','ten people under a heavy beam, but only one is actually pushing it up, the other nine just pretend with hands barely touching'),
  ('state-capacity','black','a very long arm reaching from a small castle on the left across hills all the way to put a letter into the hand of a person in a faraway village on the right'),
  ('republic','bone white','an empty throne in the middle of a square with a broom leaning against it, ordinary people walk around it, nobody sits')],
 's03': [('electoral-system','prussian blue','a big funnel machine: at the top many identical ballots go in, at the bottom three different pipes each drop out a different winner'),
  ('plurality','ochre yellow','a running race finish line, one runner wins by a nose and takes the entire giant cake, the others get nothing'),
  ('proportional','bone white','one round cake being cut into slices of different sizes, and groups of people whose sizes match exactly the slices they receive'),
  ('two-round','vermilion','two stage staircase: many people on the lower step, only two people on the upper step facing each other'),
  ('ranked-choice','black','a voter handing over a ladder with three rungs, on each rung sits a differently coloured small figure, the lowest figure stepping off and his supporters moving to another'),
  ('duverger','prussian blue','a wide road with many small groups walking, funnelling through a narrow gate that only lets two big groups through, small groups being squeezed out')],
 's04': [('party-system','vermilion','large umbrellas of different colours seen from slightly above, crowds of people sheltering under each umbrella'),
  ('coalition','ochre yellow','a three-legged race: three figures of different colours with their legs tied together, trying to walk in one direction, holding one briefcase together'),
  ('gerrymandering','bone white','a salamander-shaped winding fence drawn around houses, a politician figure with a giant pair of scissors cutting the map outline'),
  ('turnout','cool grey','a long row of empty chairs before a ballot box, only a few chairs are occupied'),
  ('referendum','prussian blue','a whole crowd standing in front of exactly two huge doors, one round doorway and one square doorway, they must choose'),
  ('electoral-college','black','a crowd hands ballots to a small group of messengers on a stepping stone who then carry them across a river to a big chair')],
 's05': [('constitutionalism','prussian blue','a giant lion wearing a collar, the leash is a long scroll of paper held by many small people'),
  ('separation-of-powers','ochre yellow','three figures pulling one knotted rope in three different directions, the knot stays perfectly still in the middle'),
  ('judicial-review','black','a judge figure with a huge magnifying glass holding a sheet of paper against a stone tablet, the sheet has a hole torn in it'),
  ('rule-of-law','bone white','a king and a peasant standing at the same level behind the same horizontal measuring bar, the bar rests across both their shoulders equally'),
  ('impeachment','vermilion','a large chair being tilted by a row of small figures pulling a lever, the big seated man starts to slide off'),
  ('no-confidence','ochre yellow','a man on a platform made of people lying on hands of supporters, and the supporters are all lowering their hands at once')],
 's06': [('press-freedom','vermilion','a small person holding a bright lantern up to a huge dark curtain, revealing the feet of big men hiding behind it'),
  ('civil-society','ochre yellow','a wide net woven by many people between a giant boot above and small houses below'),
  ('tyranny-majority','prussian blue','ninety identical raised hands all pointing at a single lone person standing in the corner'),
  ('veto-player','black','a long row of dominoes falling, but one small figure stands holding a single domino upright and stops the whole chain'),
  ('emergency','vermilion','a firefighter-like leader breaking a glass box to take out a crown and putting it on, the fire behind him is small'),
  ('liberalism','ochre yellow','a person standing inside a chalk circle just their own size, everyone else also has a circle of their own size, circles do not overlap')],
 's07': [('conservatism','prussian blue','an old large tree with deep roots, a gardener carefully pruning one branch while another person arrives with an axe and is stopped by a gentle raised hand'),
  ('socialism','vermilion','many hands together turning one enormous gear wheel, bread coming out and shared equally on a long table'),
  ('communism','ochre yellow','a wall between a mansion and a factory being taken down brick by brick by workers, the crowd on both sides mixing'),
  ('social-democracy','bone white','a fast steam engine labelled by nothing, with a broad safety net stretched beneath the bridge it runs over, people resting safely in the net'),
  ('nationalism','prussian blue','a crowd whose shadows on the ground merge into one single giant heroic figure shadow'),
  ('fascism','black','perfectly identical marching figures in rigid rows beneath one gigantic loudspeaker, a single figure who is a different colour is being pushed out of the frame')],
 's08': [('populism','vermilion','a man on a soapbox with a megaphone splitting the crowd with one hand: a mass of ordinary people on one side and a few men in top hats on a balcony on the other'),
  ('anarchism','black','a ring of people dancing hand in hand around a broken crown and a snapped sceptre, no one in the middle'),
  ('feminism','ochre yellow','women with rolled-up sleeves lifting the roof off a house so that light from the kitchen joins the light of the public square'),
  ('green','prussian blue','the round earth as a small boat, all people on one side drilling a hole for fuel while a child on the other side plants a sapling'),
  ('democratization','ochre yellow','a high wall with its bricks turning into birds, people stepping through the opening toward a ballot box'),
  ('backsliding','cool grey','a figure at the top of a staircase quietly removing the steps behind him one by one while people below applaud')],
 's09': [('revolution','vermilion','a pyramid turned upside down, balancing on its tip, the people who were at the bottom are now on the wide top'),
  ('coup','black','a tank barrel pushing gently through the door of an elegant office, an empty chair still spinning'),
  ('succession','prussian blue','an old king on a deathbed holding out a crown, behind the curtain four pairs of hands reach for it'),
  ('dictators-dilemma','ochre yellow','a ruler surrounded by a ring of bowing men who all wear smiling masks on sticks, he cannot see what is behind the masks'),
  ('selectorate','bone white','a ruler balancing on a table with only a few thick legs made of men holding money bags; next to it another table with very many thin legs made of ordinary people'),
  ('modernization','prussian blue','a factory growing out of a field, from its chimney comes smoke in the form of books and speech bubbles without text, workers looking up')],
 's10': [('resource-curse','black','a palace built on top of an oil well, gold coins flow directly up into the palace while people outside the fence stand on dry cracked earth'),
  ('propaganda','vermilion','a huge painter painting a sunny landscape over a window through which a storm is visible'),
  ('realism','cool grey','large billiard balls each with a small helmeted figure on top, about to collide on a table with no referee'),
  ('liberal-institutionalism','prussian blue','several hands from different directions all resting on one round table, a web of threads tied between the wrists'),
  ('constructivism','ochre yellow','two figures facing each other, one casts the shadow of a friend with open arms, the other casts the shadow of a wolf, both are identical figures'),
  ('balance-of-power','bone white','a seesaw: one giant on the left side, and on the right three small people jumping on together so that the board is perfectly level')],
 's11': [('security-dilemma','vermilion','two neighbours on both sides of a fence, each building their own wall higher and higher because the other does, ladders leaning, towers almost toppling'),
  ('thucydides-trap','prussian blue','a big old ship and a fast growing newer ship sailing side by side in a narrow strait, bows nearly touching'),
  ('deterrence','black','two people standing back to back in a pool of oil each holding a lit match'),
  ('collective-security','ochre yellow','a circle of people standing shoulder to shoulder with shields outward, one small person protected inside, one shield-bearer hesitating with shield half lowered'),
  ('sanctions','bone white','a hand turning off a large tap on a pipe leading into a walled city; inside, the ruler still has a full glass, the people hold empty buckets'),
  ('soft-power','vermilion','a giant magnet decorated with a film reel, a guitar and a book attracting tiny people who walk to it willingly')],
 's12': [('hegemony','prussian blue','one very tall lighthouse keeper figure holding a lamp over a sea with many small ships, his other hand writes the rules on a big blank board'),
  ('international-law','ochre yellow','a referee with a whistle but no legs, standing on a small stool between two giants who look at him, one listens, one does not'),
  ('geopolitics','black','a giant hand moving mountains, rivers and straits like chess pieces on a board'),
  ('integration','prussian blue','twelve separate islands being pulled together by ropes and bridges to form a ring'),
  ('confucius','ochre yellow','portrait bust of Confucius, ancient Chinese sage with long beard, scholar cap and hands clasped in salute'),
  ('hanfei','black','portrait bust of Han Fei, ancient Chinese legalist thinker of the Warring States period, thin face, topknot with a pin, a bamboo-slip scroll in one hand and a handle of an axe in the other')],
 's13': [('plato','prussian blue','portrait bust of Plato, broad bearded ancient Greek philosopher, behind him shadows on a cave wall'),
  ('aristotle','ochre yellow','portrait bust of Aristotle, short-bearded ancient Greek philosopher, sorting small geometric blocks into a neat grid'),
  ('machiavelli','vermilion','portrait bust of Niccolo Machiavelli, Renaissance man with short hair and thin smile, in his palms a small fox and a small lion'),
  ('hobbes','black','portrait bust of Thomas Hobbes, seventeenth century old Englishman with thin moustache, white collar, long hair at the sides'),
  ('locke','bone white','portrait bust of John Locke, long narrow face, shoulder-length hair, holding a small house key'),
  ('montesquieu','prussian blue','portrait bust of Montesquieu in sharp profile like an ancient Roman coin, short hair, toga')],
 's14': [('rousseau','ochre yellow','portrait bust of Jean-Jacques Rousseau, eighteenth century man with a fur hat, a broken chain around his neck'),
  ('marx','vermilion','portrait bust of Karl Marx, large round grey beard and thick hair, dark coat'),
  ('weber','cool grey','portrait bust of Max Weber, moustache and pointed full beard, early twentieth century suit, behind him iron cage bars'),
  ('arendt','prussian blue','portrait bust of Hannah Arendt, mid twentieth century woman with short wavy hair, holding a cigarette, thinking'),
  ('rawls','bone white','portrait bust of John Rawls, thin elderly professor with glasses, a translucent veil hanging in front of half of his face'),
  ('huangzongxi','ochre yellow','portrait bust of Huang Zongxi, late Ming dynasty Chinese scholar with long beard and square cloth cap, holding an open thread-bound book')],
 's15': [('tocqueville','prussian blue','portrait bust of Alexis de Tocqueville, young slender nineteenth century Frenchman with wavy dark hair and high collar cravat'),
  ('veil','cool grey','a crowd of people standing behind a huge hanging white cloth, only their feet are visible, all feet look the same'),
  ('ballot','vermilion','one enormous hand dropping a folded paper into a ballot box, tiny people inside the box looking up'),
  ('crisis','black','a leader at a desk in the eye of a storm, telephones, papers and lightning swirling around'),
  ('constitution-kit','ochre yellow','a carpenter workbench on which a small parliament building is being assembled from wooden blocks, tools around'),
  ('detective','prussian blue','a detective figure with a lantern following footprints that lead from a ballot box to a palace door')],
}
POSTERS = {
 'monarchy': ('ochre yellow', 'a single tiny crowned king stands on the very top of a tall stepped pyramid made of tiers; on each lower tier stand more and more people facing up; the lowest row of workers carries the whole pyramid on raised arms'),
 'constitutional-monarchy': ('prussian blue', 'on the left a golden crown resting on a cushion on a tall slim pedestal inside a glass bell jar, a queen figure stands politely beside it with empty hands; on the right a crowded semicircular parliament where one person at the centre desk holds the big pen'),
 'parliamentary': ('vermilion', 'a large semicircular parliament seen from above-front; the prime minister stands in the middle on a small platform that is held up by the raised hands of members on one side; the members on the other side reach for the same platform'),
 'presidential': ('bone white', 'two separate tall towers facing each other across a gap, a single president on top of the left tower, a crowd of legislators on top of the right tower; two different streams of voters climb each tower; a judge sits on a third lower tower between them'),
 'semi-presidential': ('prussian blue', 'one carriage pulled forward with two drivers holding one pair of reins together: a president and a prime minister, sometimes looking in different directions; behind them a semicircle of deputies'),
 'one-party': ('vermilion', 'a gigantic tree whose single trunk grows up through the middle of every floor of a big building; on every floor people work at desks around the trunk; roots reach into the villages below'),
 'junta': ('black', 'a row of generals with peaked caps sitting on one long bench on top of a tank, one empty civilian chair overturned below, soldiers in ranks at both sides, civilians behind a fence'),
 'personalist': ('ochre yellow', 'one small man standing on a stage in front of a lamp, his shadow on the wall behind him is gigantic and covers the whole city; a tight ring of guards; people in the shadow look down'),
 'theocracy': ('bone white', 'a high dome shaped like a night sky with a single beam of light falling through its opening onto one robed cleric standing on tall stairs; rows of people below; an elected official waits at a gate guarded by robed scholars holding a sieve'),
 'oligarchy': ('black', 'a dinner table on a high balcony where five men in top hats divide a cake shaped like a city; strings run from their fingers down to a small politician at a lectern; people outside below'),
 'competitive-authoritarian': ('prussian blue', 'a football pitch strongly tilted to one side, the red team plays downhill with a huge player, the other team struggles uphill, the referee stands with the red team, the audience watches'),
 'direct-democracy': ('ochre yellow', 'an open-air mountain meadow assembly: a huge ring of people standing in a circle all raising one hand, no throne, no roof, small wooden platform in the centre with seven people of equal height'),
 'unitary': ('vermilion', 'one large clock with a single central gear that drives all the smaller gears around it, small figures standing on each small gear, all turning by the centre gear'),
 'federal': ('prussian blue', 'a big house with one common roof carried by several different smaller houses, each small house with its own door, own colour and own keeper holding its own key'),
 'confederation': ('bone white', 'several separate boats loosely tied together with thin ropes, each with its own captain, in the middle a tiny raft with a small table where the captains meet; one captain is untying the rope'),
}
COVERS = {
 'ep1': ('vermilion', 'one single small person standing in an immense empty square, whose long shadow turns into the outline of a crowned giant made of thousands of tiny people'),
 'ep2': ('ochre yellow', 'a huge machine house cut open like a doll house showing six rooms, in each room figures do one thing: climb a ladder, vote, sit on a throne, blow a whistle, close a door, fall through a trapdoor'),
 'ep3': ('prussian blue', 'two big chairs back to back on one small stage, a president and a prime minister both reaching for the same briefcase, a semicircle audience around'),
 'ep4': ('bone white', 'a magician pulling three different coloured rabbits out of one single ballot box, a crowd astonished'),
 'ep5': ('black', 'a powerful ruler lying awake in a huge bed at night with open window, around the bed a ring of men holding candles whose shadows look like daggers'),
 'ep6': ('cool grey', 'a giant round globe carried by many small people walking in different directions at once, flags without emblems, cracks and bridges on its surface'),
 'ep7': ('deep night blue', 'a vast dark city square at night filled with rows of identical dim standing figures, in the middle three figures hold up glowing yellow lanterns and one more figure is just stepping forward, far behind them a tall palace balcony with one tiny man'),
 'ep8': ('pale sky blue', 'one person in a suit standing alone on a round platform, surrounded by a circular fence made of many people holding hands, one section of the fence has been politely unscrewed and carried away by two men in top hats with a toolbox'),
 'ep9': ('dark teal', 'nine round islands of very different sizes, each crowded with tiny people and one flagpole with a blank flag, the smallest island lies between two huge ones, no bridge and no judge above them, an empty throne floating in the sky'),
 'ep10': ('forest green', 'one single small man in uniform raising his open palm, and in front of him an endless wedge-shaped crowd of thousands of people that has stopped at a painted line'),
 'ep11': ('dusty rose', 'an old factory with sawtooth roof and three chimneys, in front of it a wild town meeting where eleven speakers stand on eleven boxes and all talk at once pointing in different directions'),
 'ep12': ('bone white', 'an enormous hand holding a pen draws a winding salamander shaped border line through a chequerboard of red and blue crowds of tiny people seen from above'),
 'ep13': ('fresh meadow green', 'four round valleys separated by sharp mountains with snowy tops, in each valley a village of a different colour, on the crossing point of the ridges a small empty table with an open book and a big pen'),
 'ep14': ('vermilion', 'two ancient Chinese scholars standing on two opposite tall pedestals arguing across a gap, the left one in white robe with an open welcoming hand, the right one in black robe holding bamboo slips, between them far below a huge crowd looking up'),
}
def gen(name, prompt, size='1536x1024', refs=None):
    out = os.path.join(RAW, name + '.png')
    if os.path.exists(out) and '--force' not in sys.argv: return name, 'skip'
    for k in range(3):
        r = subprocess.run(['magpie','tool','generate_image','--model',MODEL,'--size',size,'--quality','high','--prompt',prompt,'-o',out], capture_output=True, text=True, timeout=420)
        if os.path.exists(out): return name, 'ok'
    return name, 'FAIL ' + (r.stdout + r.stderr)[-300:]
def jobs(kind):
    J = []
    if kind in ('sheets','all'):
        for k, cells in S.items():
            body = ' '.join(f'Cell {i+1} (row {i//3+1}, column {i%3+1}), {bg} background: {d}.' for i,(_,bg,d) in enumerate(cells))
            J.append((k, STYLE + GRID + (P if any('portrait bust' in c[2] for c in cells) else '') + body))
    if kind in ('posters','all'):
        for k,(bg,d) in POSTERS.items(): J.append(('poster-'+k, STYLE + f'One single wide illustration filling the entire image to all edges with no border and no frame, {bg} background. Subject: {d}.'))
    if kind in ('covers','all'):
        for k,(bg,d) in COVERS.items(): J.append(('cover-'+k, STYLE + f'One single wide cinematic illustration filling the entire image to all edges with no border and no frame, {bg} background. Leave the left third calm and mostly empty. Subject, placed right of centre: {d}.'))
    return J
if __name__ == '__main__':
    kind = sys.argv[1] if len(sys.argv) > 1 else 'all'
    J = jobs(kind)
    if '--only' in sys.argv: only = sys.argv[sys.argv.index('--only')+1].split(','); J = [j for j in J if j[0] in only]
    with cf.ThreadPoolExecutor(5) as ex:
        for n, s in ex.map(lambda j: gen(*j), J): print(n, s, flush=True)
