"""Reasoning sub-patterns. The instruction line decides the type, so every rule is `first` (any chapter).
Order matters: the first matching rule wins, so figure questions come first and the general wordings
(odd one out, series, analogy) come last."""
from taxbase import S as _S, Tax

T = Tax("REASONING")


def S(*a, **k):
    if not k.get("last"):
        k.setdefault("first", True)
    return _S(*a, **k)


NUMOPT = r'"text": "[^"a-z]*\d[^"a-z]*"'  # an option made only of digits / signs
CLUSTER = r'"text": "\**[bcdfghjklmnpqrstvwxyz]{2,8}\**"'  # an option without a vowel: a letter-cluster, not a word
ODD = (r"\bodd (?:one|word|number|letter|pair|man|group|image|figure|term|set|option)|find the odd|select the odd|"
       r"(?:three|3|two) (?:of|out).{0,70}(?:alike|similar|same)|three are (?:alike|similar)|does not belong|doesn.t belong|not belong to (?:that|the) group|"
       r"different from the (?:rest|other)|which one is different|share a different relationship|find that odd|least like the other|(?:does|do) not (?:fit|follow)|doesn.t fit|not like the other|(?:identify|choose|select|pick) the (?:\w+ that is )?(?:different|one that is different)|is different\W")
SAMEWAY = (r"related to|same way|same relationship|similar relationship|analog|related (?:word|letter|number|term|pair|figure)|::|∷|∶∶|: :|"
           r"are related|\bis to\b.{0,60}\bas\b.{0,60}\bis to\b|bears? the same|same as that")
FIGQ = r"figure|image|diagram|!\["
REL = r"(?:brother|sister|mother|father|\bson\b|daughter|wife|husband|uncle|aunt|nephew|niece|cousin|grandson|in-law|sibling)"

T.chapter("non-verbal-reasoning", ("rsn-nonverbal", "Figures, folding & dice", "Questions solved on a figure.", "Work on one feature of the figure at a time and drop options that break it."), [
    S("rsn-nv-water", "Water image", r"water image|reflection in (?:the )?water|water reflection",
      d="Image seen in water (mirror placed below).", a="Top and bottom swap; left and right stay as they are."),
    S("rsn-nv-mirror-text", "Mirror image of letters / numbers", r"mirror", r"combination|letters?\b|\bword\b|numbers?\b|cluster|alphanumeric",
      none=r"given figure|problem figure|figure \(x\)", parent="rsn-mirror",
      d="Mirror image of a letter-number combination.", a="Order reverses and every character flips; A, H, I, M, O, T, U, V, W, X, Y look unchanged in a vertical mirror."),
    S("rsn-nv-mirror-figure", "Mirror image of a figure", r"mirror", none=r"::|∷|same way", parent="rsn-mirror",
      d="Mirror image of a figure for a mirror line AB / MN.", a="Vertical line: swap left-right. Horizontal line: swap top-bottom. Check the part nearest the mirror first."),
    S("rsn-nv-transparent", "Transparent sheet folding", r"transparent",
      d="Design seen after folding a transparent sheet on the dotted line.", a="Flip the moving half about the fold and lay it over the still half."),
    S("rsn-nv-paper", "Paper folding, cutting & punching", r"(?:paper|sheet|piece).{0,200}(?:fold|punch|\bcut\b|cuts)|(?:fold|punch).{0,120}(?:paper|unfold)|(?:appear|look) when (?:unfold|open)",
      none=r"\bcube|\bbox|\bdice",
      d="A folded sheet is cut or punched; find how it looks when opened.", a="Unfold in the reverse order; each unfolding mirrors the holes about that fold line."),
    S("rsn-nv-cube-net", "Cube / box made from an open sheet", r"cube|\bdice\b|\bbox\b", [FIGQ, r"fold|unfold|open(?:ed)? (?:cube|dice)|given sheet|\bnet\b|cannot be made|be formed"],
      d="Fold a net into a cube and find opposite faces or possible views.", a="In a strip of the net, alternate squares are opposite. Two opposite faces can never be seen together."),
    S("rsn-nv-cube-cut", "Painted & cut cubes / counting cubes", r"\bcubes?\b|\bblocks\b", r"paint|colou?red|smaller|small cubes|cut into|(?:how many|number of) (?:small |single )?(?:cubes|blocks)|solid cube",
      none=r"same (?:dice|cube)|positions of|volume|surface",
      d="Cubes cut after painting, or number of cubes in a stack.", a="For n cuts per edge: 3 faces = 8, 2 faces = 12(n−2), 1 face = 6(n−2)², none = (n−2)³."),
    S("rsn-nv-dice", "Dice: opposite & adjacent faces", r"\bdice\b|\bdie\b.{0,60}(?:face|position)|positions? of (?:a |the |one )?(?:same )?cube|(?:cube|dice).{0,160}opposite|opposite.{0,40}\bface\b",
      d="Two or more positions of the same dice; find the opposite face.", a="If one face is common in two views, move clockwise from it in both: matching places are opposite."),
    S("rsn-nv-embedded", "Embedded / hidden figure", r"embedded|embeded|hidden|question figure is (?:contained|found)",
      d="Find the figure that contains the given figure without rotation.", a="Look for the figure's longest line or sharpest corner in each option, then trace."),
    S("rsn-nv-count-triangle", "Counting triangles", r"(?:how many|number of|count).{0,40}triangles?",
      none=r"venn|represents|persons|people",
      d="Number of triangles in a figure.", a="Number the smallest parts, then count triangles of 1 part, 2 parts, 3 parts and so on."),
    S("rsn-nv-count-other", "Counting squares, rectangles, lines & other shapes", r"(?:how many|number of|minimum|count).{0,50}(?:squares|rectangles|quadrilaterals|parallelograms|circles|straight lines|\blines|pentagons|hexagons|shapes|semi-?circles|trapezi)",
      FIGQ, none=r"venn|represents|persons|people|students|\bdice",
      d="Number of squares, rectangles, straight lines or curves.", a="Grid m × n: rectangles = [m(m+1)/2]·[n(n+1)/2]; squares = Σ (m−k)(n−k)."),
    S("rsn-nv-complete", "Complete the pattern / figure", r"complet.{0,30}(?:pattern|figure|matrix)|missing (?:part|portion)",
      FIGQ, none=r"series|number|letter",
      d="Choose the piece that fills the empty part of a design.", a="Extend the lines and shading that reach the gap; symmetry with the opposite quarter settles it."),
    S("rsn-nv-odd-figure", "Odd figure out", ODD, FIGQ, none=r"\bword|number|letter",
      d="Three figures follow one rule and one does not.", a="Compare count of sides, rotation, shading and symmetry."),
    S("rsn-nv-figure-analogy", "Figure analogy", SAMEWAY, r"figure.{0,120}(?:related|same way)|related.{0,60}figure", none=r"\bword|number|letter|venn|class",
      d="Second figure comes from the first by a rule; apply it to the third.", a="List what changed (turn, flip, count, shading) and repeat exactly that."),
    S("rsn-nv-figure-series", "Figure series", r"series|sequence|come next|continu|replace the question|place of the question|question mark", [r"!\[|answer figure", r"figure"],
      none=[r"select the (?:missing )?number|number (?:from|that)|missing number|which number", r"\bletters?\b", r"(?:given|following) table"],
      d="Find the next or missing figure in a series.", a="Track each element separately: its position, turn (45°/90°) and count from one figure to the next."),
    S("rsn-nv-form", "Forming / grouping figures", r"(?:formed|made|joining|combin|assembl).{0,60}(?:figure|pieces|parts)|group.{0,30}figures|figures.{0,40}(?:group|classes)|rotated|rotation",
      FIGQ, none=r"venn", d="Join pieces to make a shape, or group similar figures.", a="Match edge lengths and corner angles before trying to fit whole pieces."),
    S("rsn-nv-other", "Other figure questions", last=True, d="Remaining figure questions.", a="Compare one feature at a time."),
])

T.chapter("venn-diagrams", "rsn-venn", [
    S("rsn-venn-region", "Reading a Venn figure (count / region)", [
        r"(?:triangle|circle|square|rectangle|pentagon|hexagon)\W{0,6}(?:represents?|stands? for|denotes?|indicates?|shows)", r"(?:venn|given|below|following|shown).{0,20}(?:diagram|figure).{0,300}(?:how many|numbers?|region|which letter|set of letters|what is the total|what percent)",
        r"as per the (?:given )?(?:venn )?(?:diagram|figure)", r"figure, how many.{0,40}(?:are|people|persons|students)"], r"diagram|figure",
      none=r"best (?:represent|illustrat|depict)|set of classes|question mark",
      d="Shapes stand for groups; find how many or which region meets the condition.", a="Mark the shapes you must be inside, cross out those you must be outside, then add what is left."),
    S("rsn-venn-classes", "Diagram that shows the relation among classes", [
        r"(?:diagram|figure|circles?).{0,80}(?:best|correct|represent|illustrat|depict|indicat|show).{0,130}(?:relation|class|among|between|following|given)", r"set of classes",
        r"best (?:represents|illustrates|depicts|indicates)"], r"venn|diagram|!\[", none=r"question mark|pair",
      d="Three classes are given; choose the matching Venn diagram (or the reverse).", a="Decide pair by pair: all, some or none. ‘All A are B’ means circle A inside circle B."),
    S("rsn-venn-sets", "Set counting without a figure", r"(?:like|play|read|speak|study|failed|passed|drink|know|opted|people|students|persons).{0,200}\bboth\b", r"how many|number of|percent|%",
      none=r"!\[|conclusion|statement|statements|row|::|follow|sitting",
      d="Counts of A, B and both are given in words.", a="n(A∪B) = n(A) + n(B) − n(A∩B); neither = total − n(A∪B)."),
    S("rsn-venn-other", "Other Venn questions", last=True, d="Remaining diagram questions.", a="Draw the circles first and place the ‘all three’ part before the rest."),
])

Q = r"[‘’'\"“”*]{1,4}"
QO = rf"(?:{Q})?"
T.chapter("coding-decoding", "rsn-coding", [
    S("rsn-cod-matrix", "Word matrix (row–column numbers)", r"represented by only one set of numbers|two classes of alphabets?|matrix[- ]?i\b.{0,80}matrix",
      d="Letters are picked from two grids by row and column numbers.", a="Check the first letter's codes in every option, drop the wrong options, then go to the next letter."),
    S("rsn-cod-sentence", "Sentence coding (common words)", [
        rf"{Q}[a-z]+ [a-z]+(?: [a-z?]+)*[.,]?{Q} ?(?:is |are )?(?:coded|written|means?|denoted|stands)", rf"(?:means?|coded as|written as|stands for|code for) {Q}[a-z]+ [a-z]+(?: [a-z]+)*"],
      r"code|language|mean", none=rf"is the {REL}|same way|considered as|add|subtract",
      d="Whole sentences are coded; match common words to common codes.", a="Take two sentences sharing one word: the shared code is that word."),
    S("rsn-cod-rename", "Words renamed (A is called B)", r"is called.{0,60}is called|are called.{0,60}called|called [‘'“]?[a-z]+[’'”]?,.{0,60}called",
      d="Things are renamed; answer using the new name.", a="Find the true answer first, then read what it is called."),
    S("rsn-cod-value", "Word given one number (sum / product of positions)", [
        rf"(?:coded|written|code) as {QO}\d{{1,3}}(?!\d|[-–, ]+\d)", r"\b[a-z]{2,} ?= ?\d{1,4}\b"], r"code|language|=|then",
      none=r"is related to|\d ?[*#@&$%] ?\d|\bages?\b|meaningful|series|\b[a-z] ?= ?\d+.{1,6}\b[a-z] ?= ?\d+",
      d="A word becomes a single number.", a="Try sum of positions, then × number of letters, vowels = one value, or reverse positions (27 − n)."),
    S("rsn-cod-number", "Letters coded as digits / symbols", r"(?:coded|written|code[ds]?|write|denoted).{0,25}[\d@#$%&*+?][\d\-– ,@#$%&*+?]{2,}", r"code|language|written",
      none=r"is the " + REL,
      d="Each letter turns into a digit, a position number or a symbol.", a="Test direct letter-to-digit matching first; if no letter repeats its code, use alphabet positions."),
    S("rsn-cod-letter", "Letter shifting & rearranging", r"code language|\bcoded\b|is written (?:as|in)|certain (?:code|language)|(?:how|what).{0,40}(?:be|is) (?:written|coded)|\bcoding\b|cipher|\bdecode|code (?:for|of)",
      none=[rf"is the {REL}", r"(?:represents?|means?|denotes?|stands? for|is) ?" + QO + r"[+x×÷−\-]" + Q, r"same way as the second|related to the (?:third|fifth)"],
      d="A word becomes another string of letters.", a="Write positions under both words: look for a fixed shift, a growing shift, opposite letters (sum 27) or a reversal."),
    S("rsn-cod-other", "Other coding", last=True, d="Remaining coding questions.", a="Compare the given pair letter by letter and test the rule on the second example."),
])

T.chapter("blood-relations", "rsn-blood", [
    S("rsn-blood-coded", "Coded relations (A + B means …)", r"(?:means|denotes|stands for|implies|represents|=).{0,24}\b[a-z] is (?:the |a )?" + REL,
      d="Symbols stand for relations; decode the expression.", a="Replace symbols from left to right and draw the family tree with + for male and − for female."),
    S("rsn-blood-pointing", "Pointing to a person / photograph", r"\bpoint(?:ing|ed|s)\b|introduc|photograph|picture|portrait|looking at|\bsaid|\bsays?\b|\btold\b", [REL, r"\bmy\b|\byour\b|\bhis\b|\bher\b|related"],
      none=r"!\[|conclusion|assumption|course of action",
      d="A speaker describes someone's relation.", a="Start from the last ‘my’ in the statement and work backwards."),
    S("rsn-blood-family", "Family description", REL + r".{0,250}" + REL, r"related|relation|how|who|which|what", none=r"conclusion|statement|years|\bages?\b|::|∷|same way|\bodd\b|venn|diagram|dictionary|meaningful|arrange|!\[|sitting",
      d="Several relations are listed; find how two people are related.", a="Draw one tree: generations as levels, couples joined by a line. Never guess gender from a name."),
    S("rsn-blood-other", "Other blood relations", last=True, d="Remaining relation questions.", a="Draw the family tree."),
])

DIR = r"\b(?:north|south|east|west)(?:ward|wards|-|ern|east|west)?"
T.chapter("direction-distance", "rsn-direction", [
    S("rsn-dir-turn", "Turns by angle, facing & shadows", r"anti-?clockwise|clockwise|\d+ ?(?:°|degrees?)|shadow|sun(?:rise|set)", DIR, none=r"address|statement|triangle|circle|circular|table|sitting|seated",
      d="Rotation in degrees, shadows, or facing after turns.", a="Add clockwise turns, subtract anticlockwise; morning shadows fall west."),
    S("rsn-dir-distance", "Shortest distance from the start", r"how far|(?:what is|find|shortest|minimum|the).{0,40}distance|far (?:is|from)", [DIR + r"|left|right", r"\d ?(?:km|kilomet|met(?:er|re)|m\b|feet|ft|steps|yards|miles)", r"walk|went|goes|travel|dr[io]v|move|turn|cycl|start|\bran\b|located|situated"],
      none=r"sitting|seated|speed|km/h|per hour|\bhours?\b|train",
      d="Path with turns; find the straight-line distance.", a="Net east-west and net north-south, then Pythagoras (3-4-5, 5-12-13, 8-15-17)."),
    S("rsn-dir-direction", "Final direction / relative position", DIR + r".{0,400}(?:" + DIR + r"|left|right)", r"walk|went|goes|\bgo\b|travel|dr[io]v|moves?\b|moved|\bturn|direction|cycl|\bran\b|\bruns\b|start|located|situated",
      none=r"sitting|seated|\bsits?\b|standing in a (?:line|row|circle)|code language|train.{0,40}speed|venn|\bodd\b|dictionary|conclusion|facing the (?:north|south)[^.]{0,40}(?:row|line)",
      d="Which way someone faces or lies from the start.", a="Keep north up; after each turn write the new facing direction before moving."),
    S("rsn-dir-other", "Other direction questions", last=True, d="Remaining direction questions.", a="Sketch the path."),
])

T.chapter("seating-arrangement", ("rsn-seating", "Seating arrangement", "People in rows or around tables.", "Start with the fixed clue."), [
    S("rsn-seat-circle", "Circular / table seating", r"(?:circle|circular|round|square|rectangular|triangular|hexagonal|dining).{0,40}(?:table|facing|centre|center|seated|sitting)|(?:\bsit|stand|seated|sitting|standing).{0,40}(?:in a circle|around)", none=r"venn|represents|!\[",
      d="People around a table facing in or out.", a="Facing the centre: left is clockwise. Seat the person with the most clues first."),
    S("rsn-seat-row", "Row / line seating", r"(?:sitting|seated|standing|\bsits?\b|stand|parked|placed|kept).{0,160}(?:\brow\b|\bline\b|bench|\blines\b|sofa|shelf)|(?:\brow\b|\bline\b).{0,200}(?:to the (?:left|right)|immediate|adjacent)|immediate (?:left|right)|\bsits? (?:to the|second|third|fourth)|metres (?:left|right)",
      none=r"\d+(?:st|nd|rd|th) from|triangle|!\[|series|dictionary|how many (?:students|boys|girls|persons|people|children) are",
      d="People in one or two rows.", a="Draw empty places, fill the definite clues, then use ‘not’ clues."),
    S("rsn-seat-other", "Other seating", last=True, d="Remaining seating questions.", a="Draw places first."),
])

T.chapter("order-ranking", ("rsn-order", "Order & ranking", "Places in a row, a class or by height.", "Total = left rank + right rank − 1."), [
    S("rsn-order-row", "Position in a row / rank from both ends", [r"\d+(?:st|nd|rd|th).{0,60}(?:from|in|of).{0,30}(?:left|right|top|bottom|\bend\b|\blast\b|front|back|\bstart|order of merit)", r"rank(?:s|ed)?\b.{0,60}\d+(?:st|nd|rd|th)", r"\d+(?:st|nd|rd|th) (?:position|place|rank)"], r"\brow\b|\bline\b|queue|\bclass\b|\brank|student|children|boys|girls|persons|people",
      none=r"letter|alphabet|\bword\b|series|digit|floor",
      d="Ranks from left/right or top/bottom, including interchange of places.", a="Total = left + right − 1. After an interchange use the same person's two positions."),
    S("rsn-order-compare", "Comparing height, age, marks or weight", r"(?:tall|short|old|young|heav|light|rich|poor|fast|slow|small|bigg|larg|high|low|cheap|costl|dark|fair)(?:i?er)\b.{0,200}than|more (?:marks|money|expensive).{0,40}than|rank holders|the rank of",
      r"who|which|among|arrange", none=r"conclusion|dictionary|venn|\d times|\byears\b|same way|::|\bodd\b|statement i\b|percent|interest|circular|sitting|₹|\brs\b|series|infer",
      d="Order people from ‘taller than / older than’ clues.", a="Write one chain with > signs and slot each new person into it."),
    S("rsn-order-other", "Other ranking questions", last=True, d="Remaining ranking questions.", a="Draw the row and mark known places."),
])

QUANT = r"\b(?:all|some|no|every|few|only|each|none|most)\b"
T.chapter("mathematical-operations", "rsn-math-ops", [
    S("rsn-mo-inequality", "Inequalities (A > B ≥ C)", r"\b[a-z] ?[<>≥≤] ?[a-z]\b|[<>≥≤] ?[a-z] ?[<>≥≤=]", r"conclusion|\btrue\b|follow", none=QUANT + r" [a-z]{3,} (?:are|is)|series",
      d="Chain of >, ≥, = signs with conclusions.", a="A conclusion holds only if all signs between the two letters point the same way."),
    S("rsn-mo-inter-both", "Interchange signs and numbers together", r"interchang|\bswap", [r"\bsigns?\b|symbols?|operators?", r"(?:two|given|pairs? of) (?:numbers|digits)|numbers? (?:and|&)|and (?:two )?(?:numbers?|digits)|\d+ (?:and|&) \d+"],
      none=r"interchanges? of signs|(?:which|the) two signs (?:should|need|must)(?!.{0,80}numbers)|numbers \(not digits\)|position",
      d="Two signs and two numbers change places together.", a="Swap only the pairs in an option and use BODMAS; start with the option that makes the division exact."),
    S("rsn-mo-inter-num", "Interchange two numbers", r"(?:interchang|\bswap).{0,120}(?:numbers?|digits?)|(?:numbers?|digits?).{0,120}(?:interchang|\bswap)", none=r"position|\brow\b|\bages?\b|two-digit|obtained|two signs|[+×÷−–-]\W{0,6}(?:and|&)\W{0,6}[+×÷−–-]",
      d="Which two numbers must change places.", a="Estimate the needed change, then test the pair next to a ÷ sign first."),
    S("rsn-mo-inter-sign", "Interchange two signs", r"(?:interchang|\bswap).{0,160}(?:signs?|symbols?|equation|expression|[+×÷−])|(?:signs?|symbols?).{0,120}(?:interchang|\bswap)", none=r"position|\brow\b|digits",
      d="Which two signs must change places.", a="Test with BODMAS; an option giving a fraction where the answer is whole can be dropped."),
    S("rsn-mo-insert", "Insert signs to balance the equation", [r"(?:combination|sequence|\bset\b|correct).{0,40}(?:signs?|symbols?|operators?)", r"signs?.{0,80}(?:replace|insert|balanc|\bfill|sequentially|\bput\b)", r"(?:replace|insert|\bfill|place|put).{0,90}(?:signs?|symbols?|operators?)", r"make.{0,60}(?:equation|statement).{0,40}(?:correct|\btrue\b|balanc)"],
      none=[r"[+×÷−] ?" + QO + r" ?(?:means|stands|represents|denotes)", r"represented by|sign of (?:the )?question|question mark sign"],
      d="Place +, −, ×, ÷, = in the gaps.", a="Try options that make the left side reach the right side's size; check divisibility before ÷."),
    S("rsn-mo-substitute", "Symbols replaced (‘+’ means ‘×’)", [
        r"(?:means?|stands? for|represents?|denotes?|signifies|implies|used for|replaced by|changed to|is|are|=|:) ?(?:the |an? )?[‘'\"“*]* ?(?:[+×÷−*/-]|x\b[’'\"”]|add|subtract|mult|div|plus|minus)\W?.{0,60}(?:means?|stands? for|represents?|denotes?|signifies|implies|used for|replaced by|changed to|is|are|=|:) ?(?:the |an? )?[‘'\"“*]* ?(?:[+×÷−*/-]|x\b|add|subtract|mult|div|plus|minus)"],
      none=[rf"is the {REL}", r"\bodd\b|::|∷|series|\d ?= ?-?\d+ ?(?:,|and|;).{0,40}\d ?= ?-?\d"],
      d="Signs or letters stand for other signs; find the value.", a="Rewrite the whole expression first, then apply BODMAS."),
    S("rsn-mo-rule", "Find the rule (2 * 3 = 8, then 4 * 5 = ?)", [r"\d\)?\d? ?(?:[^\w\s,.;:=?]{1,3}|x) ?\(?\d+[^?]{0,30}=.{0,220}\d\)? ?(?:[^\w\s,.;:=?]{1,3}|x) ?\(?\d+[^?]{0,30}= ?\W*(?:\?|_|what|then)", r"equations?.{0,40}(?:solved|given).{0,60}(?:system|basis|rule|pattern)", r"on the (?:same )?basis of|certain system"],
      [r"="], none=r"code language|dictionary|conclusion|::|∷|statement|\bnorth\b",
      d="A hidden rule turns each pair of numbers into a result.", a="Try sum, product, squares (a² + b²), and joined digits on the first equation; confirm on the second."),
    S("rsn-mo-ages", "Ages", r"\bages?\b|years (?:old|ago|hence|younger|older|elder)|\bas old as\b", r"\d|twice|thrice|\bhalf\b", none=r"\bday of the week|dictionary|conclusion|birthday|bronze|::|∷|\bodd\b|statement",
      d="Present, past and future ages.", a="Difference in ages never changes; form one equation from each clue."),
    S("rsn-mo-word", "Arithmetic word problems", [r"₹|\brs\b\.?|rupees|km/h|\d ?%|\d ?kg\b|litres?|\bheads\b|\blegs\b|handshake|\blcm\b|\bhcf\b|profit|average|interest|two-digit|divisible|per hour|\bcost\b|apples|oranges|mangoes|\bratio\b|mixture|remainder|solution has|solve for|find x\b|\bpipe\b|diagonal|committee|times as (?:many|heavy)|employed", r"(?:how (?:many|much|long)|what (?:is|was|will be) (?:the|his|her)).{0,120}(?:price|profit|loss|speed|\btime\b|total|money|income|marks|\bsum\b|product|difference|\bdays\b|\barea\b|weight|share|amount|working|minutes|hours)"],
      r"\d", none=r"question mark|series|sequence|\bcode|!\[|\brow\b|letters?\b|dictionary|conclusion|venn|same way|::|∷|\bodd\b|calendar|day of|alphabet|\bnorth\b|\bclock|statement|identical|address|days? (?:after|before)|digits? .{0,40}arrang",
      d="Small sums on heads and legs, cost, speed, money.", a="Turn each sentence into an equation; test the options when faster."),
    S("rsn-mo-evaluate", "Evaluate a plain expression", r"^\W*(?:what is|find|solve|calculate|simplify|evaluate|the value|if).{0,60}\d.{0,60}|value of.{0,40}\d", r"\d ?[+×÷−*/=-] ?\d|\bsum of|square|cube root", none=r"series|\bcode|question mark|!\[|missing|\bodd\b|letter|::|∷|leap|day",
      d="Direct calculation.", a="BODMAS: brackets, orders, division and multiplication, then addition and subtraction."),
    S("rsn-mo-other", "Other operations", last=True, d="Remaining operation questions.", a="Rewrite the question as a normal equation first."),
])

T.chapter("syllogism", "rsn-syllogism", [
    S("rsn-syl-three", "Three or more statements", [
        r"\b(?:three|four) statements (?:are|is)? ?(?:given|followed)",
        rf"statements?\W.{{0,40}}(?:{QUANT}[^.?|]{{2,70}}\b(?:are|is|can|have)\b[^.?|]{{2,70}}\W+(?:[ivx\d]{{1,3}}[.):]\W*)?){{3,}}.{{0,12}}conclusions?"], [r"conclusion", QUANT], none=r"course of action|assumptions? that|[<>≥≤]|judgement",
      d="Three or more ‘All / Some / No’ statements.", a="Join statements in a chain; ‘Some + Some’ and ‘Some + All reversed’ give no definite conclusion."),
    S("rsn-syl-two", "Two statements", [rf"{QUANT}[^.?|]{{2,70}}\b(?:are|is|can|have)\b[^.?|]{{2,70}}\W.{{0,20}}{QUANT}[^.?|]{{2,70}}\b(?:are|is|can|have)\b", r"two statements are given", r"variance"], [r"conclusion", QUANT],
      none=r"course of action|assumptions? that|[<>≥≤]|judgement|citizens|government",
      d="Two ‘All / Some / No’ statements with conclusions.", a="Draw the basic Venn diagram and try to break each conclusion; it follows only if you cannot."),
    S("rsn-syl-other", "Other syllogism / deduction", last=True, d="Conclusions from general statements.", a="Accept the statements as true even when they contradict facts."),
])

T.chapter("statement-conclusion", ("rsn-critical", "Statement-based reasoning", "Short texts with conclusions, assumptions or actions.", "Use only what the statement says."), [
    S("rsn-st-action", "Course of action", r"courses? of action", d="Which action should follow the statement.", a="A good action is practical and removes the problem without creating a bigger one."),
    S("rsn-st-cause", "Cause & effect", r"\bcause\b.{0,60}\beffect|\beffect.{0,60}\bcause\b", d="Which statement causes the other.", a="Ask which one must happen first."),
    S("rsn-st-argument", "Arguments & strengthening", r"arguments?\b|strengthen|weaken", none=r"venn", d="Judge arguments or facts that support a claim.", a="A strong argument is directly relevant, not emotional and not extreme."),
    S("rsn-st-sufficiency", "Data sufficiency", r"sufficient", r"statement|\bdata\b", d="Decide which statements are enough to answer.", a="Test statement I alone, II alone, then both together; do not solve fully."),
    S("rsn-st-assumption", "Assumptions", r"assumptions?\b|implicit|judgements? that must", none=r"conclusions?/assumptions?", d="What the speaker takes for granted.", a="Deny the assumption: if the statement collapses, it was implicit."),
    S("rsn-st-inference", "Inference from a passage", r"\binfer(?:red|ence|ences)?\b", d="What can be inferred from a short text.", a="Reject anything that adds a new fact."),
    S("rsn-st-conclusion", "Conclusion from a statement", r"conclusions?|concluded|judgements?", none=r"[<>≥≤]", d="Which conclusion follows from a statement.", a="A conclusion must be certain, not just likely."),
    S("rsn-st-decision", "Situation / decision making", r"what (?:should|would|will|do|is your) (?:you|first|next)|what (?:should|would|will) (?:you|he|she|the|they|be)\b.{0,40}(?:do|action|step|response|\?)|\byou(?:'re|’re| are) (?:an?|the|in)\b", none=r"question mark|\bsigns?\b|equation|series|place of|next|\bcode|!\[|\bday\b|\bage\b|number",
      d="Choose the right response to a workplace or ethical situation.", a="Prefer the lawful, fair step that deals with the issue directly."),
    S("rsn-st-other", "Other statement questions", last=True, d="Remaining statement-based questions.", a="Stay within the given text."),
])

T.chapter("word-arrangement-dictionary", ("rsn-arrange", "Arranging words", "Dictionary order and logical order.", "Compare letter by letter."), [
    S("rsn-arr-dictionary", "Dictionary order", r"\bdic[a-z]*nary\b|dicitonary", none=r"letters? (?:of|in) (?:the )?word",
      d="Order words as in an English dictionary.", a="Find the first letter where the words differ; a shorter word that ends first comes first."),
    S("rsn-arr-logical", "Logical / meaningful order", r"(?:logical|meaningful|chronolog|ascending|descending|natural|increasing|decreasing|proper|correct).{0,40}(?:order|sequence)|(?:arrange|order).{0,60}(?:logical|meaningful)|arrange the (?:given |following )?words", r"1\W",
      none=r"\bletters\b|digits|\bnumbers?\b|paragraph|venn",
      d="Order steps, sizes, life stages or events.", a="Fix the clear first and last items; that usually leaves one option."),
    S("rsn-arr-other", "Other arrangement", last=True, d="Remaining arrangement questions.", a="Fix the first item, then drop options."),
])

T.chapter("alphabet-word-test", ("rsn-alphabet", "Alphabet & word formation", "Letters inside words.", "Count letters; note repeats."), [
    S("rsn-alp-howmany", "How many words can be formed", r"how many.{0,80}words?\b.{0,100}(?:formed|made|using)|how many.{0,30}meaningful", d="Count the meaningful words from given letters.", a="Fix the vowel's place and try each consonant in front."),
    S("rsn-alp-jumble", "Jumbled letters to a meaningful word", [r"jumbled|unscrambl", r"rearrange the letters", r"(?:arrange|combination|order).{0,120}(?:form|make)s? (?:a |an )?(?:appropriate )?\W?(?:meaningful|correct|name)", r"letters?.{0,120}(?:form|make).{0,30}meaningful"], none=r"dictionary|sentence|considered as meaningful|logical",
      d="Unscramble letters (sometimes given as numbers).", a="Place common endings (-ing, -er, -ion) first."),
    S("rsn-alp-cannot", "Word that can / cannot be formed from letters", r"(?:\bcan\b|cannot|can not|can't|could).{0,30}(?:formed|made).{0,120}(?:letters?|\bword|using)|(?:formed|made) (?:from|using|by using) (?:the )?letters|(?:letters|word).{0,100}(?:cannot|can) be (?:formed|made|constructed)|anagram|extra letter not",
      d="Pick the word that can (or cannot) be made.", a="Look for a letter used more often than it is available, or missing from the word."),
    S("rsn-alp-rearrange", "Letters of a word arranged alphabetically", r"(?:letters?|alphabets?).{0,120}(?:rearranged|re-arranged|arranged|interchanged)|position of how many letters", none=r"series|code|::|∷|same way|\bodd\b|clusters?|dictionary",
      d="Arrange a word's letters alphabetically and compare places.", a="Write both rows one below the other and tick the matches."),
    S("rsn-alp-digits", "Rearranging digits of a number", r"digits?.{0,120}(?:arranged|ascending|descending|interchanged)|(?:arranged|ascending|descending).{0,60}digits", none=r"operations|breaking", d="Digits of a number are sorted or swapped.", a="Rewrite the number after each step before answering."),
    S("rsn-alp-position", "Letter position & vowel / consonant changes", r"(?:english alphabet|alphabetical (?:series|order)|alphabet series).{0,200}(?:left|right|between|how many|which|position)|(?:which|how many) letters?.{0,80}(?:left|right|between|midway|alphabet|equidistant)|\bvowels?\b.{0,40}(?:from|alphabet)|count (?:the )?(?:vowels|consonants)", none=r"code|::|∷|same way|\bodd\b|cluster|question mark",
      d="Letter to the left/right of another, or midway.", a="Learn EJOTY (5, 10, 15, 20, 25); position from the right = 27 − position from the left."),
    S("rsn-alp-other", "Other word tests", last=True, d="Remaining letter/word questions.", a="Write the letters out."),
])

T.chapter("calendar-clock", "rsn-calendar-clock", [
    S("rsn-cal-clock", "Clocks: angles & time", r"\bclocks?\b|hour hand|minute hand|o'clock", none=r"\bodd\b|::|∷|relat|letters/number", d="Angles between hands, wrong clocks, time.", a="Angle = |30H − 5.5M|."),
    S("rsn-cal-leap", "Leap year / same calendar", r"leap year|same calendar|calendar (?:of|for|will)|identical calendar", none=r"\bodd\b", d="Leap years and repeating calendars.", a="Century years must divide by 400; ordinary years repeat after 6 or 11 years."),
    S("rsn-cal-schedule", "Events on consecutive dates", r"(?:days (?:before|after)|held daily|series of seminars|how many days)", r"january|february|march|april|may\b|june|july|august|september|october|november|december|\bfeb\b", none=r"day of the week|\bodd\b|venn|letter|::",
      d="Gaps between dated events.", a="Write the dates in a line and count the gaps, not the dates."),
    S("rsn-cal-day", "Day of the week for a date", r"\b(?:sun|mon|tues|wednes|thurs|fri|satur)day", [r"\bdays?\b|\bdate|birthday", r"\d|tomorrow|yesterday"], none=r"\bodd\b|sitting|floor|lecture|\bexam on|::|∷|same way|letters/number|schedul|each on a different|different day|one person|next in",
      d="Find the day for another date.", a="Odd days: ordinary year 1, leap year 2; add the month's extra days and take mod 7."),
    S("rsn-cal-other", "Other calendar questions", last=True, d="Remaining calendar and time questions.", a="Count days and divide by 7."),
])

T.chapter("miscellaneous-reasoning", ("rsn-misc", "Miscellaneous reasoning", "Types outside the usual chapters.", "Read the instruction carefully."), [
    S("rsn-misc-address", "Matching addresses / data", r"\baddress(?:es)?\b|identical to each other|exactly (?:the )?same as|same as the one given", none=r"::|same way", d="Find the copy that is exactly the same.", a="Check digits and PIN first, then spelling, then commas."),
    S("rsn-misc-other", "Other", last=True, d="Everything else.", a="Read the instruction twice."),
])

T.chapter("classification", "rsn-odd-one", [
    S("rsn-odd-numpair", "Odd number pair / group", ODD, r'"text": "[^"a-z\d]*\d+[^"a-z\d.]+\d+[^"a-z]*"', none=r'"text": "[^"]*[a-z]', d="Three number pairs follow the same rule.", a="Try second = first × k, n² ± k, n³, or the sum of digits."),
    S("rsn-odd-number", "Odd number", ODD, NUMOPT, none=r'"text": "[^"]*[a-z]', d="Three numbers share a property.", a="Check prime, square, cube, multiple of 3/7/9, then digit sum."),
    S("rsn-odd-wordpair", "Odd word pair", ODD, r'word[- ]?pair|pair of words|"text": "[a-z ]{4,} ?[:∶\-–] ?[a-z ]{4,}"', none=r"letter-? ?cluster|number-?pair is", d="Three word pairs share one relation.", a="Say the relation as a sentence and test each pair."),
    S("rsn-odd-letter", "Odd letter-cluster", ODD, rf"letter-? ?cluster|{CLUSTER}|odd letters?\b(?!/)|group of letters|letter group", d="Three letter groups follow the same gaps.", a="Write the gaps between letters as + / − numbers."),
    S("rsn-odd-word", "Odd word", ODD, d="Three words belong to one group.", a="Name the group as narrowly as you can; the odd word breaks it."),
    S("rsn-odd-other", "Other classification", last=True, d="Remaining classification questions.", a="Look for the property three options share."),
])

T.chapter("analogy", "rsn-analogy", [
    S("rsn-ana-numset", "Number set / triad with the same relation", r"\bsets?\b.{0,60}numbers|numbers.{0,60}\bsets?\b|number triad|numbers are related in the same way|same relationship as", [r"\d", NUMOPT], none=r"letter|\bfigure|series",
      d="Find the set of numbers that follows the same rule.", a="Test c = (a + b) × k, a × b ± k, a² ± b on both given sets."),
    S("rsn-ana-number", "Number analogy (a : b :: c : ?)", SAMEWAY, NUMOPT, none=r"\bseries\b",
      d="Second number comes from the first by a rule.", a="Try × k, n² ± k, n³ ± k, n(n + 1) before anything longer."),
    S("rsn-ana-letter", "Letter-cluster analogy", SAMEWAY, rf"letters?\W{{0,3}}clusters?|{CLUSTER}|related letters?\b(?!/)|rearranging the letters|#.{{0,12}}%", none=r"considered as meaningful|(?:third|fourth|fifth|given) word\b|word[- ]pair",
      d="Letters shift or change places the same way.", a="Write the shift for each place; if letters are the same, it is a rearrangement."),
    S("rsn-ana-wordpair", "Word pair with the same relation", r"word[- ]?pair|pair of words|words share the same|two words are related|given pair|pair which|select the pair",
      none=ODD, d="Choose the pair related like the given pair.", a="Say the relation in one sentence, keep the order of the pair."),
    S("rsn-ana-word", "Word analogy (A : B :: C : ?)", SAMEWAY, none=r"\bseries\b",
      d="Meaning-based relation: tool–user, study–subject, unit–quantity, opposite.", a="Fix the type of relation first, then match direction and category."),
    S("rsn-ana-other", "Other analogy", last=True, d="Remaining analogy questions.", a="State the relation in words."),
])

T.chapter("series", "rsn-number-series", [
    S("rsn-ser-blanks", "Repeating letters with blanks (ab_c_a)", [r"(?:sequentially|placed (?:from|in)|\bfill).{0,120}(?:blanks?|gaps)", r"(?:blanks?|gaps).{0,100}(?:letter|series)", r"[a-z] ?_+ ?[a-z ]{0,12} ?_+"], r"series|letters?|blanks?|sequence", none=r"\bsigns?\b|sentence",
      d="Letters fill the blanks to make a repeating series.", a="Count total letters, split into equal blocks, then test each option in the first block."),
    S("rsn-ser-wrong", "Wrong term in a series", r"(?:wrong|incorrect|does not (?:fit|belong|satisfy)|not fit).{0,60}(?:series|sequence|number|term)", r"series|sequence", d="One term breaks the rule.", a="Take differences; the break shows up in two neighbouring differences."),
    S("rsn-ser-matrix", "Missing number in a table / figure", [r"(?:given|following) (?:table|pattern|matrix|grid|diagram)", r"study the", r"missing numbers?", r"(?:first|second|third) (?:row|column)", r"!\["], NUMOPT,
      none=[r"\bseries\b", r"\d+ ?, ?\d+ ?, ?\d+ ?, ?\d+ ?, ?(?:\d|\?)"],
      d="A grid, circle or triangle of numbers has one gap.", a="Test the rule row-wise, then column-wise: a × b, a + b, a² + b² or (a + b) ÷ k."),
    S("rsn-ser-mixed", "Letter–number mixed series", r"series|sequence|question mark|come next|next term|replace|missing", [r"\b(?:[a-z]{1,4} ?-?\d{1,4}|\d{1,4} ?-?[a-z]{1,4}) ?[a-z]{0,3}\W{1,4}(?:[a-z]{1,4} ?-?\d{1,4}|\d{1,4} ?-?[a-z]{1,4})\b", r'"text": "[^"]*(?:[a-z][^"]*\d|\d[^"]*[a-z])'],
      none=r"operations|\d(?:st|nd|rd|th)\b",
      d="Terms like C3, F6, I9.", a="Treat the letters and the numbers as two separate series."),
    S("rsn-ser-number", "Number series", r"series|sequence|question mark|place of \?|missing (?:number|term)|comes? next|next (?:number|term)|\d+ ?, ?\d+ ?, ?\d+ ?,|\? ", NUMOPT, none=ODD,
      d="Next or missing number.", a="Take differences, then second differences; next test × k ± c, squares/cubes ± c and two mixed series."),
    S("rsn-ser-letter", "Single-letter series", r"series|sequence|question mark|comes? next|next (?:term|letter)|replace|missing", r'"text": "\W*[a-z](?:\W{1,4}[a-z]){0,2}\W*"', none=r"dictionary|!\[",
      d="Single letters with one missing.", a="Turn letters into positions (A = 1) and find the differences."),
    S("rsn-ser-cluster", "Letter-cluster series", r"series|sequence|question mark|comes? next|next (?:term|group)|replace|missing", r'letter-? ?clusters?|"text": "\W*[a-z]{2,8}(?:\W{1,4}[a-z]{2,8})?\W*"', none=r"dictionary|!\[",
      d="Groups of letters; each place moves by its own step.", a="Follow the 1st letters, then the 2nd letters, and so on."),
    S("rsn-ser-other", "Other series", last=True, d="Remaining series questions.", a="Find how one term becomes the next."),
])

T.chapter("puzzles", ("rsn-puzzle", "Puzzles", "Several facts about people, days, boxes or floors.", "Make a table."), [
    S("rsn-puz-schedule", "Floors, boxes, days & schedules", r"\bfloors?\b|storey|\bboxes\b|lecture|schedul|each on a different|different day|stacked|one above", r"\bwho\b|\bwhich\b|how many|\bwhat\b", none=r"!\[|sea level|dictionary|price",
      d="Fit people to floors, boxes or days.", a="Draw the full ladder of floors or days and fill in blocks."),
    S("rsn-puz-match", "Matching people to professions, colours, cities", r"(?:friends|persons|people|members|students|boys|girls|\beach\b|different).{0,250}(?:\bwho\b|\bwhich\b)", r"profession|colou?r|cit(?:y|ies)|subject|sport|\bgame|languages?|\bcars?\b|houses?|doctor|teacher|engineer|married|wear", none=r"!\[|percent|\brs\b|₹|average|\bages?\b|\bcode",
      d="Match each person with one property.", a="Make a grid, cross out what is ruled out."),
    S("rsn-puz-other", "Other puzzles", last=True, d="Remaining puzzles.", a="Write facts in a table."),
])
