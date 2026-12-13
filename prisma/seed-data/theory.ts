/* Minimum-sufficient theory. Curated (not extracted from the Kiran PDFs) —
   stored with origin "curated" and verified=false until you tick it in the app. */

const md = String.raw;
type K = "CONCEPT" | "FORMULA" | "RULE" | "SHORTCUT" | "FACT" | "EXCEPTION" | "MISTAKE" | "CONFUSABLE" | "VOCAB";
export type TheorySeed = {
  subject: "MATH" | "ENGLISH" | "GA" | "REASONING";
  chapter?: string;
  slug: string;
  kind: K;
  title: string;
  body: string;
  example?: string;
  recall?: string;
  tags?: string[];
  timeSensitive?: boolean;
};
const T = (t: TheorySeed) => t;

export const THEORY: TheorySeed[] = [
  // ─────────────── MATHS ───────────────
  T({ subject: "MATH", chapter: "Percentage", slug: "math-pct-fraction", kind: "SHORTCUT", title: "Percentage ↔ fraction table",
    recall: "Fraction for 12.5%, 16.66%, 14.28%, 11.11%, 9.09%?",
    body: md`| % | fraction | % | fraction |
|---|---|---|---|
| 50 | 1/2 | 12.5 | 1/8 |
| 33.33 | 1/3 | 11.11 | 1/9 |
| 25 | 1/4 | 10 | 1/10 |
| 20 | 1/5 | 9.09 | 1/11 |
| 16.66 | 1/6 | 8.33 | 1/12 |
| 14.28 | 1/7 | 6.25 | 1/16 |

Use fractions to turn % problems into ratio problems: +25% ⇒ 4 → 5.` }),
  T({ subject: "MATH", chapter: "Percentage", slug: "math-successive-percent", kind: "FORMULA", title: "Successive % change (net effect)",
    recall: "Net effect of a% then b%?",
    body: md`Net change $= a + b + \dfrac{ab}{100}$ (use negative signs for decreases).

* Two discounts $a, b$: net discount $= a + b - \dfrac{ab}{100}$.
* $+x\%$ then $-x\%$ ⇒ net $-\dfrac{x^2}{100}\%$.
* Three changes: apply the formula twice.`,
    example: md`Price +20%, sales −10% ⇒ revenue $20 - 10 - 2 = +8\%$.` }),
  T({ subject: "MATH", chapter: "Percentage", slug: "math-price-consumption", kind: "FORMULA", title: "Price–consumption to keep expenditure fixed",
    recall: "Price up r% ⇒ cut consumption by?",
    body: md`Expenditure $= P\times C$. For constant expenditure:

* price ↑ $r\%$ ⇒ consumption ↓ $\dfrac{r}{100+r}\times 100\%$
* price ↓ $r\%$ ⇒ consumption ↑ $\dfrac{r}{100-r}\times 100\%$` }),
  T({ subject: "MATH", chapter: "Profit, Loss & Discount", slug: "math-pl-core", kind: "FORMULA", title: "Profit, loss, marked price",
    recall: "Relation MP/CP with profit P% and discount D%?",
    body: md`* Profit% and loss% are on **CP**; discount% is on **MP**.
* $SP = CP\,\dfrac{100+P}{100}$, $SP = MP\,\dfrac{100-D}{100}$
* $\dfrac{MP}{CP} = \dfrac{100+P}{100-D}$
* Same SP, one at $x\%$ gain and the other at $x\%$ loss ⇒ overall **loss** of $\dfrac{x^2}{100}\%$.
* Buy $a$ for ₹$x$, sell $b$ for ₹$y$: gain% $= \dfrac{ay - bx}{bx}\times 100$.`,
    tags: ["high-frequency"] }),
  T({ subject: "MATH", chapter: "Simple Interest", slug: "math-si", kind: "FORMULA", title: "Simple interest",
    recall: "SI formula; sum becomes n times — relation of R and T?",
    body: md`$SI = \dfrac{P\,R\,T}{100}$, $A = P + SI$.

A sum becomes $n$ times in $T$ years ⇒ $R\,T = 100(n-1)$.` }),
  T({ subject: "MATH", chapter: "Compound Interest", slug: "math-ci-formula", kind: "FORMULA", title: "Compound interest",
    recall: "Amount formula; half-yearly adjustment; effective rate of 10% for 2 and 3 years?",
    body: md`$A = P\left(1+\dfrac{R}{100}\right)^n$, $CI = A - P$.

* Half-yearly: rate $R/2$, periods $2n$. Quarterly: $R/4$, $4n$.
* Different rates: $A = P(1+\frac{R_1}{100})(1+\frac{R_2}{100})\cdots$
* Effective rates: 10% → 2 yrs 21%, 3 yrs 33.1%; 20% → 2 yrs 44%; 5% → 2 yrs 10.25%.`,
    tags: ["high-frequency"] }),
  T({ subject: "MATH", chapter: "Compound Interest", slug: "math-ci-si-diff", kind: "FORMULA", title: "CI − SI difference",
    recall: "CI−SI for 2 years? for 3 years?",
    body: md`* 2 years: $D = P\left(\dfrac{R}{100}\right)^2$
* 3 years: $D = P\left(\dfrac{R}{100}\right)^2\left(3+\dfrac{R}{100}\right)$` }),
  T({ subject: "MATH", chapter: "Mixture & Alligation", slug: "math-alligation", kind: "FORMULA", title: "Alligation & replacement",
    recall: "Alligation rule; quantity left after n replacements?",
    body: md`Mixing cheap ($c$) and dear ($d$) to get mean $m$:
$\dfrac{\text{cheap}}{\text{dear}} = \dfrac{d-m}{m-c}$

Replacement: from $x$ litres, $y$ litres taken out and replaced $n$ times ⇒ pure liquid left $= x\left(1-\dfrac{y}{x}\right)^n$.` }),
  T({ subject: "MATH", chapter: "Time & Work", slug: "math-time-work", kind: "SHORTCUT", title: "Time & work — LCM / efficiency method",
    recall: "How do you combine A (a days) and B (b days)? Men-days formula?",
    body: md`1. Total work = LCM of the given days.
2. Efficiency = total work ÷ days (per day).
3. Together: add efficiencies; a leak/emptying pipe has **negative** efficiency.

* A and B together: $\dfrac{ab}{a+b}$ days.
* $\dfrac{M_1D_1H_1}{W_1} = \dfrac{M_2D_2H_2}{W_2}$` ,
    tags: ["high-frequency"] }),
  T({ subject: "MATH", chapter: "Time, Speed & Distance", slug: "math-tsd", kind: "FORMULA", title: "Speed, distance & time essentials",
    recall: "km/h → m/s? average speed for equal distances? boat speed from up/down?",
    body: md`* $1\ \text{km/h} = \dfrac{5}{18}\ \text{m/s}$
* Equal distances at $x$ and $y$: average $= \dfrac{2xy}{x+y}$
* Trains: distance = sum of lengths; opposite directions → add speeds; same → subtract.
* Boats: $D = b+s$, $U = b-s$ ⇒ $b = \frac{D+U}{2}$, $s = \frac{D-U}{2}$
* Late/early: $\text{Distance} = \dfrac{S_1 S_2}{S_2 - S_1}\times(\text{time difference})$` }),
  T({ subject: "MATH", chapter: "Algebra", slug: "math-identities", kind: "FORMULA", title: "Core algebraic identities",
    recall: "a³+b³+c³−3abc factorisation?",
    body: md`* $(a\pm b)^2 = a^2 \pm 2ab + b^2$, $a^2-b^2=(a-b)(a+b)$
* $(a\pm b)^3 = a^3 \pm b^3 \pm 3ab(a\pm b)$
* $a^3 \pm b^3 = (a\pm b)(a^2 \mp ab + b^2)$
* $a^3+b^3+c^3-3abc = (a+b+c)(a^2+b^2+c^2-ab-bc-ca)$
* If $a+b+c=0$ ⇒ $a^3+b^3+c^3 = 3abc$
* $(a+b+c)^2 = a^2+b^2+c^2+2(ab+bc+ca)$`, tags: ["high-frequency"] }),
  T({ subject: "MATH", chapter: "Algebra", slug: "math-x-plus-1-by-x", kind: "SHORTCUT", title: "x + 1/x family",
    recall: "If x+1/x = k: x²+1/x² ? x³+1/x³ ?",
    body: md`If $x+\frac1x = k$:
* $x^2+\frac1{x^2} = k^2-2$
* $x^3+\frac1{x^3} = k^3-3k$
* $x^4+\frac1{x^4} = (k^2-2)^2-2$
* If $x-\frac1x = k$: $x^2+\frac1{x^2} = k^2+2$, $x^3-\frac1{x^3} = k^3+3k$
* $x+\frac1x = 2 \Rightarrow x=1$; $x+\frac1x=-2 \Rightarrow x=-1$.
* $x+\frac1x = \sqrt3 \Rightarrow x^6 = -1$ (so $x^6+1 = 0$).` }),
  T({ subject: "MATH", chapter: "Trigonometry", slug: "math-trig-values", kind: "FORMULA", title: "Standard trigonometric values",
    recall: "sin, cos, tan of 0°, 30°, 45°, 60°, 90°",
    body: md`| θ | 0° | 30° | 45° | 60° | 90° |
|---|---|---|---|---|---|
| sin | 0 | 1/2 | 1/√2 | √3/2 | 1 |
| cos | 1 | √3/2 | 1/√2 | 1/2 | 0 |
| tan | 0 | 1/√3 | 1 | √3 | ∞ |

Complementary: $\sin(90°-θ)=\cos θ$, $\tan(90°-θ)=\cot θ$, $\sec(90°-θ)=\csc θ$.` }),
  T({ subject: "MATH", chapter: "Trigonometry", slug: "math-trig-identities", kind: "FORMULA", title: "Trigonometric identities",
    recall: "Three Pythagorean identities; sec θ + tan θ = k ⇒ sec θ − tan θ = ?",
    body: md`* $\sin^2θ+\cos^2θ=1$, $\sec^2θ-\tan^2θ=1$, $\csc^2θ-\cot^2θ=1$
* $\secθ+\tanθ = k \Rightarrow \secθ-\tanθ = \frac1k$
* $\sin 2θ = 2\sinθ\cosθ$, $\cos 2θ = \cos^2θ-\sin^2θ$
* Max of $a\sinθ+b\cosθ = \sqrt{a^2+b^2}$
* Min of $a^2\tan^2θ + b^2\cot^2θ = 2ab$` }),
  T({ subject: "MATH", chapter: "Geometry", slug: "math-triangle-centres", kind: "RULE", title: "Triangle centres & angle results",
    recall: "∠BIC, ∠BOC, ∠BHC in terms of ∠A?",
    body: md`* **Centroid** (medians) divides each median 2 : 1 from the vertex.
* **Incentre** (angle bisectors): $\angle BIC = 90° + \frac{A}{2}$
* **Circumcentre** (perpendicular bisectors): $\angle BOC = 2A$ (acute triangle)
* **Orthocentre** (altitudes): $\angle BHC = 180° - A$
* Equilateral: inradius $= \frac{a}{2\sqrt3}$, circumradius $= \frac{a}{\sqrt3}$.
* Similar triangles: ratio of areas = (ratio of sides)².` }),
  T({ subject: "MATH", chapter: "Geometry", slug: "math-circle-props", kind: "RULE", title: "Circle properties",
    recall: "Tangent–radius angle; tangent–secant theorem?",
    body: md`* Tangent ⟂ radius at the point of contact.
* Tangents from an external point are equal.
* Angle at the centre = 2 × angle at the circumference on the same arc; angle in a semicircle = 90°.
* Cyclic quadrilateral: opposite angles sum to 180°.
* $PT^2 = PA \cdot PB$ (tangent–secant); intersecting chords: $AP\cdot PB = CP\cdot PD$.
* Distance between centres: direct common tangent $=\sqrt{d^2-(r_1-r_2)^2}$, transverse $=\sqrt{d^2-(r_1+r_2)^2}$.` }),
  T({ subject: "MATH", chapter: "Mensuration 2D", slug: "math-mensuration-2d", kind: "FORMULA", title: "2D mensuration formula bank",
    recall: "Area of equilateral triangle, rhombus, trapezium; Heron's formula?",
    body: md`* Equilateral triangle: $\frac{\sqrt3}{4}a^2$; height $\frac{\sqrt3}{2}a$
* Heron: $\sqrt{s(s-a)(s-b)(s-c)}$, $s=\frac{a+b+c}{2}$
* Rhombus: $\frac12 d_1 d_2$; side $= \frac12\sqrt{d_1^2+d_2^2}$
* Trapezium: $\frac12(a+b)h$
* Circle: $\pi r^2$, circumference $2\pi r$; sector $\frac{θ}{360}\pi r^2$, arc $\frac{θ}{360}2\pi r$
* Regular hexagon: $\frac{3\sqrt3}{2}a^2$` }),
  T({ subject: "MATH", chapter: "Mensuration 3D", slug: "math-mensuration-3d", kind: "FORMULA", title: "3D mensuration formula bank",
    recall: "Volume & CSA of cylinder, cone, sphere, hemisphere, frustum?",
    body: md`| solid | volume | curved / lateral SA | total SA |
|---|---|---|---|
| cuboid | $lbh$ | $2h(l+b)$ | $2(lb+bh+hl)$ |
| cube | $a^3$ | $4a^2$ | $6a^2$ |
| cylinder | $\pi r^2 h$ | $2\pi r h$ | $2\pi r(r+h)$ |
| cone | $\frac13\pi r^2 h$ | $\pi r l$ | $\pi r(r+l)$ |
| sphere | $\frac43\pi r^3$ | $4\pi r^2$ | $4\pi r^2$ |
| hemisphere | $\frac23\pi r^3$ | $2\pi r^2$ | $3\pi r^2$ |
| frustum | $\frac13\pi h(R^2+r^2+Rr)$ | $\pi l(R+r)$ | + $\pi(R^2+r^2)$ |

Slant height $l=\sqrt{r^2+h^2}$. Cube diagonal $a\sqrt3$; cuboid diagonal $\sqrt{l^2+b^2+h^2}$.` }),
  T({ subject: "MATH", chapter: "Number System", slug: "math-divisibility", kind: "RULE", title: "Divisibility & unit digit rules",
    recall: "Rule for 11? Unit-digit cycle length?",
    body: md`* 3/9: digit sum divisible by 3/9. 4: last two digits. 8: last three digits.
* 11: (sum of odd-place digits) − (sum of even-place digits) is 0 or a multiple of 11.
* 7, 11, 13: $1001 = 7\times11\times13$ — a 6-digit number $abcabc$ is divisible by all three.
* Unit digits repeat in cycles of 4: reduce the power mod 4 (use 4 when remainder 0).` }),
  T({ subject: "MATH", chapter: "Simplification", slug: "math-squares-cubes", kind: "FACT", title: "Squares 11–30 & cubes 1–15",
    recall: "Squares of 11–30; cubes up to 15",
    body: md`Squares: 11²=121, 12²=144, 13²=169, 14²=196, 15²=225, 16²=256, 17²=289, 18²=324, 19²=361, 20²=400, 21²=441, 22²=484, 23²=529, 24²=576, 25²=625, 26²=676, 27²=729, 28²=784, 29²=841, 30²=900.

Cubes: 1, 8, 27, 64, 125, 216, 343, 512, 729, 1000, 1331, 1728, 2197, 2744, 3375.` }),

  // ─────────────── ENGLISH ───────────────
  T({ subject: "ENGLISH", chapter: "Spotting Errors", slug: "eng-sva", kind: "RULE", title: "Subject–verb agreement",
    recall: "'Each of the boys ___'; 'The number of …' vs 'A number of …'?",
    body: md`* Each / every / either / neither / everyone / one of + plural noun → **singular** verb.
* "The number of …" → singular; "A number of …" → plural.
* With *as well as, along with, together with, with, besides* → verb agrees with the **first** subject.
* *Either … or / neither … nor* → verb agrees with the **nearer** subject.
* Two subjects joined by *and* referring to one person/thing ("The poet and singer is …") → singular.`,
    example: "One of my friends **is** a doctor." }),
  T({ subject: "ENGLISH", chapter: "Spotting Errors", slug: "eng-tense-rules", kind: "RULE", title: "Tense traps",
    recall: "Tense after 'since' with a point of time? 'If' + simple past → ?",
    body: md`* *Since* + point of time → present perfect (continuous) in the main clause: "I have lived here **since** 2015."
* Conditional II: *If + past simple, would + V1* ("If I **were** you …").
* *Hardly/Scarcely … when*, *No sooner … than* (not "then").
* After *lest* → *should* + V1.
* "It is time / high time" + past simple ("It is high time we **left**").` }),
  T({ subject: "ENGLISH", chapter: "Spotting Errors", slug: "eng-articles-prep", kind: "EXCEPTION", title: "Articles & fixed prepositions",
    recall: "a/an by sound: 'an hour', 'a university'?",
    body: md`* a/an depends on **sound**: an hour, an honest man, a university, a one-day match, an MLA.
* Unique objects / superlatives / rivers / oceans → *the*.
* Fixed prepositions: *comply with, abide by, prefer to, superior to, senior to, accused of, charged with, independent of, insist on, consist of, cope with*.` }),
  T({ subject: "ENGLISH", chapter: "Active & Passive Voice", slug: "eng-voice", kind: "RULE", title: "Passive voice by tense",
    recall: "Passive of present continuous / present perfect?",
    body: md`| tense | passive |
|---|---|
| simple present | is/am/are + V3 |
| present continuous | is/am/are **being** + V3 |
| present perfect | has/have **been** + V3 |
| simple past | was/were + V3 |
| past continuous | was/were being + V3 |
| future / modal | will/can/must **be** + V3 |

Imperative: "Open the door" → "Let the door be opened."` }),
  T({ subject: "ENGLISH", chapter: "Direct & Indirect Speech", slug: "eng-narration", kind: "RULE", title: "Reported speech changes",
    recall: "Backshift of 'will', 'can', 'is'? 'tomorrow' becomes?",
    body: md`If the reporting verb is past: is→was, has→had, did→had done, will→would, can→could, may→might.

No change for universal truths. Time/place: now→then, today→that day, tomorrow→the next day, yesterday→the previous day, here→there, this→that, ago→before.

Questions → *asked if/whether* (yes/no) or *asked + wh-word*, statement word order.` }),
  T({ subject: "ENGLISH", chapter: "One Word Substitution", slug: "eng-ows-roots", kind: "VOCAB", title: "High-yield one-word substitutions",
    recall: "Killing of a king? One who knows everything? Fear of heights?",
    body: md`regicide (king), patricide (father), fratricide (brother), genocide (race) · omniscient (knows all), omnipotent (all-powerful), omnipresent · acrophobia (heights), claustrophobia (closed spaces), hydrophobia (water) · autocracy (one ruler), plutocracy (the rich), gerontocracy (the old) · misogynist (hates women), misanthrope (hates mankind), philanthropist · posthumous (after death), anonymous (unknown name), illegible (cannot be read), inaudible.` }),
  T({ subject: "ENGLISH", chapter: "Synonyms", slug: "eng-confusables", kind: "CONFUSABLE", title: "Commonly confused words",
    recall: "Difference: affect/effect, principal/principle, stationary/stationery?",
    body: md`affect (v, influence) / effect (n, result) · principal (head; main) / principle (rule) · stationary (still) / stationery (paper) · complement (completes) / compliment (praise) · eminent (famous) / imminent (about to happen) · elicit (draw out) / illicit (illegal) · loose / lose · council (body) / counsel (advice) · venal (corrupt) / venial (pardonable).` }),

  // ─────────────── REASONING ───────────────
  T({ subject: "REASONING", chapter: "Coding-Decoding", slug: "rsn-alphabet-positions", kind: "SHORTCUT", title: "Alphabet positions (EJOTY)",
    recall: "Position of T? Reverse position of G?",
    body: md`Anchors **EJOTY** = 5, 10, 15, 20, 25. Reverse position = 27 − position (A↔Z, B↔Y, M↔N).

Opposite pairs: A-Z, B-Y, C-X, D-W, E-V, F-U, G-T, H-S, I-R, J-Q, K-P, L-O, M-N.` }),
  T({ subject: "REASONING", chapter: "Series", slug: "rsn-series-checklist", kind: "SHORTCUT", title: "Number series checklist",
    recall: "Order of checks for a number series?",
    body: md`1. Differences (and differences of differences).
2. Ratios (×2, ×3, ×2+1 …).
3. Squares / cubes ± constant (n² + 1, n³ − n).
4. Alternating series (odd and even positions separately).
5. Mixed operations (×1+1, ×2+2, ×3+3 …).
6. Primes and digit sums.` }),
  T({ subject: "REASONING", chapter: "Syllogism", slug: "rsn-syllogism-rules", kind: "RULE", title: "Syllogism rules",
    recall: "All + Some = ? Some + No = ? When does 'either-or' apply?",
    body: md`* All + All = All; All + No = No; Some + All = Some; Some + No = Some-not (reverse).
* Some + Some → no definite conclusion; No + No → none.
* "Some A are B" ⇒ "Some B are A". "All A are B" ⇒ "Some B are A".
* **Either-or**: two conclusions on the same two terms, neither follows alone, and they are complementary (Some/No, Some-not/All).` }),
  T({ subject: "REASONING", chapter: "Calendar & Clock", slug: "rsn-clock-calendar", kind: "FORMULA", title: "Clock angles & odd days",
    recall: "Angle formula between the hands; odd days in 100 years?",
    body: md`* Angle $= |30H - 5.5M|$ (take 360° − result if > 180°).
* Hands coincide every $65\frac{5}{11}$ minutes.
* Odd days: normal year 1, leap year 2; 100 years 5, 200 years 3, 300 years 1, 400 years 0.
* Leap year: divisible by 4; century years must be divisible by 400.` }),

  // ─────────────── GA ───────────────
  T({ subject: "GA", chapter: "indian-polity-constitution", slug: "ga-key-articles", kind: "FACT", title: "High-yield articles of the Constitution",
    recall: "Articles 14, 17, 21, 21A, 32, 44, 51A, 72, 110, 112, 123, 280, 324, 352, 356, 360, 368?",
    body: md`14 equality before law · 17 abolition of untouchability · 19 six freedoms · 21 life & personal liberty · 21A education 6–14 · 32 constitutional remedies · 40 village panchayats · 44 uniform civil code · 45 early childhood care · 48A environment · 51A fundamental duties · 72 President's pardoning power · 76 Attorney General · 110 Money Bill · 112 annual financial statement (budget) · 123 Ordinance (President) · 148 CAG · 214 High Courts · 280 Finance Commission · 315 Public Service Commissions · 324 Election Commission · 352 national emergency · 356 President's rule · 360 financial emergency · 368 amendment.` }),
  T({ subject: "GA", chapter: "indian-polity-constitution", slug: "ga-schedules", kind: "FACT", title: "Schedules of the Constitution",
    recall: "What do the 7th, 8th, 10th and 11th Schedules contain?",
    body: md`1 States & UTs · 2 emoluments · 3 oaths · 4 Rajya Sabha seats · 5 Scheduled Areas · 6 tribal areas of Assam, Meghalaya, Tripura, Mizoram · 7 Union/State/Concurrent lists · 8 languages (22) · 9 land reforms (validation) · 10 anti-defection · 11 Panchayats (29 subjects) · 12 Municipalities (18 subjects).` }),
  T({ subject: "GA", chapter: "indian-history", slug: "ga-ivc-sites", kind: "FACT", title: "Indus Valley sites",
    recall: "Dockyard site? Ploughed field? Great Bath?",
    body: md`Mohenjo-daro (Sindh, Indus): Great Bath, granary, dancing girl, Pashupati seal · Harappa (Punjab, Ravi): first excavated (1921, Daya Ram Sahni) · Lothal (Gujarat, Bhogavo): dockyard · Kalibangan (Rajasthan, Ghaggar): ploughed field, fire altars · Dholavira (Gujarat): water management, signboard · Rakhigarhi (Haryana): largest Indian site · Banawali (Haryana) · Chanhudaro: bead-making, no citadel.` }),
  T({ subject: "GA", chapter: "indian-history", slug: "ga-freedom-timeline", kind: "FACT", title: "Freedom-struggle timeline",
    recall: "Years: INC founded, Partition of Bengal, Jallianwala, Non-Cooperation, Dandi, Quit India?",
    body: md`1857 Revolt · 1885 INC founded (Bombay, A.O. Hume; first president W.C. Bonnerjee) · 1905 Partition of Bengal (Curzon) · 1906 Muslim League · 1907 Surat split · 1909 Morley–Minto reforms · 1915 Gandhi returns · 1917 Champaran · 1919 Rowlatt Act, Jallianwala Bagh (13 April) · 1920–22 Non-Cooperation (ended after Chauri Chaura) · 1927 Simon Commission · 1929 Lahore session, Purna Swaraj · 1930 Dandi March / Civil Disobedience · 1931 Gandhi–Irwin pact · 1935 Government of India Act · 1942 Quit India (8 Aug) · 1946 Cabinet Mission · 1947 Independence.` }),
  T({ subject: "GA", chapter: "physics", slug: "ga-si-units", kind: "FACT", title: "SI units & instruments",
    recall: "Units of force, pressure, power, energy; what does a hygrometer measure?",
    body: md`force newton · pressure pascal · energy/work joule · power watt · charge coulomb · current ampere · potential volt · resistance ohm · frequency hertz · luminous intensity candela · amount of substance mole · temperature kelvin.

Instruments: barometer (atmospheric pressure), hygrometer (humidity), anemometer (wind speed), lactometer (milk purity), hydrometer (relative density of liquids), ammeter (current), seismograph (earthquakes), pyrometer (high temperatures).` }),
  T({ subject: "GA", chapter: "chemistry", slug: "ga-common-compounds", kind: "FACT", title: "Common names of compounds",
    recall: "Chemical names of baking soda, washing soda, plaster of Paris, quicklime, laughing gas?",
    body: md`baking soda NaHCO₃ · washing soda Na₂CO₃·10H₂O · bleaching powder CaOCl₂ · plaster of Paris CaSO₄·½H₂O · gypsum CaSO₄·2H₂O · quicklime CaO · slaked lime Ca(OH)₂ · limestone CaCO₃ · laughing gas N₂O · dry ice solid CO₂ · blue vitriol CuSO₄·5H₂O · green vitriol FeSO₄·7H₂O · caustic soda NaOH · common salt NaCl.` }),
  T({ subject: "GA", chapter: "biology-zoology-botany-health-environment-agriculture", slug: "ga-vitamins", kind: "FACT", title: "Vitamins & deficiency diseases",
    recall: "Deficiency diseases of vitamins A, B1, B3, C, D, K?",
    body: md`A (retinol) night blindness, xerophthalmia · B1 (thiamine) beriberi · B2 (riboflavin) cheilosis · B3 (niacin) pellagra · B9 (folic acid) anaemia · B12 (cobalamin) pernicious anaemia · C (ascorbic acid) scurvy · D (calciferol) rickets / osteomalacia · E (tocopherol) reproductive issues · K (phylloquinone) delayed blood clotting.

Fat-soluble: A, D, E, K. Water-soluble: B group, C.` }),
];
