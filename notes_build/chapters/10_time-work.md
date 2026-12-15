# Time & Work

{{STATS}}

## 1. Core Concepts

- **Work rate (efficiency)** = work done per day. If A finishes a job in $a$ days, A does $\frac1a$ of it per day.
- Rates add when people work together: $\frac1a+\frac1b$ per day.
- **Efficiency is inversely proportional to time** for the same work: if A is twice as efficient as B, A takes half the time.
- **Man-days:** total work $= M\times D\times H$ (men × days × hours per day), scaled by the amount of work.

## 2. Formula & Identity Sheet

| Situation | Formula |
|---|---|
| A ($a$ days) and B ($b$ days) together | $\frac{ab}{a+b}$ days |
| A, B, C together | $\frac{abc}{ab+bc+ca}$ days |
| A and B together in $t$ days, A alone in $a$ | B alone $= \frac{at}{a-t}$ |
| A+B in $x$, B+C in $y$, C+A in $z$ days | all three in $\frac{2xyz}{xy+yz+zx}$ days |
| Man-days–hours rule | $\frac{M_1D_1H_1E_1}{W_1} = \frac{M_2D_2H_2E_2}{W_2}$ |
| Wages | shared in the ratio of work done (= efficiency × days) |
| A is $k$ times as efficient as B; together $t$ days | A alone $= \frac{(k+1)t}{k}$, B alone $= (k+1)t$ |
| A takes $x$ days more than A+B, B takes $y$ days more | A+B together $=\sqrt{xy}$ days |

## 3. SSC Shortcuts & Fast Methods

::: box
**LCM method (the default).** Total work = LCM of the days. A in 12, B in 18 → work 36 units; A = 3/day, B = 2/day; together 5/day → $\frac{36}{5} = 7\frac15$ days. Every condition becomes integer units.
:::

- **Efficiency ratios:** "A is 50% more efficient than B" → A : B = 3 : 2 → time ratio 2 : 3.
- **Alternate days** (A starts): find work done in one 2-day cycle, take full cycles, then finish the remainder day by day — check whether A or B does the last day.
- **Someone leaves early:** work done by the person who stays the whole time + work done by the leaver for his days = total.
- **"Leaves $k$ days before completion":** assume all worked $T$ days, subtract the leaver's $k$ days of work: $T(\text{sum of rates}) - k\cdot\text{rate} = W$.
- **Men, women, children:** convert to one unit using the given equivalences ("2 men = 3 women"), then use MDH.
- **Workers dropping out each day** (e.g. one fewer each day): work done is an arithmetic series — sum $= \frac{n}{2}(\text{first}+\text{last})$.

::: trap
**When the shortcut fails:** $\frac{ab}{a+b}$ is for two workers only — for three use LCM units, not repeated pairing without care. In MDH, include efficiency ($E$) and the amount of work ($W$); forgetting "the work is twice as large" is the classic error. Alternate-day questions need the exact last-day check — never just divide.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Time & work — efficiency/LCM method | "can do a work in x days", "together" | LCM units |
| Men–days–hours (MDH) | "12 men working 8 hours a day", "how many more men" | $\frac{M_1D_1H_1}{W_1}=\frac{M_2D_2H_2}{W_2}$ |
| Efficiency comparison | "A is twice as good a workman as B" | efficiency ratio → time ratio |
| Leaving / joining midway | "left after 4 days", "joined after 3 days" | units done per person |
| Alternate days | "work on alternate days, A starting" | cycles + last-day check |
| Wages | "total wages ₹x, share of A" | ratio of work done |
| Groups of men, women, boys | "2 men or 3 women can do …" | convert to one unit |

::: trap
**Common traps:** (1) Wages go by work done, not by days present. (2) "C is employed and they finish in 4 days" — C's share of wages = (C's work in those days)/total. (3) When a "negative worker" appears (someone undoing work), treat it like a leak in Pipes & Cisterns.
:::

{{NOTES}}
