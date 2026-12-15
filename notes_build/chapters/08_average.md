# Average

{{STATS}}

## 1. Core Concepts

- **Average** $= \frac{\text{sum of observations}}{\text{number of observations}}$; so **sum = average × number**. Almost every question is solved through sums.
- **Weighted average:** groups of sizes $n_1, n_2$ with averages $a_1, a_2$ have overall average $\frac{n_1a_1+n_2a_2}{n_1+n_2}$, which lies between $a_1$ and $a_2$, closer to the larger group.
- Adding $k$ to every value raises the average by $k$; multiplying every value by $k$ multiplies the average by $k$.

## 2. Formula & Identity Sheet

| Situation | Formula |
|---|---|
| First $n$ natural numbers | $\frac{n+1}{2}$ |
| First $n$ even numbers | $n+1$ |
| First $n$ odd numbers | $n$ |
| Squares of first $n$ natural numbers | $\frac{(n+1)(2n+1)}{6}$ |
| Cubes of first $n$ natural numbers | $\frac{n(n+1)^2}{4}$ |
| Consecutive numbers / any AP | (first + last) ÷ 2 |
| A new member joins, average rises by $d$ (old $n$, old avg $a$) | new member $= a + (n+1)d$ |
| One member replaced, average rises by $d$ | new $=$ old $+ nd$ |
| Member leaves, average falls by $d$ (old $n$, old avg $a$) | leaving member $= a + (n-1)d$ |
| Member leaves, average rises by $d$ | leaving member $= a - (n-1)d$ |
| Wrong value $w$ read instead of correct $c$ | correct avg $=$ old avg $+\frac{c-w}{n}$ |
| Average speed, equal distances | $\frac{2xy}{x+y}$ (see Ch. 12) |
| Batsman: average $a$ after $n$ innings, scores $s$ in the next, average up by $d$ | $s = a + (n+1)d$ |

## 3. SSC Shortcuts & Fast Methods

::: box
**Deviation method.** Pick an assumed average, add the deviations of each value, divide by $n$, add to the assumed value. For "11 results, first 6 average 49, last 6 average 52, overall 50", the middle (6th) $= 6\cdot49 + 6\cdot52 - 11\cdot50 = 56$.
:::

- **Overlap questions** (first 6 and last 6 of 11): the overlapping item = sum of parts − whole.
- **Replacement of a member:** the change in average × number = new − old value. A man of 65 kg replaced and average rises 1.5 kg for 8 men → new $= 65+12 = 77$ kg.
- **Average age after $t$ years** increases by $t$ for everyone, so a family average now of 25 becomes 28 after 3 years with the same members.
- **Teacher included:** class of 30, average 14 years; with teacher it is 15 → teacher $= 15 + 30\cdot1 = 45$.
- **Weighted average by alligation:** boys average 60, girls 72, class 66 → boys : girls = 1 : 1.

::: trap
**When the shortcut fails:** "a new member joins" uses $(n+1)$; "a member is replaced" uses $n$; "a member leaves" uses $(n-1)$ with the **new** average change — mixing these is the most common error. The overlap rule only works if exactly one item is shared (counts add to $n+1$).
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Averages: inclusion / exclusion / replacement | "joins", "leaves", "replaced", "including the teacher" | sum = avg × n; $(n\pm1)d$ rules |
| Average age / weight / runs | "average age of family", "batsman's average" | totals; ages shift by elapsed time |
| Consecutive / even / odd numbers | "average of 5 consecutive odd numbers is 27" | middle term = average |
| Overlapping groups | "first 7 … last 7 … of 13" | part sums − whole |
| Misread values | "a number was wrongly read as" | correct avg $= a + \frac{c-w}{n}$ |
| Average with prime / divisible numbers | "average of all primes between" | list carefully; sum ÷ count |

::: trap
**Common traps:** (1) "Average of first 50 natural numbers" = 25.5, not 25. (2) Average of consecutive numbers is the middle term only when the count is odd; otherwise it is the mean of the two middle terms. (3) In "average increases by 2 when 4 new people join", the new people's total is old average × 4 plus the increase × (old n + 4).
:::

{{NOTES}}
