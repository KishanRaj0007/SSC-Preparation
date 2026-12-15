"""Detailed Maths sub-pattern taxonomy (source of truth for prisma/seed-data/math-subpatterns.json).

Each chapter lists sub-patterns in priority order: a question is tagged with the FIRST
sub-pattern whose rules match (own chapter first, then patterns that also accept questions
filed under another chapter via `also`). Rules use the worker's syntax: any / all / none,
"re:" prefix = regex, matched against lower-cased question text + options.
"""
from __future__ import annotations

import json
from pathlib import Path


def R(rx: str) -> str:
    return "re:" + rx


PARENT = {  # sub-pattern -> existing broad pattern when it differs from the chapter's default parent
    "geo-sub-tangent-secant": "geo-circles", "geo-sub-chord-distance": "geo-circles", "geo-sub-circle-angles": "geo-circles",
    "tsd-sub-train-train": "tsd-trains", "tsd-sub-train-object": "tsd-trains",
    "ci-sub-ci-si-diff": "ci-diff",
    "pl-sub-dishonest": "pl-dishonest", "pl-sub-successive-discount": "pl-discount-marked",
    "pl-sub-mp-discount-profit": "pl-discount-marked", "pl-sub-free-offers": "pl-discount-marked", "pl-sub-discount-only": "pl-discount-marked",
    "pct-sub-price-consumption": "pct-price-consumption", "pct-sub-population": "pct-population",
    "pct-sub-elections": "pct-elections-marks", "pct-sub-exams": "pct-elections-marks",
}


def P(slug, name, any_=None, all_=None, none=None, also=None, d="", a=""):
    rules = {}
    if any_: rules["any"] = any_
    if all_: rules["all"] = all_
    if none: rules["none"] = none
    if also: rules["chapters"] = also
    out = {"slug": slug, "name": name, "rules": rules, "description": d, "approach": a}
    if slug in PARENT:
        out["parent"] = PARENT[slug]
    return out


FRAC_X = r"(?:\(1\)/\(\w+\)|1/\w|frac1\w|\(1\)/\(√)"
EVERYTHING = [R(r"^")]  # catch-all (used for "other" buckets only)

CH: list[dict] = []


def chapter(name, slug, parent, pats, parent_new=None):
    CH.append({"chapter": name, "slug": slug, "parent": parent, "parentNew": parent_new, "patterns": pats})


# ───────────────────────── NUMBER SYSTEM ─────────────────────────
chapter("Number System", "number-system", "ns-divisibility", [
    P("ns-div-missing-digit", "Missing digit for divisibility",
      [R(r"\d[a-z*]\d|[a-z]\d{2,}[a-z]|\d+[a-z]\d*|digit number .{0,40}divisible|replace \*|value of [a-z] (?:so|such|for)")], [R(r"divisible")],
      d="Find the unknown digit(s) x, y so that a number is divisible by 6, 8, 11, 72, 88 …",
      a="Split the divisor into co-prime factors (72 = 8 × 9, 88 = 8 × 11) and apply each rule: last 3 digits for 8, digit sum for 9, alternate-sum for 11."),
    P("ns-remainder-power", "Remainder of large powers / sums",
      [R(r"remainder"), R(r"divided by")], [R(r"[⁰¹²³⁴⁵⁶⁷⁸⁹]{2,}|\^\{?\d{2,}|\d+[⁰¹²³⁴⁵⁶⁷⁸⁹]+ ?[+−-]")],
      d="Remainder when aⁿ (+ bᵐ) is divided by d.",
      a="Write a = (kd ± r); (d − 1)ⁿ leaves (−1)ⁿ. Use aⁿ + bⁿ divisible by a + b for odd n."),
    P("ns-remainder-chain", "Remainders on successive / changed divisors",
      [R(r"remainder")], none=[R(r"h\\.?c\\.?f|l\\.?c\\.?m|same remainder|remainder in each case|in each case|bells?|toll|greatest number|least number|smallest number|largest number")],
      d="Number leaves r on dividing by d; find the remainder by a factor of d, or successive division.",
      a="If d₂ divides d₁, remainder by d₂ = (r mod d₂). Otherwise rebuild N = d₁q + r and test."),
    P("ns-unit-digit", "Unit digit & last digits",
      [R(r"unit(?:'s|s)? digit|units? place|last (?:two )?digits?|digit in the unit")],
      d="Unit digit of products/powers, last two digits.", a="Powers cycle with period 4: use exponent mod 4 (0 → 4th term)."),
    P("ns-factors", "Factors, primes & co-primes",
      [R(r"factors|divisors|\bprime|co-?prime|perfect number")],
      d="Number/sum of factors, primes in a range, co-prime pairs.", a="N = pᵃqᵇ → number of factors (a+1)(b+1); sum = Π(pᵃ⁺¹−1)/(p−1)."),
    P("ns-trailing-zeros", "Trailing zeros / factorials", [R(r"zeros?|zeroes|factorial|\d!")],
      d="Zeros at the end of n! or a product.", a="Count factors of 5: ⌊n/5⌋ + ⌊n/25⌋ + …"),
    P("ns-largest-smallest-n-digit", "Largest/smallest n-digit number with a property",
      [R(r"(?:largest|smallest|greatest|least|biggest) (?:\w+ ){0,2}(?:\d|two|three|four|five|six|seven)[- ]digit")],
      d="Largest 5-digit number divisible by 47, least 6-digit perfect square …", a="Divide the extreme number (99999 / 100000) by the divisor and adjust by the remainder."),
    P("ns-divisibility-test", "Divisibility test / which number is divisible",
      [R(r"divisible|divisibility|exactly divide|subtracted from|added to .{0,40}divisible")],
      d="Which number is divisible by…, what to add/subtract to make it divisible.", a="Apply the rule; to make divisible, subtract the remainder or add (divisor − remainder)."),
    P("ns-decimals-rational", "Rational numbers, decimals & recurring decimals",
      [R(r"rational|irrational|recurring|terminat|decimal|\\overline|bar\{|p/q|integer|natural number|whole number")],
      d="Classifying numbers, converting recurring decimals to fractions.", a="0.ab̅ = (ab − a)/90; pure recurring 0.ā = a/9."),
    P("ns-consecutive-sums", "Consecutive numbers, sums of series & digits",
      [R(r"consecutive|sum of (?:the )?(?:first|all)|series|\.\.\.|…|sum of (?:its )?digits|two-digit number|digits? (?:are|is) reversed|interchang")],
      d="Sum of consecutive/odd/even numbers, AP sums, digit-reversal problems.", a="Sum of first n naturals n(n+1)/2; first n odd n²; two-digit 10a + b reversed differs by 9(a − b)."),
    P("ns-squares-roots", "Perfect squares, cubes & roots", [R(r"perfect (?:square|cube)|square root|cube root|√|∛")],
      d="Making a number a perfect square, roots of numbers.", a="Prime-factorise; pair up exponents (square) or triple them (cube)."),
    P("ns-word-other", "Number word problems & misc", EVERYTHING, none=[R(r"h\\.?c\\.?f|l\\.?c\\.?m|same remainder|remainder in each case|in each case|bells?|toll|greatest number|least number|smallest number|largest number")],
      d="Word problems on numbers (and arithmetic items filed under Number System).", a="Let the number be x and translate each statement."),
])

# ───────────────────────── HCF & LCM ─────────────────────────
chapter("HCF & LCM", "hcf-lcm", "hcf-lcm", [
    P("hcf-product-rule", "HCF × LCM = product", [R(r"product")], [R(r"h\.?c\.?f|l\.?c\.?m")],
      d="Find a number/LCM/HCF given the other three quantities.", a="For two numbers only: HCF × LCM = a × b."),
    P("hcf-remainder", "Remainder-based HCF/LCM", [R(r"remainder|leaves")], also=["number-system"],
      d="Greatest number leaving the same remainder / least number leaving given remainders.",
      a="Same remainder → HCF of differences. Remainder r each time → LCM + r. Constant gap (d − r) → LCM − gap."),
    P("hcf-bells-lights", "Bells, lights & running track (LCM in time)", [R(r"bell|toll|light|signal|round|track|together again|meet again|beep")], also=["number-system"],
      d="Events repeating at intervals coinciding again.", a="Take the LCM of the intervals; count coincidences in a window by integer division."),
    P("hcf-fractions", "HCF/LCM of fractions & decimals", [R(r"\(\d+\)/\(\d+\)|frac\d|\d/\d|\d\.\d")],
      d="HCF/LCM of fractions or decimals.", a="HCF = HCF(numerators)/LCM(denominators); LCM = LCM(numerators)/HCF(denominators)."),
    P("hcf-ratio-numbers", "Numbers in a ratio with given HCF/LCM", [R(r"ratio|:\s*\d")],
      d="Two numbers in ratio a:b with known HCF or LCM.", a="Numbers are ah and bh (a, b co-prime); LCM = abh."),
    P("hcf-tiles-groups", "Largest tile / equal groups (HCF in measurement)", [R(r"tile|square|rows|group|piece|cut|pack|container|maximum|largest|greatest")],
      d="Largest square tile, maximum students per row, longest tape.", a="HCF of the lengths/counts; number of pieces = total ÷ HCF."),
    P("hcf-direct", "Direct HCF/LCM & counting pairs", EVERYTHING, also=["number-system"],
      d="Compute HCF/LCM or count co-prime pairs.", a="Prime-factorise: HCF takes lowest powers, LCM highest."),
])

# ───────────────────────── SIMPLIFICATION ─────────────────────────
chapter("Simplification", "simplification", None, [
    P("simp-symbol-swap", "Interchanged symbols then evaluate", [R(r"means|interchang|replaced by")],
      d="Operators are swapped before evaluating.", a="Rewrite the expression with the swapped symbols first, then apply BODMAS."),
    P("simp-identity-decimals", "Identity in disguise (a³ + b³, a² − b² …)",
      [R(r"[³]\s*[+−-]\s*[\d.]+\s*[³]|times [\d.]+ times [\d.]+\s*[+−-]|[²]\s*[−-]\s*[\d.]+\s*[²]|[\d.]+\s*[²]\s*\+\s*2\s*(?:×|times)")],
      d="Decimals or large numbers arranged as a³+b³ / a²−ab+b² etc.", a="Spot the identity: (a³+b³)/(a²−ab+b²) = a + b; (a²−b²)/(a−b) = a + b."),
    P("simp-bodmas-of", "BODMAS with 'of' and brackets",
      [R(r"[\d)\]]\s*of\s*[\d(\[]|[\d)]\s*of\s*\(|\dof\d|\)of\(")], none=[R(r"%|percent")],
      d="Long expressions mixing ÷, ×, 'of' and nested brackets.", a="Order: brackets → 'of' → ÷ → × → + −; 'of' binds tighter than ÷."),
    P("simp-percent-of", "Percent-of-number evaluation", [R(r"%|percent")],
      d="Evaluate expressions containing x% of y.", a="Convert % to fractions (12.5% = 1/8, 37.5% = 3/8) before multiplying."),
    P("simp-continued-fraction", "Continued & compound fractions", [R(r"continued|1\s*\+\s*\(1\)/\(|frac1\{?1\s*\+|\)/\(\d\s*\+\s*\(?\d\)?/")],
      d="Nested fractions 1 + 1/(1 + 1/…).", a="Work from the bottom up, inverting carefully."),
    P("simp-surd-rationalise", "Surds inside simplification", [R(r"√|sqrt|∛")],
      d="Simplify expressions with square roots.", a="Rationalise: multiply by the conjugate; √(a ± 2√b) = √x ± √y with x + y = a, xy = b."),
    P("simp-fraction-word", "Fraction word problems", [R(r"fraction|reciprocal|numerator|denominator|part of|th of")],
      d="Fractions of a quantity, reciprocal typed by mistake, etc.", a="Let the fraction be x/y and translate each statement."),
    P("simp-decimal-arith", "Decimal & mixed-number arithmetic", [R(r"\d\.\d|\d\(\d+\)/\(\d+\)|\d frac")],
      d="Plain decimal / mixed-number computation.", a="Convert mixed numbers to improper fractions; align decimals."),
    P("simp-direct", "Direct BODMAS evaluation", EVERYTHING, d="Short integer expressions.", a="Apply BODMAS strictly left to right within each level."),
], parent_new=("simp-core", "Simplification & BODMAS", "Evaluate arithmetic expressions with BODMAS, fractions, decimals and identities.", "Follow BODMAS; spot identities before calculating."))

# ───────────────────────── SURDS & INDICES ─────────────────────────
chapter("Surds & Indices", "surds-indices", None, [
    P("surd-compare-order", "Comparing / ordering surds & fractions",
      [R(r"ascending|descending|largest|smallest|greatest|least|order|compare|correct relation|which (?:of the following )?is (?:true|correct)")],
      d="Arrange surds, roots or fractions in order.", a="Raise all to a common power (LCM of root indices); for fractions cross-multiply or use decimals."),
    P("surd-nested", "Nested & continued radicals", [R(r"√\(\d+\s*\+\s*√|√\(\d+\s*\+\s*\d*√|sqrt\{?\d+\s*\+\s*sqrt")],
      d="√(a + √(b + …)) or √(a + 2√b).", a="Evaluate from the innermost radical; √(a + 2√b) = √x + √y with x + y = a, xy = b."),
    P("surd-rationalise", "Rationalising & conjugates", [R(r"\)/\([^)]*√|rational|conjugate|frac√|\(√\d+\s*[+−-]\s*√\d+\)")],
      d="Rationalise denominators or simplify ratios of surds.", a="Multiply by the conjugate; (√a + √b)(√a − √b) = a − b."),
    P("surd-indices-laws", "Laws of indices & exponential equations", [R(r"[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]|\^|power|exponent|index|indices")],
      d="Simplify xᵃ·xᵇ, solve 2ˣ = 32 type equations.", a="aᵐ·aⁿ = aᵐ⁺ⁿ; (aᵐ)ⁿ = aᵐⁿ; equate exponents after writing both sides with the same base."),
    P("surd-like-terms", "Adding/simplifying like surds", [R(r"√|sqrt|∛|root")],
      d="Simplify √98 − √32 + √50 etc.", a="Pull out square factors: √98 = 7√2; then combine like surds."),
    P("surd-other", "Other surds & indices", EVERYTHING, d="Remaining surds/indices questions.", a="Rewrite everything as powers of primes."),
], parent_new=("surds-core", "Surds & indices", "Simplifying radicals and powers, comparing surds.", "Convert roots to fractional powers and use the laws of indices."))

# ───────────────────────── PERCENTAGE ─────────────────────────
chapter("Percentage", "percentage", "pct-successive", [
    P("pct-sub-price-consumption", "Price–consumption / expenditure", [R(r"consum|price of (?:sugar|rice|petrol|wheat|tea|oil|milk|an article|a commodity).{0,120}expenditure")],
      d="Price changes; consumption adjusts to keep expenditure fixed.", a="If price rises r%, consumption falls r/(100 + r) × 100%."),
    P("pct-sub-population", "Population, depreciation & growth", [R(r"population|depreciat|machine|value of (?:a|the) (?:car|scooter|bike|house)|every year|per annum|annual")],
      none=[R(r"interest")], d="Compound growth or decay over years.", a="Pₙ = P(1 ± r/100)ⁿ; different yearly rates → multiply the factors."),
    P("pct-sub-elections", "Elections & votes", [R(r"vote|election|candidate|polled")],
      d="Votes polled, invalid votes, winning margin.", a="Treat valid votes as 100%; margin = difference of percentages × valid votes."),
    P("pct-sub-exams", "Marks, pass percentage & students", [R(r"marks|pass|fail|exam|student|scored")],
      d="Pass marks, failed by x marks, % passed in subjects.", a="Max marks = (difference in marks) / (difference in %) × 100. For two subjects use a Venn split."),
    P("pct-sub-income-salary", "Income, salary, savings & expenditure", [R(r"income|salary|sav(?:e|ing)|spend|spent|expense|wage")],
      d="Salary spent on heads, savings change, raises and cuts.", a="Take income as 100; track spending and saving in units."),
    P("pct-sub-successive", "Successive / net percentage change", [R(r"successive|first increased|then decreased|increased by .{0,40}(?:decreased|reduced)|reduced by .{0,40}increased|net (?:change|effect)|overall")],
      d="Two or more % changes applied one after another.", a="Net = a + b + ab/100 (signs included)."),
    P("pct-sub-area-dimensions", "% change in area / volume from dimensions", [R(r"length|breadth|side|radius|area|volume|dimension")],
      d="Length +x%, breadth −y% → % change in area.", a="Area is a product → use the successive-change formula; for squares/circles a = b."),
    P("pct-sub-more-less", "x% more / less than (comparison)", [R(r"more than|less than|exceeds|% of|what percent|by what percent|percentage of")],
      d="A is x% more than B → B is how much % less than A.", a="B is x/(100 + x) × 100% less than A."),
    P("pct-sub-mixture-solution", "Concentration & mixtures in %", [R(r"solution|alcohol|water|milk|acid|salt|sugar|concentration|mixture")],
      d="Percent of a component after adding/removing.", a="Keep the unchanged component fixed and recompute its %."),
    P("pct-sub-other", "Fraction ↔ percent & other", EVERYTHING, d="Direct percentage computations.", a="Memorise fraction equivalents (1/8 = 12.5%, 1/6 = 16.67%)."),
])

# ───────────────────────── PROFIT, LOSS & DISCOUNT ─────────────────────────
chapter("Profit, Loss & Discount", "profit-loss-discount", "pl-basic", [
    P("pl-sub-dishonest", "Dishonest dealer / false weights", [R(r"false|dishonest|instead of|uses a weight|\d+ ?(?:g|gm|grams?) (?:for|in place)|faulty|cheat")],
      d="Gain from false weights, possibly with discount/markup.", a="Gain% = (true − false)/false × 100; combine with declared % by successive change."),
    P("pl-sub-successive-discount", "Successive discounts & equivalent single discount", [R(r"successive|two discounts|single discount|followed by|discounts? of \d+%? and|series of discounts")],
      d="Two or three discounts in a row.", a="Single equivalent = a + b − ab/100."),
    P("pl-sub-mp-discount-profit", "Marked price, discount & profit together", [R(r"mark(?:ed|s|ing)|list price|printed|tag|label")],
      d="MP above CP, discount allowed, profit/loss earned.", a="MP/CP = (100 + P%)/(100 − D%)."),
    P("pl-sub-free-offers", "Buy x get y free & offers", [R(r"free|offer|scheme|buy \d+ get")],
      d="Free articles as an effective discount.", a="Discount% = free/(bought + free) × 100."),
    P("pl-sub-discount-only", "Discount only (SP from MP)", [R(r"discount")],
      d="Discount on MP; find SP or rate.", a="SP = MP × (100 − D%)/100."),
    P("pl-sub-two-articles", "Two articles: same SP, one profit one loss", [R(r"two (?:articles|items|chairs|tables|cows|horses|watches|bicycles|phones|things|goods)|each at|one at a (?:profit|gain)|on (?:one|the first)|the other")],
      d="Two items sold at the same price, x% gain on one and x% loss on the other.", a="Same SP, ±x% → overall loss of x²/100 %."),
    P("pl-sub-cp-sp-count", "CP of x articles = SP of y articles", [R(r"cost price of \d+|selling price of \d+|cp of \d+|sp of \d+|\d+ (?:articles|items|pens|toys|oranges|apples|bananas|eggs|mangoes|pencils) (?:for|at)")],
      d="CP of 20 = SP of 16 etc.; buy n for ₹a, sell m for ₹b.", a="Profit% = (x − y)/y × 100; for rates, equalise the quantity by LCM."),
    P("pl-sub-sp-change", "Profit changes if SP/CP changes", [R(r"had (?:sold|bought)|would have|if (?:he|she|it|the) (?:had|sells?|sold)|instead|more|less|earlier|reduced|increased")],
      d="Selling for ₹x more changes gain from a% to b%.", a="Difference in SP = (difference in %) of CP."),
    P("pl-sub-basic", "CP/SP/profit% basic", EVERYTHING, d="Direct profit/loss computations.", a="Profit% is on CP; SP = CP(100 ± P%)/100."),
])

# ───────────────────────── SIMPLE INTEREST ─────────────────────────
chapter("Simple Interest", "simple-interest", "si-basic", [
    P("si-sub-multiple", "Sum becomes n times", [R(r"double|triple|thrice|twice|times (?:itself|the sum|of itself)|fold")],
      d="A sum doubles/triples in T years at SI.", a="R × T = (n − 1) × 100."),
    P("si-sub-installment", "Installments under SI", [R(r"instal|instalment|installment|equal annual")],
      d="Equal annual installments to repay a debt at SI.", a="Debt = x·n + x·R·[0 + 1 + … + (n−1)]/100."),
    P("si-sub-split-parts", "Sum lent in parts at different rates", [R(r"part|divided|two (?:parts|sums)|lent out .{0,40} and|some at|rest at|remaining|invested .{0,40} and")],
      d="Total split across rates/times; total interest given.", a="Use alligation on the rates, or equate the interests."),
    P("si-sub-rate-time-change", "Rate or time changed", [R(r"had been|instead|more|less|increased|decreased|higher|lower|changed|would")],
      d="Interest changes because rate/time changes.", a="Extra interest = P × (ΔR × T)/100."),
    P("si-sub-amount-two-times", "Amounts at two different times", [R(r"amounts? to .{0,80}amounts? to|in \d+ years? and .{0,30}in \d+ years?|after \d+ years? and")],
      d="Amount after T₁ and T₂ years given; find P and R.", a="SI per year = (A₂ − A₁)/(T₂ − T₁); P = A₁ − T₁ × SI per year."),
    P("si-sub-basic", "Direct SI / amount", EVERYTHING, d="Find SI, P, R or T directly.", a="SI = PRT/100."),
])

# ───────────────────────── COMPOUND INTEREST ─────────────────────────
chapter("Compound Interest", "compound-interest", "ci-basic", [
    P("ci-sub-ci-si-diff", "CI − SI difference", [R(r"difference between|ci and si|si and ci|compound interest and (?:the )?simple|simple interest and (?:the )?compound|c\.?i\.? (?:−|-) s\.?i")],
      d="Difference of CI and SI for 2 or 3 years.", a="2 years: P(R/100)²; 3 years: P(R/100)²(3 + R/100)."),
    P("ci-sub-half-quarterly", "Half-yearly / quarterly compounding", [R(r"half[- ]?year|six months|quarter|semi-?annual|every \d+ months|compounded (?:half|quarter|monthly)")],
      d="Compounding more than once a year.", a="Half-yearly: rate/2, time × 2; quarterly: rate/4, time × 4."),
    P("ci-sub-installment", "Installments under CI", [R(r"instal|instalment|installment|equal annual|equal yearly")],
      d="Equal annual installments repaying a CI loan.", a="P = x/(1 + r) + x/(1 + r)² + …"),
    P("ci-sub-multiple", "Sum becomes n times under CI", [R(r"double|triple|thrice|twice|\d+ times|fold|becomes? \d+ times")],
      d="Sum doubles in n years → time to become 8×.", a="If it doubles in n years it becomes 2ᵏ times in kn years."),
    P("ci-sub-two-amounts", "Amounts after successive years → rate", [R(r"amounts? to .{0,80}(?:and|in) .{0,40}amounts? to|in \d+ years? and .{0,30}in \d+ years?|(?:2|two) years? and .{0,20}(?:3|three) years?")],
      d="A after n and n+1 years → rate and principal.", a="Rate = (A₂ − A₁)/A₁ × 100 for consecutive years."),
    P("ci-sub-different-rates", "Different rates in different years", [R(r"first year|second year|third year|for the next|rates? (?:of|are) \d+%,? \d+%")],
      d="Rate changes year to year.", a="Amount = P × Π(1 + rᵢ/100)."),
    P("ci-sub-ci-basic", "Direct CI / amount", EVERYTHING, d="Annual compounding computations.", a="A = P(1 + r/100)ⁿ; use effective rates (10% for 2 yrs = 21%)."),
])

# ───────────────────────── RATIO & PROPORTION ─────────────────────────
chapter("Ratio & Proportion", "ratio-proportion", "ratio-basic", [
    P("ratio-sub-coins", "Coins / notes in a ratio", [R(r"coin|note|paise|rupee coins|denomination|₹\s?\d+ notes?")],
      d="Number vs value of coins/notes in a ratio.", a="Value ratio = number ratio × face value."),
    P("ratio-sub-income-expenditure", "Income & expenditure ratios", [R(r"income|expenditure|saving|salar")],
      d="Incomes in a:b, expenditures in c:d, savings given.", a="Write incomes ak, bk; expenditures cm, dm; solve with the savings."),
    P("ratio-sub-proportion", "Mean / third / fourth proportional", [R(r"proportional|in proportion|continued proportion|mean proportion")],
      d="Third, fourth or mean proportional.", a="Mean of a, b = √(ab); third of a, b = b²/a; fourth of a, b, c = bc/a."),
    P("ratio-sub-add-subtract", "Adding/subtracting to change a ratio", [R(r"added|subtracted|be added|be subtracted|increased by|decreased by|more|is (?:added|removed)|join|left")],
      d="What must be added to each term to make the ratio c:d?", a="(a + x)/(b + x) = c/d → solve for x; or use the constant difference."),
    P("ratio-sub-compound-ratio", "Combining / chaining ratios (a:b, b:c)", [R(r"a\s*:\s*b\s*=.{0,30}b\s*:\s*c|a : b : c|compound ratio|duplicate|triplicate|sub-?duplicate")],
      d="Chain a:b and b:c into a:b:c; compound/duplicate ratios.", a="Make the common term equal by LCM."),
    P("ratio-sub-divide-amount", "Dividing an amount in a ratio", [R(r"divided|distribute|share|among|between")],
      d="Split a sum among people in a given ratio.", a="One part = total ÷ sum of ratio terms."),
    P("ratio-sub-variation", "Direct / inverse variation", [R(r"varies|proportional to|inversely|directly")],
      d="x varies directly/inversely as y.", a="Direct: x = ky; inverse: xy = k."),
    P("ratio-sub-other", "Ratio algebra & other", EVERYTHING, d="Algebraic ratio manipulation.", a="Componendo–dividendo: a/b = c/d ⇒ (a+b)/(a−b) = (c+d)/(c−d)."),
])

# ───────────────────────── PARTNERSHIP ─────────────────────────
chapter("Partnership", "partnership", "partnership", [
    P("pship-sub-time-capital", "Capital × time with changes mid-year", [R(r"after \d+ months|withdr|left|joined|months")],
      d="Partners join/withdraw; profit ∝ capital × months.", a="Sum capital × months per partner."),
    P("pship-sub-basic", "Profit sharing basic", EVERYTHING, d="Profit split in the ratio of investments.", a="Share ∝ investment when time is equal."),
])

# ───────────────────────── MIXTURE & ALLIGATION ─────────────────────────
chapter("Mixture & Alligation", "mixture-alligation", "alligation", [
    P("mix-sub-replacement", "Repeated replacement", [R(r"replaced|drawn|taken out|removed|withdrawn")],
      d="x litres removed and replaced repeatedly.", a="Remaining pure = initial × (1 − x/V)ⁿ."),
    P("mix-sub-two-vessels", "Mixing two/three vessels in ratios", [R(r"vessel|container|jar|can|two mixtures|bottles")],
      d="Mix vessels with different ratios; find resulting ratio.", a="Convert each component to a fraction of its vessel and add."),
    P("mix-sub-add-to-ratio", "Add water/milk to change ratio", [R(r"water|milk|added|add")],
      d="How much water to add to change a ratio.", a="Keep the unchanged component constant and scale."),
    P("mix-sub-price-alligation", "Alligation of prices (₹/kg)", [R(r"₹|rs|price|per kg|cost|sold")],
      d="Mix two qualities at different prices.", a="Alligation: (d − m) : (m − c)."),
    P("mix-sub-mean-alligation", "Alligation of averages / percentages", EVERYTHING, d="Mean values of two groups.", a="Same alligation cross on the averages."),
])

# ───────────────────────── AVERAGE ─────────────────────────
chapter("Average", "average", "average", [
    P("avg-sub-wrong-value", "Wrong value corrected", [R(r"wrongly|mistake|by mistake|incorrect|misread|instead of")],
      d="A value recorded wrongly changes the average.", a="New avg = old ± (correct − wrong)/n."),
    P("avg-sub-replacement", "Replacement / new member", [R(r"replaced|new (?:man|person|player|student|member)|joins|joined|left|leaves|included|excluded|added|removed")],
      d="A person joins/leaves/replaces someone and the average changes.", a="New value = old value ± n × change in average."),
    P("avg-sub-consecutive", "Average of consecutive numbers / series", [R(r"consecutive|first \d+|natural numbers|odd numbers|even numbers|multiples")],
      d="Average of consecutive / first n numbers.", a="Average of an AP = (first + last)/2."),
    P("avg-sub-batting-runs", "Batting & bowling averages", [R(r"runs?|innings|wicket|cricket|batsman|bowler")],
      d="Runs needed in the next innings to raise the average.", a="Required = new avg × (n + 1) − old total."),
    P("avg-sub-groups", "Combined average of groups", [R(r"group|section|class|boys|girls|men|women|teachers|combined|whole|overall")],
      d="Weighted average of groups.", a="Combined = Σ(nᵢ·aᵢ)/Σnᵢ, or alligation."),
    P("avg-sub-middle-overlap", "First/last n and the middle value", [R(r"first \w+|last \w+|middle|\d+th|common")],
      d="Average of first k and last k of n numbers; find the overlap value.", a="Overlap = (sum of parts) − (total sum)."),
    P("avg-sub-age-weight", "Average age / weight / temperature", [R(r"age|weight|temperature|kg|days?")],
      d="Average of ages, weights or daily temperatures.", a="Work with totals; ages shift by the elapsed years per person."),
    P("avg-sub-basic", "Direct average", EVERYTHING, d="Plain average computation.", a="Average = total/count; use deviations from an assumed mean."),
])

# ───────────────────────── AGES ─────────────────────────
chapter("Problems on Ages", "problems-on-ages", "ages", [
    P("age-sub-ratio-time", "Ratio of ages now and after/before", [R(r"ratio|:\s*\d")],
      d="Present ratio and ratio after/before t years.", a="Age difference is constant; equate ratio units."),
    P("age-sub-sum-average", "Sum / average of family ages", [R(r"sum|total|average|family")],
      d="Total or average of several ages.", a="Each person ages by t years: total rises by n·t."),
    P("age-sub-times", "Times as old (n times)", [R(r"times|twice|thrice|double|half")],
      d="A is n times as old as B.", a="Translate to linear equations in one variable."),
    P("age-sub-other", "Other age problems", EVERYTHING, d="Remaining age statements.", a="Choose the present age of the youngest as x."),
])

# ───────────────────────── TIME & WORK ─────────────────────────
chapter("Time & Work", "time-work", "tw-efficiency", [
    P("tw-sub-wages", "Wages shared by work done", [R(r"wage|paid|payment|₹|rs\.?|earn|amount")],
      d="Split payment in the ratio of work done.", a="Share ∝ efficiency × days worked."),
    P("tw-sub-mdh", "Men–days–hours (chain rule)", [R(r"men|women|boys|workers|labou?r|persons|hours? (?:a|per) day|children")],
      d="Groups of workers with hours/day.", a="M₁D₁H₁/W₁ = M₂D₂H₂/W₂; convert men/women to efficiency units."),
    P("tw-sub-alternate", "Working on alternate days / in turns", [R(r"alternate|turn|by turns|one after|each day alternately")],
      d="Workers alternate days.", a="Work per cycle = sum of efficiencies; handle the last partial cycle."),
    P("tw-sub-leave-join", "Someone leaves or joins midway", [R(r"left|leaves|joined|joins|after \d+ days|before completion|quit")],
      d="A works for some days, then B finishes.", a="Total work − work done = remaining; divide by the remaining efficiency."),
    P("tw-sub-efficiency-ratio", "Efficiency comparison (x% more efficient)", [R(r"efficient|times as (?:fast|good)|faster|twice as|half as|% more")],
      d="A is x% more efficient than B.", a="Efficiency ratio is the inverse of the time ratio."),
    P("tw-sub-together", "Working together / individual time", EVERYTHING, d="Combine rates of several workers.", a="Total work = LCM of times; add efficiencies."),
])

# ───────────────────────── PIPES ─────────────────────────
chapter("Pipes & Cisterns", "pipes-cisterns", "pipes", [
    P("pipe-sub-leak", "Leak / emptying pipe", [R(r"leak|empt|outlet|waste|drain")],
      d="Filling with an outlet or leak.", a="Outlet efficiency is negative; net = inlet − outlet."),
    P("pipe-sub-sequence", "Pipes opened/closed at different times", [R(r"closed|turned off|after \d+|alternate|opened .{0,30}after|then")],
      d="Pipes switched on/off in sequence.", a="Track work done in each phase; LCM capacity helps."),
    P("pipe-sub-together", "Pipes filling together", EVERYTHING, d="Several inlets together.", a="Capacity = LCM of times; add efficiencies."),
])

# ───────────────────────── TSD ─────────────────────────
chapter("Time, Speed & Distance", "time-speed-distance", "tsd-avg-speed", [
    P("tsd-sub-train-train", "Two trains crossing each other", [R(r"two trains|other train|another train|trains? .{0,40}(?:opposite|same) direction|cross each other")],
      d="Two trains crossing in same/opposite directions.", a="Time = (L₁ + L₂)/relative speed."),
    P("tsd-sub-train-object", "Train crossing pole/platform/man/bridge", [R(r"train")],
      d="Train passing a pole, man, platform or bridge.", a="Distance = train length (+ platform); convert km/h × 5/18."),
    P("tsd-sub-race", "Races & circular tracks", [R(r"race|beats|start of|lead|circular|track|lap|round")],
      d="A beats B by x m; meeting on a circular track.", a="Same time → distance ratio = speed ratio; first meeting on a circle = L/relative speed."),
    P("tsd-sub-late-early", "Late / early arrival", [R(r"late|early|earlier|reaches? .{0,30}(?:minutes|min) (?:late|early)|on time|usual")],
      d="Changing speed makes one late/early.", a="D = S₁S₂/(S₂ − S₁) × time difference."),
    P("tsd-sub-meet-chase", "Meeting / overtaking (relative motion)", [R(r"meet|overtake|catch|chase|thief|police|towards each other|start(?:ed)? from .{0,40}(?:same|opposite)|relative")],
      d="Two movers towards each other or chasing.", a="Toward: speeds add; chase: subtract; gap/relative speed."),
    P("tsd-sub-average-speed", "Average speed", [R(r"average speed")],
      d="Average speed over parts.", a="Equal distances: 2xy/(x + y); otherwise total distance ÷ total time."),
    P("tsd-sub-stoppage", "Stoppage time", [R(r"stop|stoppage|halt")],
      d="Speed with/without stoppages.", a="Stoppage per hour = (difference of speeds)/speed without stops × 60 min."),
    P("tsd-sub-ratio-parts", "Speed–time ratios & journey in parts", [R(r"ratio|part|first|remaining|rest of|by (?:car|bus|cycle|bike|foot)|walk")],
      d="Journey split across modes or speed ratios.", a="Speed ∝ 1/time for fixed distance."),
    P("tsd-sub-basic", "Direct speed–time–distance", EVERYTHING, d="D = S × T computations.", a="Convert units first: km/h × 5/18 = m/s."),
])

# ───────────────────────── BOATS ─────────────────────────
chapter("Boats & Streams", "boats-streams", "boats", [
    P("boat-sub-round-trip", "Round trip time / distance", [R(r"(?:go|goes|went) .{0,60}(?:come|comes|return)|back|round trip|and returns?|to and fro")],
      d="Up and back the same distance in total time T.", a="T = d/(b + s) + d/(b − s)."),
    P("boat-sub-time-ratio", "Upstream time is k × downstream time", [R(r"times|twice|thrice|ratio|double")],
      d="Ratio of upstream to downstream time.", a="(b + s)/(b − s) = t_up/t_down."),
    P("boat-sub-speeds", "Find boat / stream speed", EVERYTHING, d="Given distances and times, find b and s.", a="b = (D + U)/2; s = (D − U)/2."),
])

# ───────────────────────── ALGEBRA ─────────────────────────
X1 = r"(?:\(1\)/\(\s*[a-z√]|1/[a-z√]|frac1[a-z√]|frac\{?1\}?\{?[a-z√])"
chapter("Algebra", "algebra", "alg-identities", [
    P("alg-sub-linear-word", "Linear equations from word problems",
      [R(r"marbles|toffees|students|tickets|chairs|pens|pencils|books|coins|notes|rupees|₹|apples|animals|legs|heads|people|persons|girls|boys|man|men|son|father|years|age")],
      none=[R(r"x\s*\+\s*" + X1)], d="Statements translated into two linear equations.", a="Name the unknowns, write one equation per statement and eliminate."),
    P("alg-sub-graph-lines", "Lines, graphs & consistency of linear equations",
      [R(r"parallel|coincid|infinitely many|no solution|unique solution|consistent|inconsistent|graph|intersect|x-axis|y-axis|slope|lines?\b")],
      d="Parallel/coincident lines, number of solutions, where a line meets the axes.", a="a₁/a₂ = b₁/b₂ ≠ c₁/c₂ → parallel (no solution); all equal → infinitely many."),
    P("alg-sub-linear-system", "Simultaneous linear equations (2–3 variables)",
      [R(r"equations?|satisfy|simultaneous|system|solve")], [R(r"=[^=]+=")],
      none=[R(r"[²³⁴]")], d="Solve two or three linear equations together.", a="Eliminate one variable at a time; add/subtract equations to get x + y + z quickly."),
    P("alg-sub-x-power-high", "x + 1/x = 2 or special values (x = 1, cube roots of unity)",
      [R(r"[⁵⁶⁷⁸⁹][⁰¹²³⁴⁵⁶⁷⁸⁹]|x[²³]?\s*\+\s*x\s*\+\s*1\s*=\s*0|\^\{?\d{2,}")],
      d="High powers like x⁵⁷ + 1/x⁵⁷ when x + 1/x = 2 or x² + x + 1 = 0.", a="x + 1/x = 2 ⇒ x = 1; x² + x + 1 = 0 ⇒ x³ = 1, reduce exponents mod 3."),
    P("alg-sub-x-plus-1-over-x", "x + 1/x = k type (powers of x ± 1/x)",
      [R(r"[a-z]\s*[+−-]\s*" + X1), R(r"[a-z][²³⁴]\s*[+−-]\s*" + X1)],
      d="Given x ± 1/x, find x² ± 1/x², x³ ± 1/x³, x⁴ …", a="x² + 1/x² = k² − 2; x³ + 1/x³ = k³ − 3k; x − 1/x from √(k² − 4)."),
    P("alg-sub-abc-zero", "a + b + c = 0 and a³ + b³ + c³ − 3abc",
      [R(r"[a-z]\s*\+\s*[a-z]\s*\+\s*[a-z]\s*=\s*0|[a-z]³\s*\+\s*[a-z]³\s*\+\s*[a-z]³|3abc|3xyz|ab\s*\+\s*bc\s*\+\s*ca|xy\s*\+\s*yz\s*\+\s*zx|[a-z]²\s*\+\s*[a-z]²\s*\+\s*[a-z]²")],
      d="Three-variable symmetric identities.", a="a³+b³+c³−3abc = (a+b+c)(a²+b²+c²−ab−bc−ca); if a+b+c = 0 then a³+b³+c³ = 3abc."),
    P("alg-sub-sum-product", "Given a + b (or a − b) and ab → find powers",
      [R(r"[a-z]\s*[+−-]\s*[a-z]\s*=\s*-?[\d√(]"), R(r"[a-z]\s*[+−-]\s*\d?[a-z]\s*=")], [R(r"[a-z]{2}\s*=|[a-z]\s*[a-z]\s*=|product")],
      d="From a ± b and ab find a² + b², a³ ± b³, a⁴ + b⁴.", a="a² + b² = (a+b)² − 2ab; a³ + b³ = (a+b)³ − 3ab(a+b)."),
    P("alg-sub-cubic-factor", "Factorisation & division (a³ ± b³)/(a ± b), polynomial coefficients",
      [R(r"factor|divid|÷|coefficient|expansion|remainder|polynomial|= \(?[a-z]x²|ax²\s*\+\s*bx|a[x]?²\s*\+\s*b")],
      d="Divide a sum of cubes, find coefficients A, B, C, factors.", a="a³ ± b³ = (a ± b)(a² ∓ ab + b²); compare coefficients."),
    P("alg-sub-numeric-identity", "Numeric identity evaluation (e.g. 428³ + 348³ over …)",
      [R(r"\([\d.]+\)[²³]\s*[+−-]\s*\([\d.]+\)[²³]|\d{2,}\s*(?:times|×)\s*\d{2,}|\d{2,}[²³]\s*[+−-]\s*\d{2,}[²³]|[\d.]+\s*×\s*[\d.]+\s*×\s*[\d.]+")],
      d="Large numbers arranged in a known identity.", a="Spot (a³ + b³)/(a² − ab + b²) = a + b and similar."),
    P("alg-sub-surd-substitution", "Substitution with surds (x = √a + √b)",
      [R(r"[a-z]\s*=\s*\d*\s*[+−-]?\s*√|[a-z]\s*=\s*\(?\d*√|√\s*\d+\s*[+−-]\s*√")],
      d="x = 2 + √3 → find x² + 1/x² etc.", a="Compute 1/x by rationalising first (x = 2 + √3 ⇒ 1/x = 2 − √3)."),
    P("alg-sub-quadratic", "Quadratic equations & roots", [R(r"roots?|quadratic|zeroes|zeros|x²\s*[+−-]\s*\d*x\s*[+−-]\s*\d+\s*=\s*0|discriminant")],
      d="Roots, sum/product of roots, nature of roots.", a="Sum = −b/a; product = c/a; D = b² − 4ac."),
    P("alg-sub-squares-sum-zero", "Sum of squares = 0 / min-max of expressions",
      [R(r"=\s*0|minimum|maximum|least value|greatest value")],
      d="(x−a)² + (y−b)² = 0 forces values; min/max of quadratic expressions.", a="Each square must be zero; complete the square for min/max."),
    P("alg-sub-expression-value", "Evaluate / simplify expressions", EVERYTHING,
      d="Substitute values or simplify algebraic fractions.", a="Simplify before substituting; try a convenient value test."),
])

# ───────────────────────── TRIGONOMETRY ─────────────────────────
chapter("Trigonometry", "trigonometry", "trig-identities", [
    P("trig-sub-right-triangle", "Ratios from a right triangle / given one ratio",
      [R(r"right[- ]angled?|\bif (?:sin|cos|tan|cot|sec|cosec|csc)\s*[a-zθα]*\s*=\s*\(?\d|\bif (?:sin|cos|tan|cot|sec|cosec)\s*θ\s*=\s*\(?[a-z0-9√]")],
      none=[R(r"[+−-]\s*(?:sin|cos|tan|cot|sec|cosec)[^=]*=")],
      d="Given one ratio (sin θ = 12/13) or a right triangle, find others.", a="Draw the triangle, use a Pythagorean triplet, read off the ratio."),
    P("trig-sub-complementary", "Complementary angles (sin x = cos y, θ-relations)",
      [R(r"(?:sin|cos|tan|cot|sec|cosec)\s*\(?\d*\s*[a-zθ]\s*[+−-]\s*\d+°?\)?\s*=\s*(?:sin|cos|tan|cot|sec|cosec)|(?:sin|cos|tan|cot|sec|cosec)\s*\d+[a-zθ]\s*=\s*(?:sin|cos|tan|cot|sec|cosec)"),
       R(r"(?:sin|cos|tan|cot|sec|cosec)[²⁴]?\s*\(?(?!30[^0-9]|45[^0-9]|60[^0-9]|90[^0-9]|0[^0-9])\d{1,2}\s*(?:°|º|\^?circ|\^o|degrees?).{0,80}?(?:sin|cos|tan|cot|sec|cosec)[²⁴]?\s*\(?(?!30[^0-9]|45[^0-9]|60[^0-9]|90[^0-9]|0[^0-9])\d{1,2}\s*(?:°|º|\^?circ|\^o|degrees?)"), R(r"90\s*(?:°|º|\^?circ|\^o|degrees?)\s*[−-]|\(90")],
      d="Products/sums of ratios of complementary angles; solve sin A = cos B.", a="sin θ = cos(90° − θ), tan θ·tan(90° − θ) = 1; if sin A = cos B then A + B = 90°."),
    P("trig-sub-max-min", "Maximum / minimum value", [R(r"maximum|minimum|greatest value|least value|max|min")],
      d="Max/min of a sin θ + b cos θ, sin²θ + cosec²θ etc.", a="a sin θ + b cos θ ∈ [−√(a²+b²), √(a²+b²)]; AM ≥ GM for x + 1/x types."),
    P("trig-sub-compound-angle", "Compound / multiple angles & large angles",
      [R(r"\((?:a|x|θ|α)\s*[+−-]\s*(?:b|y|β)\)|(?:sin|cos|tan|cot|sec|cosec)[²³]?\s*\(?[23]\s*(?:[a-zθα]|theta)|\d{3,}\s*(?:°|º|\^?circ|\^o|degrees?)")],
      d="sin(A + B), cos 2A, sin 600°, tan(A + B) = √3.", a="Reduce large angles mod 360°, use ASTC signs; standard compound-angle formulas."),
    P("trig-sub-standard-values", "Standard angle values (30°, 45°, 60° …)",
      [R(r"(?:sin|cos|tan|cot|sec|cosec)[²³]?\s*\(?(?:30|45|60|90|0|15|75|18|36|54|72)\s*(?:°|º|\^?circ|\^o|degrees?)")], none=[R(r"θ|theta|[a-z]\s*=")],
      d="Evaluate expressions of standard angle values.", a="Memorise the table; sin 18° = (√5 − 1)/4."),
    P("trig-sub-given-sum", "Given sinθ ± cosθ / secθ ± tanθ = k",
      [R(r"(?:sin|cos|tan|cot|sec|cosec)\s*[a-zθα]*\s*[+−-]\s*(?:sin|cos|tan|cot|sec|cosec)\s*[a-zθα]*\s*=")],
      d="From a given sum/difference, find another expression.", a="sec θ + tan θ = k ⇒ sec θ − tan θ = 1/k; square sinθ ± cosθ to get 2 sinθ cosθ."),
    P("trig-sub-eliminate", "Eliminate θ (x = a sec θ, y = b tan θ …)",
      [R(r"[a-z]\s*=\s*\d*\s*(?:sin|cos|tan|cot|sec|cosec)|\d+[a-z]\s*=\s*(?:sin|cos|tan|sec)|(?:sin|cos|tan|sec)\s*[a-zθ]*\s*[+−-]\s*\w+\s*(?:sin|cos|tan|sec)\s*[a-zθ]*\s*=\s*[a-z\d]")],
      d="Express a relation free of θ.", a="Isolate the ratios and use sin² + cos² = 1 / sec² − tan² = 1."),
    P("trig-sub-solve-angle", "Solve for θ / find the angle", [R(r"value of [θα]|find [θα]|θ is equal|then θ|value of a and b|values of a and b|acute angle|then [a-z] is")],
      d="Find θ satisfying an equation.", a="Reduce to a single ratio and compare with standard values."),
    P("trig-sub-identity-simplify", "Identity simplification", EVERYTHING,
      d="Simplify expressions using identities.", a="Convert to sin/cos; use Pythagorean identities; check with θ = 45°."),
])

# ───────────────────────── HEIGHTS & DISTANCES ─────────────────────────
chapter("Heights & Distances", "heights-distances", None, [
    P("hd-sub-two-angles-move", "Observer moves: two angles of elevation", [R(r"walks?|moves?|towards|approach|away|changes? to|becomes|from (?:two|2) points|another point|two points|from a point .{0,80}from another")],
      d="Angle changes from α to β as the observer moves d.", a="h = d·tanα·tanβ/(tanβ − tanα); 30°→60° gives h = d√3/2."),
    P("hd-sub-depression-ships", "Angles of depression (ships, cars)", [R(r"depression")],
      d="From a tower/lighthouse, angles of depression of objects.", a="Depression from the top = elevation from the object; distances add or subtract by side."),
    P("hd-sub-two-towers", "Two buildings / pole and tower", [R(r"two (?:poles|towers|buildings|pillars)|another (?:pole|tower|building)|top of (?:a|the) (?:building|pole|tower) .{0,60}(?:top|foot) of")],
      d="Elevation from the top/foot of one structure to another.", a="Draw a horizontal from the lower top; split the taller height into two parts."),
    P("hd-sub-shadow", "Shadow & sun's elevation", [R(r"shadow|sun")],
      d="Length of shadow vs height.", a="tan(elevation) = height/shadow."),
    P("hd-sub-ladder-kite", "Ladder, kite, wire, ramp (single triangle)", [R(r"ladder|kite|string|wire|rope|ramp|slant|rests|leans|inclin")],
      d="One right triangle: ladder against a wall, kite string, guy wire.", a="Pick sin/cos/tan by which two sides are involved."),
    P("hd-sub-single-angle", "Single angle of elevation", EVERYTHING, d="One angle, one distance → height.", a="h = d·tan θ."),
], parent_new=("hd-core", "Heights & distances", "Angles of elevation/depression on right triangles.", "Draw the figure, mark the right angles and use tan for height/distance."))

# ───────────────────────── GEOMETRY ─────────────────────────
GEO_TRI = r"triangle|δ|∆|△|delta"
chapter("Geometry", "geometry", "geo-triangles", [
    P("geo-sub-coordinate", "Coordinate geometry in Geometry", [R(r"\(\s*-?\d+\s*,\s*-?\d+\s*\)|y\s*=\s*-?\d*\s*[mx]|x-axis|y-axis|coordinates|slope|origin")],
      d="Points, lines, slopes inside Geometry papers.", a="Section formula, distance formula, slope = Δy/Δx."),
    P("geo-sub-tangent-secant", "Tangent–secant & external point", [R(r"secant|tangents? .{0,80}(?:from|external|outside)|(?:from|external) point .{0,60}tangent|tangent segment|direct common|transverse common|common tangent")],
      d="Tangent length from an external point, tangent-secant theorem, common tangents.", a="PT² = PA·PB; direct common tangent √(d² − (r₁ − r₂)²), transverse √(d² − (r₁ + r₂)²)."),
    P("geo-sub-chord-distance", "Chord length & distance from centre", [R(r"chord")], [R(r"distance|radius|length|centre|center|apart|parallel|common chord")],
      none=[R(r"∠|angle")], d="Perpendicular from centre bisects the chord; parallel chords; common chord.", a="(half-chord)² + d² = r²."),
    P("geo-sub-circle-angles", "Angles in a circle & cyclic quadrilateral", [R(r"circle|cyclic|chord|arc|diameter|tangent|semicircle")],
      d="Angle at centre/circumference, same segment, alternate segment, cyclic quadrilateral.", a="Angle at centre = 2 × angle at circumference; opposite angles of a cyclic quad sum to 180°."),
    P("geo-sub-centres", "Triangle centres (incentre, centroid, orthocentre, circumcentre)",
      [R(r"incentre|incenter|centroid|orthocentre|orthocenter|circumcentre|circumcenter|bisectors of ∠b and ∠c|bisectors .{0,30}meet|medians?|altitudes? .{0,30}meet")],
      d="Angles at triangle centres, median properties.", a="∠BIC = 90° + A/2; ∠BOC = 2A; ∠BHC = 180° − A; centroid divides median 2:1."),
    P("geo-sub-angle-bisector", "Angle-bisector theorem & internal division", [R(r"bisector|bisects")],
      d="Bisector divides the opposite side in the ratio of adjacent sides.", a="BD/DC = AB/AC; external bisector divides externally."),
    P("geo-sub-similarity-bpt", "Similar triangles, BPT & area ratios", [R(r"similar|∼|~|\|\||parallel to|bpt|thales|ratio of (?:the )?areas?|area of .{0,30}to .{0,30}area")],
      d="Similar triangles, basic proportionality, ratio of areas.", a="Area ratio = (side ratio)²; DE ∥ BC ⇒ AD/DB = AE/EC."),
    P("geo-sub-congruence", "Congruence criteria", [R(r"congruen|cong|≅|sss|sas|asa|rhs")],
      d="Identify corresponding parts and criteria.", a="Match vertices in the stated order."),
    P("geo-sub-pythagoras-sides", "Pythagoras, sides & triangle inequality", [R(r"right[- ]angled|hypotenuse|pythag|obtuse|acute|sides? of a triangle|can be the sides|perpendicular from|altitude|≥|>")],
      d="Right-angle relations, Apollonius, nature of triangle from sides.", a="a² + b² vs c² decides acute/right/obtuse; sum of two sides > third."),
    P("geo-sub-polygons", "Polygons & quadrilaterals (angles, diagonals)", [R(r"polygon|pentagon|hexagon|octagon|decagon|sides|interior angle|exterior angle|diagonals|parallelogram|rhombus|trapezium|rectangle|square|quadrilateral|kite")],
      d="Interior/exterior angles, diagonals, quadrilateral properties.", a="Each exterior angle = 360°/n; diagonals = n(n − 3)/2."),
    P("geo-sub-lines-angles", "Lines, parallel lines & angles", [R(r"parallel lines|transversal|vertically opposite|complement|supplement|linear pair|reflex|angles? .{0,20}(?:measure|equal)|line")],
      d="Angles formed by lines and transversals.", a="Alternate angles equal; co-interior angles sum to 180°."),
    P("geo-sub-triangle-angles", "Angles of a triangle (exterior angle etc.)", [R(GEO_TRI + r"|∠")],
      d="Angle sum, exterior angle, isosceles base angles.", a="Exterior angle = sum of the opposite interior angles."),
    P("geo-sub-mensuration-in-geo", "Areas & lengths inside Geometry", EVERYTHING, d="Area/length computations filed under Geometry.", a="Use the standard area formulas."),
])

# ───────────────────────── MENSURATION 2D ─────────────────────────
SOLID = r"volume|surface area|cylinder|cone|sphere|hemisphere|cuboid|cube\b|cubical|cuboidal|prism|pyramid|frustum|tetrahedron|melt|recast|litre|liter|cm³|m³|cubic"
chapter("Mensuration 2D", "mensuration-2d", "mens-2d", [
    P("m2-sub-path-border", "Paths, borders & cost of fencing/flooring", [R(r"path|border|verandah|fenc|flooring|tiles?|carpet|cost of|paint|plaster|lawn|garden|field|park|room|wall|cultivat")],
      none=[R(SOLID)], d="Path around/inside a rectangle, cost per m².", a="Path area = outer − inner; two crossing roads: w(l + b − w)."),
    P("m2-sub-sector-arc", "Sector, arc & segment", [R(r"sector|arc|segment|minute hand|clock|pendulum")], none=[R(SOLID)],
      d="Arc length, sector area, area swept by a hand.", a="Arc = (θ/360)·2πr; sector = (θ/360)·πr²."),
    P("m2-sub-circle-wheel", "Circle, ring & wheel revolutions", [R(r"wheel|revolution|ring|circumference|annul|concentric|circular")], none=[R(SOLID)],
      d="Circumference, revolutions, circular rings.", a="Distance = revolutions × 2πr; ring area = π(R² − r²)."),
    P("m2-sub-inscribed", "Inscribed / circumscribed figures", [R(r"inscribed|circumscrib|incircle|circumcircle|in-?radius|circum-?radius|inside a (?:circle|square)")], none=[R(SOLID)],
      d="Circle in a triangle/square and vice versa.", a="Equilateral: R = a/√3, r = a/(2√3); r = Area/s."),
    P("m2-sub-triangle-area", "Triangle area (Heron, equilateral, isosceles)", [R(GEO_TRI + r"|heron|equilateral|isosceles|scalene")], none=[R(SOLID)],
      d="Triangle area from sides or special shapes.", a="Heron: √(s(s−a)(s−b)(s−c)); equilateral √3a²/4."),
    P("m2-sub-quadrilateral", "Rectangles, squares, rhombus, trapezium, parallelogram",
      [R(r"rectang|square|rhombus|trapez|parallelogram|quadrilateral|diagonal")], none=[R(SOLID)],
      d="Area/perimeter/diagonals of quadrilaterals.", a="Rhombus area = d₁d₂/2; trapezium = (a + b)h/2."),
    P("m2-sub-change-percent", "% change in area/perimeter", [R(r"%|percent")], none=[R(SOLID)],
      d="Dimensions change by %, find % change in area.", a="Successive % formula on the dimensions."),
    P("m2-sub-polygon-other", "Hexagon, polygons & composite figures", [R(r"hexagon|polygon|octagon|shaded|figure|composite|semicircle|circle")], none=[R(SOLID)],
      d="Regular polygons, composite or shaded areas.", a="Hexagon = 6 × equilateral triangle = (3√3/2)a²."),
    P("m2-sub-other-2d", "Other plane mensuration", [R(r"^")], none=[R(SOLID)], d="Remaining 2D items.", a="Use the formula bank."),
])

# ───────────────────────── MENSURATION 3D ─────────────────────────
MIS = ["mensuration-2d", "geometry"]
chapter("Mensuration 3D", "mensuration-3d", "mens-3d", [
    P("m3-sub-melt-recast", "Melting & recasting (volume conserved)", [R(r"melt|recast|re-?cast|lead shots|can be (?:obtained|made) from|made into|moulded|formed into|converted into|drawn into a wire")], also=MIS,
      d="Solids melted into other solids; number of balls, wire length.", a="Volume before = volume after; count = big volume ÷ small volume."),
    P("m3-sub-water-level", "Water rise / filling & flow", [R(r"water level|rise|raised|immers|dropped|submerg|flow|pipe|tank|filled|poured|litre|liter|capacity|hold")], [R(SOLID + r"|tank|vessel|container|reservoir")], also=MIS,
      d="Level rise when a solid is immersed; filling time through a pipe.", a="Volume displaced = base area × rise; flow = area × speed × time."),
    P("m3-sub-frustum-cut", "Frustum & cut solids", [R(r"frustum|cut|parallel to the base|plane|bucket")], [R(SOLID)], also=MIS,
      d="Cone cut by a plane, bucket volumes.", a="V = (πh/3)(R² + r² + Rr); small cone similar to big."),
    P("m3-sub-hollow-shell", "Hollow solids, pipes & shells", [R(r"hollow|thickness|inner|outer|internal|external|shell|tube|pipe")], [R(SOLID)], also=MIS,
      d="Hollow cylinders/spheres, metal used.", a="Metal volume = outer − inner."),
    P("m3-sub-percent-change", "% change in volume/surface", [R(r"%|percent|doubled|tripled|halved|increased|decreased|ratio")], [R(SOLID)], also=MIS,
      d="Radius/height scaled → % change in volume or surface; ratios of solids.", a="Volume scales as k³, surface as k² for similar solids."),
    P("m3-sub-sphere-hemisphere", "Sphere & hemisphere", [R(r"sphere|hemisphere|ball|globe|bowl|dome")], also=MIS,
      d="Volume/surface of spheres and hemispheres.", a="V = 4πr³/3; TSA(hemisphere) = 3πr²."),
    P("m3-sub-cone", "Cone", [R(r"cone|conical|tent")], also=MIS, d="Cone volume, slant height, CSA.", a="l = √(r² + h²); CSA = πrl; V = πr²h/3."),
    P("m3-sub-cylinder", "Cylinder", [R(r"cylind|roller|well|drum|pillar")], also=MIS, d="Cylinder volume/CSA/TSA.", a="V = πr²h; CSA = 2πrh."),
    P("m3-sub-cube-cuboid", "Cube & cuboid", [R(r"cube|cuboid|cubical|cuboidal|box|brick|room|hall|walls|ceiling|block")], also=MIS,
      d="Volume, surface, diagonal of cubes/cuboids.", a="Diagonal = √(l² + b² + h²); TSA = 2(lb + bh + hl)."),
    P("m3-sub-prism-pyramid", "Prism, pyramid & tetrahedron", [R(r"prism|pyramid|tetrahedron")], also=MIS,
      d="Right prisms and pyramids.", a="Prism V = base area × h; pyramid V = base area × h/3."),
    P("m3-sub-other-3d", "Other 3D", [R(r"volume|surface area|cm³|m³|cubic")], also=MIS, d="Remaining solid mensuration.", a="Identify the solid and apply its formula."),
])

# ───────────────────────── COORDINATE GEOMETRY ─────────────────────────
chapter("Coordinate Geometry", "coordinate-geometry", None, [
    P("coord-sub-all", "Coordinate geometry (section, distance, slope, area)", EVERYTHING,
      d="Section formula, distance, slope, triangle area with coordinates.", a="Area = ½|x₁(y₂−y₃) + x₂(y₃−y₁) + x₃(y₁−y₂)|."),
], parent_new=("coord-core", "Coordinate geometry", "Points and lines on the Cartesian plane.", "Use section, distance and slope formulas."))

# ───────────────────────── DATA INTERPRETATION ─────────────────────────
chapter("Data Interpretation", "data-interpretation", None, [
    P("di-sub-pie", "Pie chart", [R(r"pie[- ]?chart|pie diagram|sector|degree|central angle")],
      d="Percent/degree pie charts.", a="Value = total × angle/360 (or × %/100); compare sectors directly as ratios."),
    P("di-sub-line", "Line graph", [R(r"line[- ]?graph|line chart")],
      d="Trends over years from a line graph.", a="Read values once into a mini table; % change = (new − old)/old."),
    P("di-sub-bar", "Bar graph", [R(r"bar[- ]?(?:graph|chart|diagram)|histogram|column chart")],
      d="Simple/multiple/stacked bar graphs.", a="Note the scale; for stacked bars subtract the lower segment."),
    P("di-sub-frequency", "Frequency / cumulative-frequency table", [R(r"less than \d+|more than \d+|frequency|class interval|cumulative|\d+\s*-\s*\d+\s+\d+\s+\d+\s*-\s*\d+")],
      d="Grouped data tables (less than / more than).", a="Convert cumulative counts to class frequencies by subtraction."),
    P("di-sub-table", "Table DI", [R(r"table|\*\*|<td|following data|given data")],
      d="Tabular data: totals, averages, ratios, % change.", a="Work with ratios before multiplying; approximate when options are far apart."),
    P("di-sub-figure-other", "Graph / chart (type not stated)", [R(r"graph|chart|figure|diagram|!\[")],
      d="Image-based DI where the chart type is not named in text.", a="Identify the chart first, then extract only the values needed."),
    P("di-sub-followup", "Follow-up question on a shared data set", EVERYTHING,
      d="Second/third question from the same table or chart (data not repeated).", a="Re-use the values you extracted in the first question."),
], parent_new=("di-core", "Data interpretation", "Tables, bar/line/pie charts and frequency data.", "Extract only needed values; compute with ratios and approximations."))

# ───────────────────────── STATISTICS ─────────────────────────
chapter("Statistics", "statistics", "stats-central", [
    P("stat-sub-histogram", "Histogram / ogive reading", [R(r"histogram|ogive|frequency polygon")],
      d="Read counts from a histogram.", a="Bar height = frequency of the class; add adjacent bars as asked."),
    P("stat-sub-grouped", "Mean/median/mode of grouped data", [R(r"class interval|frequency|\d+\s*-\s*\d+\s+\d+")],
      d="Median/mode formula on a frequency table.", a="Median = l + ((n/2 − cf)/f)·h; Mode = l + ((f₁ − f₀)/(2f₁ − f₀ − f₂))·h."),
    P("stat-sub-dispersion", "Range, variance & standard deviation", [R(r"range|variance|standard deviation|deviation|dispersion|quartile")],
      d="Spread measures.", a="σ² = Σx²/n − (x̄)²; adding a constant leaves σ unchanged."),
    P("stat-sub-ungrouped", "Mean/median/mode of raw data", EVERYTHING,
      d="Central tendency of a list of numbers.", a="Sort first for the median; mode = most frequent; empirical: Mode = 3 Median − 2 Mean."),
])

# ───────────────────────── PROBABILITY ─────────────────────────
chapter("Probability", "probability", None, [
    P("prob-sub-independent", "Independent events (solve / hit target / truth)", [R(r"solv|hit|target|truth|speak|contradict|independent|exactly one|at least one|shots?")],
      d="A, B, C act independently; probability at least one / exactly one.", a="P(at least one) = 1 − Π(1 − pᵢ); exactly one = Σ pᵢΠ(1 − pⱼ)."),
    P("prob-sub-cards-dice-coins", "Cards, dice, coins & balls", [R(r"card|dice|die|coin|ball|marble|bag|jar|urn")],
      d="Classical probability with standard objects.", a="Count favourable/total; with/without replacement changes the denominator."),
    P("prob-sub-set-algebra", "Set algebra P(A ∪ B), odds", [R(r"∪|∩|cup|cap|odds|mutually|p\(a")],
      d="Addition rule, odds for/against.", a="P(A ∪ B) = P(A) + P(B) − P(A ∩ B); odds against = (1 − p) : p."),
    P("prob-sub-numbers", "Numbers chosen at random", EVERYTHING, d="Divisibility-based selections.", a="Inclusion–exclusion on multiples."),
], parent_new=("prob-core", "Probability", "Classical probability, independent events and set algebra.", "Count carefully; use complements for 'at least'."))


def export(path: Path) -> None:
    path.write_text(json.dumps(CH, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    out = Path(__file__).resolve().parents[2] / "prisma" / "seed-data" / "math-subpatterns.json"
    export(out)
    print("chapters", len(CH), "patterns", sum(len(c["patterns"]) for c in CH), "->", out)
