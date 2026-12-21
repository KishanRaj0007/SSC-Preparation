"""Book-level pattern classification. Picture questions keep their hand-made tags; text questions go through ordered rules
(first match wins), limited to a family of chapters; no match -> the app's own tag. Read-only: writes _out/book_tags.json."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from bank import *
import html


def clean(t):
    t = html.unescape(re.sub(r'!\[[^\]]*\]\([^)]*\)', ' [img] ', t)); t = re.sub(r'<[^>]+>', ' ', t)
    t = t.replace('−', '-').replace('–', '-').replace('∶', ':').replace('’', "'")
    return re.sub(r'\s+', ' ', t).lower()


R = []


def fam(chs, *rules):
    for r in rules:
        slug, rx = r[0], r[1]; no = r[2] if len(r) > 2 else None
        R.append((set(chs.split()) if chs != '*' else None, slug, re.compile(rx), re.compile(no) if no else None))


AR = 'percentage profit-loss-discount simple-interest compound-interest ratio-proportion partnership mixture-alligation average problems-on-ages'
NU = 'number-system hcf-lcm simplification surds-indices algebra'
GE = 'geometry mensuration-2d mensuration-3d coordinate-geometry trigonometry heights-distances'
TM = 'time-work pipes-cisterns time-speed-distance boats-streams'
SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
# ---------- statistics, probability, DI
fam('*', ('prob-sub-independent', r'probabilit.*(?:hit|truth|solve|independent)'), ('prob-sub-set-algebra', r'odds (?:against|in favou?r)|p\(a ?(?:cup|∪)'),
    ('prob-sub-cards-dice-coins', r'probability.*(?:card|dice|die|coin|marble|ball)'), ('prob-sub-numbers', r'probability'),
    ('stat-sub-dispersion', r'standard deviation|variance|\brange of the (?:data|following)'),
    ('stat-sub-grouped', r'(?:median|mode|mean)\b.*(?:class interval|frequenc|\bmarks\b.*0 ?- ?10)|modal class', 'bar graph|pie|histogram|proportion'),
    ('stat-sub-ungrouped', r'\bmedian (?:of|is|=)|\bmode (?:of|is|=)|\bmodes?\b.*(?:data|observ)|median = ', 'triangle|side|∆|△'))
fam('data-interpretation statistics average', ('stat-sub-histogram', r'histogram|ogive|frequency polygon'))
fam('data-interpretation', ('di-sub-pie', r'pie[- ]?(?:chart|diagram|graph)|central angle|sector angle'), ('di-sub-line', r'line[- ]?(?:graph|chart|diagram)'),
    ('di-sub-bar', r'bar[- ]?(?:graph|chart|diagram)'), ('di-sub-frequency', r'less than \d+ \d+ less than|frequenc'), ('di-sub-table', r'\btable\b|tabular'),
    ('di-sub-figure-other', r'\[img\]|graph|chart|diagram'), ('di-sub-table', r'(?:\d+%? ){6,}|\*\*|(?: \w+ [\d,]{2,}){4,}'), ('di-sub-followup', r'.'))
# ---------- heights
fam(GE, ('hd-sub-shadow', r'shadow'),
    ('hd-sub-depression-ships', r'depression|(?:ships?|boats?|cars?) .*(?:light ?house|opposite sides).*angle|light ?house.*(?:ships|boats)'),
    ('hd-sub-ladder-kite', r'\bkite\b.*(?:string|angle of|height)|ladder|\bramp\b|\brope\b|rests? slant|broken|pole .*(?:window|turned)|wire .*angle.*(?:ground|pole)', 'two poles|tops of two'),
    ('hd-sub-two-towers', r'elevat.*(?:two (?:towers|poles|pillars|buildings)|tower.*building|building.*tower|pole.*tower|tower.*pole|midway between|flag ?(?:staff|pole)|poster|pedestal|statue)|(?:two (?:towers|poles|pillars|buildings)|tower.*building|building.*tower|pole.*tower|midway between|flag ?(?:staff|pole).*(?:tower|building)|poster|pedestal|statue).*(?:elevat|angle)|two poles'),
    ('hd-sub-two-angles-move', r'elevation.*(?:changes?|becomes?|moves?|moving|walk|nearer|closer|away from p|apart|another point|different point|respectively|complementary|new angle)'),
    ('hd-sub-single-angle', r'angles? of elevation|elevation of|observ.* angle .*(?:tower|building|tree|pole)|angle between the top'))
fam('trigonometry geometry mensuration-2d heights-distances',
    ('trig-radian', r'radians?|minutes? hand.*angle|angle .*(?:minutes? hand|hour hand)|full circle', 'sector|area|∆|△'),
    ('trig-sub-max-min', r'(?:maximum|minimum|greatest|least|max|min)\b.*(?:\bsin|\bcos|\btan|\bsec|\bcot|\d ?(?:sin|cos|tan|sec|cot))', 'triangle|segment|acute angle for'),
    ('trig-formula', r'(?:incorrect|not true|not correct|which of the following|which one|true or false|false statement).*', r'if .*=|value of (?!which)|∆|△|triangle|circle|chord|quadri|parallel|angles? of|polygon|line\b|point|congruen|sides'))
fam('trigonometry',
    ('trig-sub-eliminate', r'(?:independent of|eliminat|relation between)|(?:[xyabmnpq] ?= ?\w{0,2} ?(?:sin|cos|sec|tan|cosec|cot|\().*(?:and|,) ?[xyabmnpq] ?= ?)|[abpxy] ?(?:sin|cos|sec|tan|cosec|cot).*[+-].*= ?[mnp\d].*(?:and|,).*= ?[mnq\d].*(?:²|relation)'),
    ('trig-sub-right-triangle', r'right[- ]angled?|right triangle|hypotenuse|(?:triangle|∆|δ|△).*(?:90|right)', r'a ?\+ ?b ?\+ ?c'))
# ---------- mensuration
SOL = (r'cylind|\bcones?\b|conical|sphere|spherical|hemisph|cuboid|\bcubes?\b|prism|pyramid|tetrahedron|bucket|frustum|cubical|\btank|\bwell\b|\bbox|parallelepiped|solid|\bballs?\b|bowl|tent\b|\bhall\b|\broom\b|brick|\bwalls?\b(?! clock)')
fam('mensuration-2d mensuration-3d geometry percentage ratio-proportion hcf-lcm',
    ('m3-sub-melt-recast', r'melt|recast|cast into|drawn into|beaten|mou?lded|converted into a|reshaped|(?:spheres?|cones?|cubes?|balls?|bullets?) .*(?:can be made|formed|made (?:out )?of|made from)', 'area of the (?:square|circle)|bent|cut'),
    ('m3-sub-frustum-cut', r'frustum|frustrum|(?=.*(?:' + SOL + r')).*\b(?:cut|sliced|divided|dividing|joined|end to end|placed adjacent)\b|bucket .*(?:radii|circular ends)', 'triangle|garden|field'),
    ('m3-sub-water-level', r'(?=.*(?:' + SOL + r'|river|vessel|canal|pipe)).*(?:level|poured|flow|immers|submerg|dropped|lowered|empt(?:y|ied)|capacity|lit(?:re|er)s?|\bdug|rainfall|hold)', 'path|garden|paint'),
    ('m3-sub-hollow-shell', r'hollow|(?=.*(?:' + SOL + r'|pipe|roller)).*(?:thick|bored|(?:inner|internal).*(?:outer|external)|hole)', 'path|circle|ring|garden|field|hexagon'),
    ('m3-sub-prism-pyramid', r'prism|pyramid|tetrahedron'),
    ('m3-sub-percent-change', r'(?=.*(?:' + SOL + r')).*(?:per ?cent|%|(?:radii|heights?|radius|volumes?|edges?|surface areas?|sides|diameters?) .*ratio|ratio (?:of|between) (?:their|the) .*(?:volumes?|radii|heights?|surface|curved|radius)|doubled|tripled|halved)', 'cost|paint|water|rate of'),
    ('m3-sub-sphere-hemisphere', r'sphere|spherical|hemisph|\bballs?\b|bowl'),
    ('m3-sub-cone', r'\bcones?\b|conical'), ('m3-sub-cylinder', r'cylind|\bwell\b|road roller'),
    ('m3-sub-cube-cuboid', r'\bcubes?\b|cuboid|cubical|\bbox|\broom\b|\bhall\b|parallelepiped|rectangular (?:tank|solid|block)|brick|\bwalls?\b(?! clock)'))
fam('geometry mensuration-2d mensuration-3d', ('geo-sub-coordinate', r'slope|\( ?-?\d+ ?, ?-?\d+ ?\)|co-?ordinates?|segment joining|\by ?= ?-?\d*m?x\b|equation of (?:the |a )?(?:line|circle)|parallel to \d*x|line \d*x'))
fam('mensuration-2d geometry',
    ('m2-sub-sector-arc', r'\bsectors?\b|\barc\b.*(?:length|cm\b|m\b)|length of (?:the |an )?(?:minor |major )?arc|area .*segment of|minor segment.*area|area.*minor segment|pendulum|(?:hour|minute) hand|swings', '∠|inscribed angle|cyclic|angle subtended'),
    ('m2-sub-path-border', r'\bpath\b|border|fenc|\broads?\b|\bpav|carpet|tiles|flooring|cost of|margin|lawn'),
    ('m2-sub-circle-wheel', r'wheel|revolution|circumference|area of (?:the |a )?(?:\w+ )?circle|concentric.*area|area.*concentric|\bring\b|circular .*(?:area|perimeter|track|field|disc|plate|garden|park|logo)|semi-?circ|bent|radius of a circle whose|area of circle', 'inscribed|circumscrib|tangent|hexagon|∠|trapez|circumference of (?:the|a) circle (?:such|at)|on the circumference'),
    ('m2-sub-change-percent', r'(?:%|per ?cent).*(?:area|perimeter)|(?:area|perimeter).*(?:%|per ?cent)|(?:doubled|tripled|halved).*area|increased to its', 'visible|find the area'))
CEN = r'incent|circumcent|orthocent|centroid|in-?cent|inradius|circumradius|in-?radius|circum-?radius|altitudes?|\bmedians?\b|incircle|in-circle|circumcircle|circum-circle|in circle of|inscribed in (?:a|an|the) (?:equilateral |right[- ]angled )?triangle|triangle is circumscribed|circumscribing|triangle .{0,40}inscribed in a circle.*radius'
fam('geometry mensuration-2d',
    ('geo-sub-tangent-secant', r'touches (?:the|a) circle at|circumscribed? (?:about )?(?:a|the) circle|touch(?:es|ing)? all (?:the )?(?:four )?sides'),
    ('m2-sub-inscribed', r'(?:square|rectangle|circle|hexagon).{0,30}(?:is |are )?(?:inscribed|circumscribed|fitted)(?!.*(?:∠|angle))(?!.*triangle)'),
    ('geo-sub-congruence', r'congruen|≅|\bsss\b|\bsas\b|\brhs\b'),
    ('geo-common-tangents', r'common tangents?|two (?:\w+ )?circles.*(?:touch|intersect|tangent|centres?|centers?|radii)|circles .*touch|orthogonal|common chord|\bcircles?\b.*(?:pass(?:es|ing)?(?:\(es\))? through|travel through)|how many circles|three .*circles', 'concentric|∠acb = '),
    ('geo-sub-chord-distance', r'chord.*(?:distance|from (?:the )?cent|cm.*long|length|bisect|perpendicular|equal)|distance .*chord|chords.*(?:intersect|meet|cut|equal)|concentric|longest chord|(?:radius|chord).*statement|line segment .*circle.*chord', 'angle|∠|°|area'),
    ('geo-sub-tangent-secant', r'tangent|secant'),
    ('geo-sub-centres', CEN + r'|bisectors? of (?:the )?(?:∠|angles?)? ?∠? ?\w+ and', 'median.*data'),
    ('geo-sub-angle-bisector', r'bisect', 'perpendicular bisector|chord|diagonal'),
    ('geo-sub-polygons', r'(?:regular )?(?:polygon|pentagon|octagon|decagon)|exterior angle.*(?:sides|regular)|hexagon.*angle|number of (?:sides|diagonals)', 'area|∆|△'),
    ('m2-sub-polygon-other', r'hexagon|octagon|pentagon'),
    ('geo-sub-circle-angles', r'\bcircles?\b.*(?:∠|angle|°|cyclic|arc)|(?:∠|angle|°).*\bcircles?\b|cyclic|concyclic|diameter.*∠|chord.*(?:∠|angle)|semicircle', 'area|perimeter|largest'),
    ('geo-sub-similarity-bpt', r'similar|∼|~|\bsim\b|\|\||∥|parallel to|ιι|ratio of (?:the )?areas?.*(?:triangle|∆|δ|△)|mid-?points? of|de is parallel', 'circle|quadrilateral|rhombus|parallelogram|equation|transversal|l \\|\\| m'),
    ('m2-sub-inscribed', r'(?:inscribed|circumscrib|largest|fitted).*(?:square|rectangle|triangle|circle|hexagon)'),
    ('geo-sub-circle-angles', r'circle|\bchord|\barc\b|diameter'),
    ('m2-sub-triangle-area', r'(?:area|perimeter|base).*(?:triang|∆|δ|△)|(?:triang|∆|δ|△).*(?:\barea|height|perimeter)|heron', 'angle'),
    ('m2-sub-quadrilateral', r'rectang|\bsquare\b|rhombus|trapez|parallelogram|quadrilateral|\bplot\b|\bkite\b'),
    ('geo-sub-pythagoras-sides', r'sides? .*(?:triang|∆|△)|(?:triang|∆|△).*(?:sides|longest)|right[- ]angled|right triangle|hypotenuse|pythag|obtuse|due (?:east|west|north|south)|(?:ab|bc|ac)² ', r'∠ ?\w+ ?=|angles? (?:of|is|are|in)|\d ?°'),
    ('geo-sub-lines-angles', r'complementary|supplementary|vertically opposite|parallel lines|transversal|straight lines|l \|\| m|linear pair'),
    ('m2-sub-triangle-area', r'(?:∆|△|triang).*\barea\b|\barea\b.*(?:∆|△|triang)'),
    ('geo-sub-similarity-bpt', r'points? .*(?:on|of) (?:the )?(?:sides? )?ab and ac|mid ?-? ?points? of ab|(?:ap|ad) = .*(?:pb|db|bp|bd) = .*(?:aq|ae) ='),
    ('geo-sub-triangle-angles', r'angle|∠|triang|°'))
# ---------- time and work, speed
fam(TM,
    ('boat-sub-time-ratio', r'(?:boat|stream|upstream|downstream|row|swim|current).*(?:times? .*(?:as (?:much|long)|the time)|thrice|twice|ratio)', 'ratio of the speed of'),
    ('boat-sub-round-trip', r'(?:boat|stream|\brow|swim|current).*(?:comes? back|coming back|return|round trip|total time)'),
    ('boat-sub-speeds', r'\bboat|upstream|downstream|still water|\brow(?:s|ing)?\b|swim'),
    ('pipe-sub-leak', r'(?:pipe|tap|tank|cistern|inlet).*(?:leak|can empty|empty (?:it|the filled|the full|the completely|completely|a filled|the tank|a full|that)|empties|drain|outlet|emptied|emptying)', r'fill (?:the same |an |the )empty(?!.*(?:outlet|leak|can empty|empties|to empty))'),
    ('pipe-sub-sequence', r'(?:pipe|\btaps?\b|tank|cistern|inlet).*(?:after|closed|turned off|shut|alternat|initially|then\b)'),
    ('pipe-sub-together', r'\bpipes?\b|\btaps?\b|cistern|\btank\b|bucket'),
    ('tsd-sub-stoppage', r'stoppage|\bhalts?\b|stops? (?:for|on)|without stop|excluding stop|rests? (?:for|of)|takes? rest', r'\bwork\b|task'),
    ('tsd-sub-race', r'\brace\b|circular (?:track|path|field|race|park)|\blaps?\b|rounds? per|\bbeats?\b|head start'),
    ('tsd-sub-train-train', r'(?:two trains|trains? .*(?:another|other|second) train|trains .*(?:cross|pass|opposite))', 'meet|km apart|start(?:s|ed)? (?:from|at)|leaves?|distance between'),
    ('tsd-sub-train-object', r'train.*(?:cross|pass(?:es|ing)? |platform|bridge|tunnel|\bpole\b|length|m long|post)', 'usual|meet|late|distance between (?:the )?two'),
    ('tsd-sub-average-speed', r'average speed|average rate', 'meet|race|hours? (?:less|more|before)|minutes? (?:less|more|late)'),
    ('tsd-sub-late-early', r'(?!.*distance of \d+ km in an hour)(?:.*)(?:\blate\b|\bearly\b|usual|earlier|on time|schedul|later than|before (?:the )?time|(?:minutes?|hours?) (?:more|less)|ahead of time)', 'thief|police|another car'),
    ('tsd-sub-meet-chase', r'\bchas|thief|police|constable|\bmeet|overtak|catch|apart|opposite direction|same direction|towards each|right angles|\bdog\b|\bhare\b'),
    ('tsd-sub-ratio-parts', r'(?:speed|distance|journey|km).*(?:(?:one|two)-?\s?(?:third|fourth|fifth|half)|\bratio\b|half (?:of )?(?:the|his|its|of)|remaining (?:distance|journey|part)|rest of|part of (?:the|his) journey|partly|doubles|after crossing|first .* km)'),
    ('tsd-sub-basic', r'km/?h|kmph|\bspeed|\bkm\b|m/s'),
    ('tw-sub-wages', r'\bwages?\b|earn|\bpaid\b|payment|₹|\brs\b|rupee|\bcost'),
    ('tw-sub-alternate', r'alternat|every (?:third|second|3rd) day|in turns?|by turns?|one day each'),
    ('tw-sub-mdh', r'\bmen\b|\bwomen\b|\bworkers?\b|labou?r|\d+ persons|\bboys\b|children|\bmachines\b|students|mechanics|employees|people|cows|soldiers|provision|\bfood\b', 'workers?,? \\w and'),
    ('tw-sub-leave-join', r'\bleft\b|\bleav|\bjoin|remaining|rest of|after \d+ days|fell ill|falls sick|worked for|work of|before the (?:completion|work)|for \d+ days|replaced|day off|destroy|break'),
    ('tw-sub-efficiency-ratio', r'efficien|times as (?:fast|much|good|quick)|times (?:faster|better|more|the)|(?:twice|thrice|double|half) (?:as|the|of|that)|% (?:more|less|faster)|(?:days|hours) (?:less|more|fewer) than|faster than|\bratio\b|takes? (?:twice|thrice|\w+ times)|\d/\d|percent'),
    ('tw-sub-together', r'\bwork|task|\bjob|project|\btype|paint|print|copy|build|room|page'))
# ---------- interest, partnership, ages, mixture, average
fam(AR,
    ('ci-sub-installment', r'compound.*(?:instal|repay|paid back|pays? .*end of)|(?:instal|repay|paying).*compound'),
    ('si-sub-installment', r'instal(?:l)?ment'),
    ('ci-sub-ci-si-diff', r'(?=.*(?:compound|\bci\b)).*(?:difference|(?:more|less|greater) than)', 'half[- ]year|semi|quarterly'),
    ('ci-sub-half-quarterly', r'(?:half|semi)[- ]?(?:year|annual)|quarterly|every (?:6|six|3|three|8|eight|4|four|10|five|5) months|compounded .{0,12}months'),
    ('ci-sub-multiple', r'compound.*(?:\btimes|itself|double|tripl|twice)|(?:times|itself|double|tripl|twice).*compound', 'simple|same time and'),
    ('ci-sub-two-amounts', r'compound.*(?:amounts?|becomes?|grows?|sum).{0,60}(?:years?|yrs).{0,40}(?:and|to).{0,60}years|(?:amounts?|becomes?|grows?) .*years?.{0,40}(?:and|to) .*years?.*compound', 'per ?annum (?:for|in)|at \\d+ ?%|respectively'),
    ('ci-sub-different-rates', r'compound.*(?:first year|1st year|second year|successive)|(?:first year|1st year|successive years).*compound'),
    ('ci-sub-ci-basic', r'compound(?:ed)?\b.*(?:interest|annual|year)|compounded'),
    ('si-sub-multiple', r'(?=.*interest).*(?:doubl|tripl|times (?:itself|of itself|the|its|in|at|as|of)|thrice|\btwice\b|itself|\d\)?/\(?\d\)? of (?:the|its|itself))', 'two parts|scheme|two (?:friends|banks)'),
    ('si-sub-amount-two-times', r'(?:amounts?|becomes?|sum) .*(?:in|after|for) .{0,10}years?.{0,20}and .*(?:in|after|for) .{0,10}years', r'at \d+ ?%|\d+% per|two parts|difference|lent|invest'),
    ('si-sub-split-parts', r'(?=.*(?:interest|p\.a|per annum)).*(?:\bparts?\b|two (?:schemes|banks|different|friends|persons|private)|the (?:rest|remaining|remainder)|scheme x|partly|same sum .*and|lent .* to .* and )', 'down payment|compound'),
    ('si-sub-rate-time-change', r'(?=.*interest).*(?:(?:more|less|higher|lower|greater) than|difference|had (?:it )?been|if the rate|increas|instead|processing fee|extension|\blends?\b)', 'tax'),
    ('si-sub-basic', r'simple interest|rate of interest|\binterest\b', 'tax|interested|compound'),
    ('pship-sub-time-capital', r'(?:partner|invest|business|capital).*(?:months?\b|period|withdr|joined|joins|ratio of (?:the )?time)', 'interest|per month'),
    ('pship-sub-basic', r'\bpartner|(?:invest|business|capital|venture).*(?:\bshares?\b|profit)', 'interest|cost price|\\bsells?\\b|\\bsold\\b|stock|articles|shopkeeper|software|\\bflat\\b'),
    ('age-sub-sum-average', r'(?:average|sum|total|differ).*\b(?:ages?|years old)\b.*(?:father|mother|\bsons?\b|daughter|family|children|\bborn\b|friends|brother|sister|persons|present)', 'average age of (?:a|the|\\d+) (?:group|class|student|boys|person|player|worker|employ)|join|left|replaced|teacher|students|ratio of|misread'),
    ('age-sub-ratio-time', r'\bages?\b.*ratio|ratio.*\bages?\b', 'average|marks|divided'),
    ('age-sub-times', r'(?:\btimes|twice|thrice|double|as old).*(?:\bages?\b|\bold)|(?:\bages?\b|\bold).*(?:\btimes|twice|thrice|double)', 'average'),
    ('mix-sub-replacement', r'(?:replac|drawn (?:off|out)|taken out|removed|removal|withdrawn|poured out).*(?:water|milk|acid|wine|mixture|solution|liquid|\blit|chemical)|(?:litres?|liters?).*(?:replac|removed|removal|taken out|withdrawn)', 'average'),
    ('mix-sub-two-vessels', r'(?:two|three|both|different|another|second|first) (?:\w+ )?(?:vessel|container|glass|alloy|\bcan\b|bottle|\bjar|mixture|drum)|\bvessels\b|containers|alloys?.*ratio.*alloy|bottles .*capacity|alloy.*(?:mixed|mixing)', '₹|\\brs|price|average|coin'),
    ('mix-sub-mean-alligation', r'(?:concentrat|% pure|%.{0,14}(?:acid|alcohol|salt|sugar|solution|silver|copper)).*(?:mixed with|blend|mix(?:ed|ing)? .*(?:solutions|and \\d+ ?%))', 'price|₹|litres? of (?:pure )?water|add'),
    ('mix-sub-add-to-ratio', r'(?:mixture|solution|alloy|alcohol|milk|syrup|\bacid|juice).*(?:\badd|evaporat|to change)', 'average|cost price|income|\\bsold\\b|₹|\\brs'),
    ('mix-sub-price-alligation', r'(?:\bmix|blend|amalgam|variet).*(?:₹|\brs|cost|worth|price|per kg|/kg|per lit)|(?:₹|\brs|cost|price).*(?:\bmix|blend|amalgam)', 'average price of|average cost'),
    ('mix-sub-add-to-ratio', r'(?:mixture|solution|alloy|alcohol|milk|syrup).*(?:ratio|water)', 'average|cost price|income|\\bsold\\b|price|profit'),
    ('avg-sub-wrong-value', r'(?:wrongly|misread|mistak).*averag|averag.*(?:misread|wrong|incorrect|\berror|mistak|copied|misprint|erroneous|corrected)|(?:mean).*(?:misread|wrong|incorrect)'),
    ('avg-sub-batting-runs', r'(?=.*averag)(?=.*(?:\bruns\b|innings|batsm|cricket|bowl|wicket|\bovers\b|\bmatches\b))', 'replac'),
    ('avg-sub-replacement', r'averag.*(?:replac|\bjoin|\bleav|\bleft\b|remov|exclud|includ|\bnew\b|admitted|retire|taken out|deleted|dropped|more (?:students|persons|boys|apples)|also contributed|teacher)'),
    ('avg-sub-middle-overlap', r'(?=.*averag).*(?:first|last) (?:\d+|\w+) .*(?:last|next|middle|remaining|\dth|\dst|\drd|sixth|fifth|fourth|seventh|third|eighth)|(?:monday|sunday|january|march|wednesday).*averag|averag.*(?:monday|temperature)'),
    ('avg-sub-consecutive', r'averag.*(?:consecutive|first \d+|first \w+ (?:natural|odd|even|prime|multipl|whole|positive)|natural numbers|\bprime|\bodd\b|\beven\b|multiples?|squares|cubes|between|from \d+ to|integers|\btable\b|divisible)'),
    ('avg-sub-groups', r'averag.*(?:boys|girls|\bmen\b|women|officers|sections?|\bclass|group|combined|whole|the (?:rest|remaining|others)|and that of|males|classes|workers|two (?:of|numbers)|\bboth\b|batch|junior)'),
    ('avg-sub-basic', r'averag|\bmean of\b', 'proportion|speed'))
# ---------- profit and loss, percentage
fam('profit-loss-discount percentage simple-interest average ratio-proportion compound-interest',
    ('pl-sub-dishonest', r'dishonest|cheat|faulty|\bfalse\b|weigh(?:s|t|ing)? .*(?:instead|less|balance)|profess|less weight|(?:\bgm|\bgrams?|\bg)\b (?:for|instead|of .* instead)|instead of (?:1 kg|a kg|1000|one kg)|professes|gives? only \d+', 'water'),
    ('pct-sub-price-consumption', r'(?:price|cost|reduction|\brate).*(?:consum|expenditure|more (?:for|kg)|kg more|(?:buy|purchase|get) .*more|enables?|budget)', 'salary|income'),
    ('pl-sub-free-offers', r'\bfree\b|buy \w+ get|coupon|cashback', 'interest|duty|scheme.*successive|free samples'),
    ('pl-sub-successive-discount', r'(?=.*discount).*(?:successive|consecutive|(?:two|three|series of|single|equivalent|additional|further|another|extra|second) .{0,25}discounts?|discounts?.{0,30}(?:\band\b|\bthen\b|follow|&).{0,25}(?:discount|\d+ ?%)|discount series|again|additional)', 'cost price|profit|\\bloss\\b'),
    ('pl-sub-mp-discount-profit', r'(?=.*(?:discount|rebate|less than the (?:marked|list|labelled|fixed)|reduces|reduction|off\b))(?=.*(?:profit|gain|loss|cost price|\bcp\b|above|mark(?:s|ed)? up|\bcost|purchase))|marks? (?:up )?.*(?:above|price).*(?:profit|gain|loss)|(?:profit|gain|loss|above).*marked price'),
    ('pl-sub-discount-only', r'discount|marked price|list price|rebate|market price', 'population'),
    ('pl-sub-sp-change', r'(?:profit|gain|loss|sell|sold).*(?:if (?:it|he|she|the|they|\w+) (?:\w+ )?(?:had|were|been|was)|\bhad (?:it|he|she|been|they)\b|\d+ (?:more|less)\b|if .*instead|increased by|reduc|less\b.*(?:gain|profit|loss))|if .*(?:is |was |were )?(?:sold|sells?|selling) .*(?:loss|profit|gain).*(?:\bif\b|\bwhat|\bfind)(?=.*(?:₹|rs))(?=.*(?:profit|gain).*(?:loss|profit|gain).*(?:loss|gain|profit))', 'salary|diamond|each|wholesaler|manufacturer|(?:two|first|other|another) (?:articles?|watch|item)|of \\d+ articles'),
    ('pl-sub-cp-sp-count', r'(?:cost|selling|\bcp|\bsp)(?: price)?s? of \w+ .*(?:equal|same|=).*(?:cost|selling|\bcp|\bsp)|(?:gain|loss|profit).{0,25}(?:equal to|of) the (?:cost|selling) price of|(?:how many|\d+) .{0,20}for (?:a|one) rupee|gain(?:s|ing|ed)? the (?:cost|selling) price|how many .*should (?:he|she|the)|\d+ \w+ (?:for|at) (?:a|₹|rs\.?) ?\d* .*\d+ (?:\w+ )?for'),
    ('pl-chain', r'(?=.*(?:profit|gain|loss)).*(?:wholesaler|retailer|manufacturer|three hands|passes|traders|sold (?:it|the same|\w+|a \w+) to .*(?:sold|sells?)|again sold)', 'marked'),
    ('pl-sub-two-articles', r'(?=.*(?:profit|gain|loss)).*(?:\btwo\b|\beach\b|\bboth\b|\bother\b|second|another).*(?:other|another|\bsecond|whole|overall|total|\bnet\b|same)', r'kg|consecutive|dozen|\d+ (?:chairs|mangoes|eggs|pens)'),
    ('pl-sub-basic', r'(?:cost|sell|sold|bought|purchase|profit|\bloss\b|\bgain|price).*(?:profit|\bgain|\bloss\b|\bsell|\bsold|cost price)', 'commission|diamond|population|\\bvotes|income|\\btax'),
    ('ratio-sub-coins', r'\bcoins\b|denominations'), ('ratio-sub-add-subtract', r'salar.*ratio.*new ratio'), ('pct-sub-successive', r'(?:salary|number|price|it) .*(?:increas|decreas|reduc).*(?:subsequently|then|again)'),
    ('pct-sub-elections', r'\bvot(?:e|er|ers|es|ing|ed)\b|election|\bpoll'),
    ('pct-sub-exams', r'\bmarks\b|\bexam|\bpass(?:ed|es|ing)?\b|\bfail', 'average'),
    ('pct-sub-population', r'populat|inhabitants|depreciat|\bvillage\b|\btown\b|strength of a school|value of (?:a|the) (?:machine|car|bike)', 'consum|cost of living'),
    ('pct-sub-income-salary', r'salar|\bincome|\bsaves?\b|savings|\bwages?|spends?|\bspent|earning|\bearn|pocket|money|commission|\btax'),
    ('pct-group', r'(?:%|per ?cent).*(?:boys|girls|\bmales?\b|females?|illiterate|literate|\bballs\b|\beggs|students|employees|persons|people)'),
    ('pct-sub-other', r'(?:% of|per ?cent of|more than|less than|increased by|exceeds).*(?:a|the|that|same|this|certain|two) (?:\w+ )?number|number .*(?:%|per ?cent)|% of \(?\w ?[-+=]|two-thirds of that'),
    ('pct-sub-successive', r'(?:increas|decreas|reduc|raised|\brise|\brose|\bfall|successive).*(?:\bthen\b|again|further|\bnext\b|followed|finally|\bsecond\b|successive|and (?:then )?(?:decreas|increas|reduc)|\bnet\b)|\bnet (?:change|increase|effect)|successive'),
    ('pct-sub-area-dimensions', r'(?:\blength|breadth|\bside|radius|height|dimension|\barea\b|volume|tickets?|\bsales?\b|receipt|revenue).*(?:%|per ?cent)|%.*(?:\barea\b|volume|\blength)', 'ratio'),
    ('pct-sub-more-less', r'(?:more|less|greater|smaller|higher|lower|exceeds|short) than|% (?:more|less)|as (?:a )?percent(?:age)? of|what per ?cent|% of \w+ (?:=|is|are|equals?) |by what percent|exceeds'))
fam('ratio-proportion',
    ('ratio-expression', r'\(?\d*[a-z]²? ?[-+] ?\d*[a-z]²? ?(?:[-+] ?\d*[a-z]²?)?\)? ?(?:\)?/\(|:) ?\(?\d*[a-z]|expression'),
    ('ratio-sub-compound-ratio', r'\d+% of .*= ?\d+% of'))
fam('ratio-proportion percentage average profit-loss-discount',
    ('ratio-sub-coins', r'\bcoins?|\bnotes? of|denominat|paise'),
    ('ratio-sub-proportion', r'proportion(?:al|als|)\b(?! to the)|:: |:: ', 'inverse|direct|vary|varies|divided|sum of rs|income|expend|proportionate'),
    ('ratio-sub-variation', r'\bvar(?:y|ies|ied)\b|inversely|directly prop|diamond'),
    ('ratio-sub-income-expenditure', r'\bincomes?|salar|expend|\bsavings?'),
    ('ratio-sub-add-subtract', r'(?:\badded|\badd\b|subtract|(?:increased|decreased) by|\bmore\b|\bless\b|\bleft|\bjoin|deduct).*ratio|ratio.*(?:\badded|adding|\badd\b|subtract|increased|decreased|\bjoin|becomes?|new ratio|\bleft|deduct|changes?\b)'),
    ('ratio-sub-compound-ratio', r'\b[a-z] ?: ?[a-z] ?=.*(?:and|,) ?[b-z] ?: ?[c-z]|compound(?:ed)? ratio|= ?\d+% of .*= ?\d+% of|\ba ?: ?b ?: ?c\b'),
    ('ratio-sub-divide-amount', r'(?:\bdivid|distribut|\bshar|split|total|sum of|differen|amount).*(?:ratio|among|between)|ratio.*(?:\bsum\b|differen|total|\bshare|number of|amount)', r'\w² ?[-+]'))
# ---------- number system
SETS = r'natural number|whole number|\bintegers?\b|rational|irrational|real number|terminating|imaginary|composite'
fam(NU,
    ('hcf-bells-lights', r'\bbells?\b|\btoll|traffic light|(?:ring|blink|flash).*(?:together|interval)'),
    ('hcf-tiles-groups', r'(?:\btiles?\b|square plots?|courtyard|planks?|maximum number of|equal (?:parts|groups|length)).*(?:least number|greatest|same size|exact|equal|possible|largest)'),
    ('hcf-remainder', r'(?:greatest|largest|least|smallest|highest|minimum).*(?:remainders?|divides? \d|leaves?|leaving).*(?:each|respectively|same|\d+ and \d+)', 'x²'),
    ('ns-remainder-chain', r'remainder.*(?:quotient|divisor|same number|another|number is divided by|what will|dividend)|quotient|\b(?:number|n)\b (?:is|when|on)? ?(?:being )?(?:successively )?divided by.*remainder|mistakenly.*divi', r'digit number \d|\^|[' + SUP + r']{2}|polynomial|x³|x²|proportional'),
    ('hcf-ratio-numbers', r'(?:hcf|lcm|h\.c\.f|l\.c\.m).*(?:\bratio|proportion)|(?:\bratio|proportion).*(?:hcf|lcm|h\.c\.f|l\.c\.m)', 'between the hcf|ratio of the (?:hcf|lcm)'),
    ('hcf-product-rule', r'(?=.*(?:lcm|l\.c\.m))(?=.*(?:hcf|h\.c\.f)).*(?:\bproduct|other number|\bone (?:of the )?number|sum of|reciprocal)|(?:\bproduct).*(?:\bhcf|\blcm)', r'x²|2³'),
    ('hcf-fractions', r'(?:hcf|lcm|l\.c\.m|h\.c\.f) of.*(?:\d\)/\(\d|\d/\d|\d\.\d|over|fraction)'),
    ('hcf-direct', r'\bhcf\b|\blcm\b|h\.c\.f|l\.c\.m|common factor|common multiple|common divisor'),
    ('ns-unit-digit', r'units?(?:\'s|\'|s)? (?:digit|place)|last (?:two )?digits?', 'divisible|sum of|interchang|reversed'),
    ('ns-factors', r'(?:number|\bsum|how many|\btotal).{0,30}(?:factors|divisors)|exactly \w+ divisors|co-?prime|\bprime factors?|\bdivisors\b|prime numbers? (?:between|less|are)'),
    ('ns-trailing-zeros', r'zero(?:e)?s? (?:at the end|in the end)|trailing|number of zero|\d+!|factorial'),
    ('ns-largest-smallest-n-digit', r'(?:greatest|largest|least|smallest|highest) (?:\w+[- ]){0,2}?digits? (?:number|which|that)|(?:largest|greatest|smallest|least) number of \w+ digits', r'\badded|subtract|replace|place of|\d[a-z*]\d'),
    ('ns-count-multiples', r'how many (?:\S+ ){0,4}(?:numbers|integers|multiples).*(?:divi|multiple|between|from)|(?:sum|average) of (?:all )?(?:the )?(?:numbers|integers|natural).*(?:divisible|between|multiples)|number of .*between.*divisible'),
    ('ns-div-missing-digit', r'(?=.*divisib|.*multiple of).*(?:\d[a-z*]+ ?\d|\d+ ?[a-z*]{1,2}\b|place of|replace|value of [a-z*\'"]|pairs? of)', r'which of the following (?:numbers?|is)|polynomial|[' + SUP + r']{2}|2²ⁿ|how many'),
    ('ns-remainder-power', r'remainder.*\d\(?[' + SUP + r']{1,3}|\d[' + SUP + r']{1,3}.*(?:remainder)|\d[' + SUP + r']{2} ?[-+] ?\d+\)? (?:div|÷)', r'\bx\b|\bm¹²|x³|polynomial|x¹'),
    ('ns-div-common-power', r'\d[' + SUP + r'ⁿᵐ]{1,2} ?[-+] ?\d+.*divi|divi.*\d+[' + SUP + r']{2}|8m - 1|2²ⁿ|n is (?:a |an )?(?:natural|positive|even|odd)', r'\bx\b'),
    ('ns-divisibility-test', r'divisible|exactly divide|completely divi|\bdivides\b|added to \d+.*(?:exact|divi)', r'x[²³]|polynomial|\bfactor|\(x|average|p\(x'),
    ('ns-number-sets', r'(?:which|every|identify|true|statement|contain|both|example|\bset\b).*(?:' + SETS + r')|(?:' + SETS + r').*(?:which|statement|\bset\b|\btrue\b)', r'average|sum of|product|integral|\bif\b'))
fam('number-system simplification algebra surds-indices percentage',
    ('alg-sub-numeric-identity', r'\d³ ?[-+] ?\d+(?:\.\d+)?³|(\d[\d.]*) ?(?:×|times|x) ?\1 ?(?:×|times|x) ?\1|\d{2,}² ?- ?\d{2,}²|\d(?:\.\d+)?² ?[-+] ?\d+(?:\.\d+)?² ?[-+]', r'√|sqrt|\b[abxyzpq]\b ?[-+=]|°|remainder|sum of the cubes|divisible|\bif\b|which of'),
    ('surd-like-terms', r'√\d+ = \d+\.\d+'), ('ns-squares-roots', r'perfect (?:square|cube)|square root of|cube root|√\(?\d+\)? ?[-+] ?√\(?\d{3,}|√\(?\d{4}|√\(?(?:64|81|121|144|169|196|225)\b'),
    ('simp-continued-fraction', r'continued|\(1\)/\(\d ?\+ ?(?:frac|\()|1 ?\+ ?frac1'),
    ('surd-compare-order', r'ascending|descending|(?:which|greatest|largest|smallest|least).*(?:fractions?\b|√|sqrt|∛)|arrange|correct (?:relation|order)|incorrect relation|which is (?:the )?(?:largest|smallest|greatest)|then which of the following is true.*√|√.*which of the following is true'),
    ('ns-recurring', r'recurring|overline|0\.\d+\.\.\.|0\.\d\d+\.{3}|bar over|repeating'),
    ('ns-digits', r'digits? of a (?:two|three|2|3)|(?:two|three|2|3)-?\s?digit number.*(?:sum of|interchang|revers|digits)|digits .*(?:interchang|revers)|sum of (?:its|the) digits'),
    ('ns-binary', r'binary'),
    ('ns-sum-diff', r'(?:sum|difference|product) of (?:the )?(?:squares of )?(?:two|three|their|these)|two (?:positive |natural )?(?:numbers|integers)|two given (?:natural )?numbers'),
    ('ns-consecutive-sums', r'consecutive|sum of (?:the )?(?:first|series|squares of|all)|\+ ?\.{2,}|\.{2,} ?\+|two-?digit number|digits? of a|sum of (?:its|the) digits|arithmetic progression|digits (?:are|is) (?:interchang|revers)', r'\bif \w ?[-+]|average'))
fam('simplification number-system', ('pct-sub-income-salary', r'salary|\bincome'))
fam('simplification number-system surds-indices percentage algebra',
    ('simp-symbol-swap', r"(?:'|‘|\").{1,4}(?:'|\") ?(?:means|stands|denotes)|interchang.*(?:sign|symbol)|\bmeans\b.*\bmeans\b"),
    ('surd-nested', r'√\([^)]*√|√\d+ ?\+ ?√\(|√\(\d+ ?[-+] ?\d*√|∞|infinity', r'\bif\b|\bx ='))
fam('simplification number-system surds-indices',
    ('surd-indices-laws', r'\d[⁻ᵃˣʸⁿᵐ]|[xyabmc][' + SUP + r'⁻]+ ?\)? ?(?:×|÷|times|/)|\^\{?[a-z(-]|\bindex\b|exponent|\d²ⁿ|a⁵|⁻[¹²³]|²a|\d\(?[a-z] ?\+ ?\d'),
    ('surd-rationalise', r'rationali|conjugate|√\(?\d ?\+ ?x|/\(√|/\(\d ?[-+] ?√|frac1√|√\)?/|√\d+\)/'),
    ('simp-direct', r'√25 \+ 12'), ('surd-like-terms', r'√|sqrt|∛|surd'),
    ('pct-group', r'(?:boys|girls|students).*%'), ('simp-percent-of', r'\d\)? ?%|percent'),
    ('simp-fraction-word', r'(?:how (?:many|much)|\bwhat\b|which|find).*(?:fraction\b|\bpart\b|litre|liter|\bkg\b|\bcost|pages|cake|servings|\bhours?\b|people|\btools|wage|\bpeople)|\ba number\b|two numbers|\bthe number\b|recipe|convert|proper fraction'),
    ('simp-bodmas-of', r'[\d)\]}] ?of ?[\d(\[{\\~]|\bof \('),
    ('simp-decimal-arith', r'\d\.\d'),
    ('simp-direct', r'.'))
# ---------- algebra
A1 = r'(?:\(1\)/\(\d*[a-z]|1 ?/ ?\d*[a-z]\b|1 ?over ?\d*[a-z]|frac1\w|[a-z]⁻¹|\(\d+\)/\(\d*[a-z]\)?|1over\d*[a-z])'
fam('algebra',
    ('alg-sub-abc-zero', r'if \d*[xab] ?[-+] ?\d*[ybc] ?[-+] ?\d+ ?= ?0.*³|y ?= ?2x ?\+ ?1.*³|x ?= ?2 ?- ?p|p ?= ?-?\d+\.\d+, ?q ?=.*3pqr'),
    ('alg-sub-surd-equation', r'√\(?[a-z\d] ?[-+] ?[a-z\d]\)?.*= ?\d.*(?:value of x|find x)|√a ?\+ ?√b'),
    ('alg-sub-graph-lines', r'no solution|infinite(?:ly)?|unique solution|inconsistent|coincid|parallel|graph|intersect|cuts? the|coordinate axes|\bconsistent|dependent'),
    ('alg-sub-linear-system', r'\d?[xyzabpq] ?[-+] ?\d*[xyzbqc].{0,16}=.{1,14}(?:and|,|;| ) ?-?\d*[xyzabpq] ?[-+] ?\d*[xyzbqc][^²³]*=', r'²|³|xy|\bab\b|/\(|√|⁴|over'),
    ('alg-remainder-theorem', r'remainder|divisible by \(?[a-z]|factor of|divided by \(?\d*[a-z]|exactly divisible|\bhcf\b|\blcm\b|to make the .*divisible'),
    ('alg-sub-linear-word', r'(?:\bcost|₹|\brs\b|\brs\.|marbles|tickets|heads|\blegs|bought|salary|two .*numbers|a (?:certain )?number|the numbers?\b|\bpens?\b|chairs|years|\bdigit|children|students)', r'[²³]{1} ?[-+=]|expression|polynomial'),
    ('alg-sub-cubic-factor', r'= ?\(?[^=]*\)?\(? ?a ?x² ?[-+]|a ?x² ?\+ ?b ?y²|factori[sz]|factors? of|expan|coefficient|constant term|then (?:find )?(?:what is )?(?:the )?(?:value of )?\(?\d?a ?[-+²] ?.*\bb.*\bc', r'a ?[-+] ?b ?[-+] ?c ?=|a³ ?\+ ?b³ ?\+ ?c³|\ba ?[-+] ?b ?=|ab ?\+ ?bc|abc'),
    ('alg-sub-abc-zero', r'\d?a ?[-+] ?\d?b ?[-+] ?\d?c|x ?[-+] ?\d?y ?[-+] ?\d?z|p ?[-+] ?q ?[-+] ?r|l ?\+ ?m ?\+ ?n|a³ ?\+ ?b³ ?[-+] ?c³|x³ ?\+ ?y³ ?[-+] ?z³|\babc|xyz|ab ?\+ ?bc|a² ?\+ ?b² ?\+ ?c²|\(\w ?- ?\w\)³ ?\+ ?\('),
    ('alg-sub-x-power-high', r'\b(\w) ?\+ ?(?:\(1\)/\(\1\)|1 ?/ ?\1|1 ?over ?\1|frac1\1)\)? ?= ?-? ?[12]\b(?! ?√|\.|\d|\))|\b(\w)² ?[-+] ?\2 ?\+ ?1 ?= ?0|(?=.*' + A1 + r').*= ?√3\b.*[' + SUP + r']{2}|\+ ?2 ?= ?0', r'²⁰'),
    ('alg-sub-x-plus-1-over-x', r'(?=.*' + A1 + r').*(?:=|\bif\b).*', r'\bx ?\+ ?\w ?=|a ?[-+] ?b ?=|x ?= ?√|x ?= ?\(?\d ?[-+] ?\d?√|a ?= ?\(?\d ?[-+] ?\d?√|a ?= ?\d\b|\bxy\b|\bab\b|x² ?- ?\d+x|\by ?=|\(1\)/\((?:x|a)\) ?[-+] ?\(1\)/\((?:y|b)\)'),
    ('alg-sub-surd-substitution', r'\b[a-z] ?= ?\(?(?:√|sqrt|\d+ ?[-+] ?\d*(?:√|sqrt)|frac\(?√|\(√|\(?\d ?[-+] ?√)|√\d ?[-+] ?√?\d'),
    ('alg-sub-squares-sum-zero', r'\)² ?\+ ?\(.*= ?0\b|² ?\+ ?\w² ?(?:\+ ?\w² ?)?[-+] ?\d+\w.*= ?0\b|(?:min|max)imum value|least value|= ?2\(.*²|² ?\+ ?\w² ?\+ ?\w² ?= ?\w\w ?\+'),
    ('alg-sub-quadratic', r'\broots?\b|quadratic|x² ?[-+] ?\d*x ?[-+] ?\d+ ?= ?0|discriminant|cubic equation|\w² ?[-+] ?\d+\w ?[-+] ?\d+ ?= ?0', 'square root'),
    ('alg-sub-sum-product', r'\w ?[-+] ?\d*\w ?= ?[-\d(√].*\b\d*\w\w ?= ?|\b\w\w ?= ?-?\d.*\w ?[-+] ?\w|\w[²³⁴] ?[-+] ?\d*\w[²³⁴] ?= ?.*\w\w ?= ?|\w ?[-+] ?\d?\w ?= ?[-\d(√].*\w[²³⁴] ?[-+] ?\d*\w[²³⁴]|\w[²³] ?[-+] ?\d*\w[²³] ?=.*\w ?[-+] ?\d*\w|(?:sum|difference|product|square) .*numbers|\bxy\b ?='),
    ('alg-sub-numeric-identity', r'^(?!.*\bif\b)(?!.*\b\d*[abxyzpqmnkght]\b)(?!.*[a-z][²³]).*\d'),
    ('alg-sub-x-plus-1-over-x', r'(\w)⁴ ?[-+] ?\d*\1² ?[-+] ?1 ?= ?0|(\w)⁸|(\w)⁴ ?\+ ?\3⁻⁴|√x ?\+ ?1'),
    ('alg-sub-plug-in', r'when [a-z] ?=|\bif [abpstx] ?= ?-?[\d(.]+\)?(?:/\(?\d+\)?)?(?:,| and| then)|(?:,|and) [byc] ?= ?-?\d'),
    ('alg-sub-simplify', r'^(?!.*\bif\b).*'),
    ('alg-sub-expression-value', r'.'))
STD = {'0', '30', '45', '60', '90'}


def trig_post(t):
    fn = r'(?:cosec|sin|cos|tan|cot|sec)'
    angs = re.findall(fn + r'\s*[²³⁴⁶]?\s*\(?\s*(\d{1,3}(?:\.\d+)?)\s*\)?\s*(?=[°º⁰^\s×]|circ|$)', t)
    hasvar = re.search(r'θ|theta|\ba\b|\bx\b|α|β|alpha|beta|\bb\b|φ|ø|(?:sin|cos|tan|cot|sec)[a-z]\b', t)
    if re.search(r'[αβabxy] ?[-+] ?[αβbyc]\b(?!²)|alpha ?[-+] ?beta|sin ?2 ?[aθxα]|cos ?2 ?[aθxα]|tan ?2 ?[aθxα]|2theta|3theta|3θ|\b1[0-8]5|^(?!.*tan ?(?:20|65|85|89)).*(?<!\d)(?:75|15) ?[°º⁰]|22\.5|^(?!.*\b0 ?.{0,14}(?:π|\bpi\b)).*(?:π|\bpi\b)|sin ?\d+°? ?cos ?\d+°? ?[-+] ?cos ?\d+°? ?sin|(?:sin|cos|tan) ?(?:1[0-9]\d|2\d\d|3\d\d)|sin ?18|cos ?36|sin ?3[ax]|cos³|4 ?sin³', t) and not re.search(r'90 ?[°º⁰]? ?-|= ?' + fn + r' ?\(?\d*[θxa]? ?[-+]', t): return 'trig-sub-compound-angle'
    if angs and not hasvar and all(a in STD for a in angs): return 'trig-sub-standard-values'
    if angs and any(a not in STD for a in angs): return 'trig-sub-complementary'
    if re.search(r'90 ?[°º⁰]? ?(?:\^?circ)? ?[-+]|' + fn + r' ?\(?\d+ ?[aθxα][^=]*= ?' + fn + r'|= ?' + fn + r' ?\(|complementary|between 0', t): return 'trig-sub-complementary'
    m = re.search(r'\b(?:if|given)\b(.*?)(?:,|\bthen\b|\bfind\b|\bwhat\b|\band [a-zθ] (?:is|lies)|$)', t); g = m.group(1) if m else ''
    n = len(re.findall(fn, g))
    ask = t[m.end(1):] if m else t
    if re.search(r'≤ ?θ|θ ?= ?\?|√3 ?cos ?θ ?\+ ?sin ?θ ?= ?1', t) and re.search(r'θ ?= ?\?|value of θ', t): return 'trig-sub-solve-angle'
    if n == 1 and '=' in g and not re.search(r'[²³⁴]', g) and re.search(fn, ask): return 'trig-sub-right-triangle'
    if n >= 2 and '=' in g and re.search(r'(?:sec|cosec).{0,8}[-+].{0,4}(?:tan|cot)', g) and re.search(fn, ask): return 'trig-sub-given-sum'
    if re.search(r'(?:cos ?x ?× ?cosec ?x)', t): return 'trig-sub-compound-angle'
    if re.search(r'(?:find|what|value|measure)(?: is| the| value| of| acute| angle| for|["‘])*[ ‘](?:θ|theta|x|a|∠ ?a|α|φ)(?: in degrees| ?\(in|:|\?|\.| is\b|$| ?=)|angle is|smallest positive|what angle', t) and hasvar: return 'trig-sub-solve-angle'
    m = re.search(r'\b(?:if|given)\b(.*?)(?:,|\bthen\b|\bfind\b|\bwhat\b|$)', t); g = m.group(1) if m else ''
    n = len(re.findall(fn, g))
    if '=' in g and n:
        if n == 1 and not re.search(r'[²³⁴]', g): return 'trig-sub-right-triangle'
        if n == 2 and re.search(r'^\W*\d* ?' + fn + r'[^=+-]*= ?\d* ?' + fn + r'[^+-]*$', g): return 'trig-sub-right-triangle'
        return 'trig-sub-given-sum'
    return 'trig-sub-identity-simplify'


RENAME = {'simp-decimal-arith': 'simp-direct', 'simp-identity-decimals': 'alg-sub-numeric-identity', 'ns-decimals-rational': 'ns-recurring',
          'geo-sub-coordinate': 'coord', 'coord-sub-all': 'coord', 'surd-other': 'surd-indices-laws', 'm2-sub-other-2d': 'm2-sub-circle-wheel',
          'pct-sub-mixture-solution': 'mix-sub-mean-alligation', 'avg-sub-age-weight': 'avg-sub-groups', 'age-sub-other': 'age-sub-sum-average',
          'simp-symbol-swap': 'simp-bodmas-of', 'm3-sub-other-3d': 'm3-sub-cube-cuboid', 'geo-sub-mensuration-in-geo': 'm2-sub-triangle-area'}


def coord(t):
    if re.search(r'reflect|mirror', t): return 'coord-reflection'
    if re.search(r'mid-?point|centroid|divides?|ratio', t): return 'coord-section'
    if re.search(r'distance|congruent|length of|radius|area|∆|triangle', t): return 'coord-distance'
    if re.search(r'q?uation of (?:the )?(?:a )?line', t): return 'coord-line'
    if re.search(r'slope|parallel|perpendicular|gradient', t) and not re.search(r'equation of|intercept', t): return 'coord-slope'
    return 'coord-line'


OV = {}
ovf = Path(__file__).parent / 'overrides.txt'
if ovf.exists():
    for l in ovf.read_text(encoding='utf-8').splitlines():
        l = l.split('#')[0].split()
        if len(l) == 2: OV[l[0]] = l[1]


def classify(r):
    s, how = classify0(r); s = RENAME.get(s, s)
    return (coord(clean(r['text'])) if s == 'coord' else s), how


def classify0(r):
    if r['code'] in OV: return OV[r['code']], 'read'
    if not istext(r): return r['sub'], 'eye'
    t = clean(r['text'])
    if r['ch'] == 'trigonometry' and re.search(r'sin|cos|tan|cot|sec|theta|θ', t):
        for chs, slug, rx, no in R:
            if slug.startswith(('hd-', 'trig-')) and r['ch'] in (chs or {r['ch']}) and rx.search(t) and not (no and no.search(t)): return slug, 'rule'
        return trig_post(t), 'rule'
    for chs, slug, rx, no in R:
        if (chs is None or r['ch'] in chs) and rx.search(t) and not (no and no.search(t)): return slug, 'rule'
    return r['sub'], 'app'


if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex: T = {r['code']: v for r, v in zip(Q, ex.map(classify, Q, chunksize=200))}
    json.dump(T, open(H / '_out/book_tags.json', 'w'))
    n = C.Counter(v[0] for v in T.values()); print(C.Counter(v[1] for v in T.values()))
    print('text questions whose book tag differs from the app tag:', sum(T[r['code']][0] != r['sub'] for r in Q if istext(r)))
    print(', '.join(f'{k}:{v}' for k, v in sorted(n.items())))
