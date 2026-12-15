# Percentage

{{STATS}}

## 1. Core Concepts

- **Percent** = per hundred: $x\% = \frac{x}{100}$. "$x\%$ of $N$" $= \frac{xN}{100}$; note $x\%$ of $y$ = $y\%$ of $x$.
- **Base matters.** "A is $r\%$ more than B" uses **B** as base: $A = B\left(1+\frac{r}{100}\right)$. Then B is less than A by $\frac{r}{100+r}\times100\%$.
- **Multiplying factor (MF):** increase by $r\%$ → multiply by $\frac{100+r}{100}$; decrease by $r\%$ → multiply by $\frac{100-r}{100}$. Every successive change is a product of MFs.
- **Percentage point vs percent:** a rise from 20% to 25% is 5 percentage points but a $\frac{5}{20}\times100 = 25\%$ rise.
- **Product constancy:** if $A\times B$ is fixed (price × consumption = expenditure, speed × time = distance), a change in one forces the opposite change in the other.

## 2. Formula & Identity Sheet

| Situation | Formula |
|---|---|
| Percentage change | $\frac{\text{new}-\text{old}}{\text{old}}\times100$ |
| Two successive changes $a\%,\ b\%$ (use $-$ for a fall) | net $= a+b+\frac{ab}{100}$ % |
| Three changes | apply the two-change rule twice, or multiply MFs |
| A is $r\%$ more than B → B less than A by | $\frac{r}{100+r}\times100\%$ |
| A is $r\%$ less than B → B more than A by | $\frac{r}{100-r}\times100\%$ |
| Price up $r\%$, keep expenditure fixed → cut consumption by | $\frac{r}{100+r}\times100\%$ |
| Price down $r\%$, expenditure fixed → raise consumption by | $\frac{r}{100-r}\times100\%$ |
| Population / value after $n$ years at $r\%$ p.a. | $P\left(1\pm\frac{r}{100}\right)^n$ |
| Population $n$ years ago | $\frac{P}{\left(1\pm\frac{r}{100}\right)^n}$ |
| Different rates $r_1, r_2, r_3$ in successive years | $P\left(1\pm\frac{r_1}{100}\right)\left(1\pm\frac{r_2}{100}\right)\left(1\pm\frac{r_3}{100}\right)$ |
| Exam: pass mark $p\%$, candidate scores $m$ and fails by $f$ | $\frac{p}{100}\,T = m+f$ |
| Election, 2 candidates, winner gets $w\%$ of valid votes | margin $=(2w-100)\%$ of valid votes |
| Income $I$, expenditure $E$, savings $S$ | $I = E + S$, and changes add in absolute terms: $\Delta I = \Delta E + \Delta S$ |

## 3. SSC Shortcuts & Fast Methods

::: box
**Fraction–percent switch.** Learn $\frac{1}{2}$ to $\frac{1}{20}$ (Quick-Revision Sheet). $12.5\% = \frac18$, $16\frac23\% = \frac16$, $14\frac27\% = \frac17$, $9\frac{1}{11}\% = \frac{1}{11}$. A 25% rise = "multiply by $\frac54$"; a 20% fall = "multiply by $\frac45$".
:::

- **Ratio method for successive change:** $+25\%$ then $-20\%$: $\frac54\times\frac45 = 1$ → no change. Equal rise and fall of $r\%$ always gives a net **loss** of $\frac{r^2}{100}\%$.
- **Assume 100 (or the LCM of denominators).** For "spends 25%, then 18% of the rest, then 16% of the rest, ₹861 left": left $= I\times\frac34\times\frac{82}{100}\times\frac{84}{100}$ → solve for $I$ in one line.
- **Chain of "more than":** A is 25% more than B, B is 20% more than C → $A:C = \frac54\times\frac65 = \frac32$.
- **Equal-percent equations:** $25\%A = 20\%B = 10\%C$ → $A:B:C = \frac{1}{25}:\frac{1}{20}:\frac{1}{10}$, multiply by 100 → $4:5:10$.
- **Savings problems:** write a table of Income / Expenditure / Savings with the base as 100 and fill the changes; savings % change = $\frac{\Delta S}{S}\times100$.
- **Reverse percentage:** after a 20% rise the value is 1440 → original $=1440\times\frac{100}{120}$; never subtract 20% of 1440.

::: trap
**When the shortcut fails:** the $a+b+\frac{ab}{100}$ rule works only when each change is on the **new** value (successive). If both changes are on the same original base (e.g. "10% of salary on rent and 15% of salary on food"), simply add them. The population formula needs compounding each year; a flat "$r\%$ of the original every year" is simple growth: $P(1+\frac{nr}{100})$.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Successive percentage change | "increased by … then decreased by …", "two successive" | $a+b+\frac{ab}{100}$ or multiply MFs |
| Price–consumption (expenditure constant) | "price rises … by how much must consumption be reduced" | $\frac{r}{100\pm r}\times100$ |
| Elections, marks & pass percentage | "votes", "invalid", "fails by … marks" | Work on valid votes; set pass mark $= m+f$ |
| Population / depreciation growth | "every year at the rate of", "migration", "machine value" | $P(1\pm\frac{r}{100})^n$; for "years ago" divide |
| Income–expenditure–savings | "spends x% of income", "savings increase" | 100-based I/E/S table |
| Comparison chains | "A is x% more than B …" | Multiply MFs → ratio |

::: trap
**Common traps:** (1) "by what percent is B less than A" — the base is A, not B. (2) Invalid votes are removed before applying the winner's share. (3) "Correct to 2 decimal places" answers usually come from $\frac{r}{100+r}$ forms — keep fractions until the last step. (4) Sale was ₹254400 after rises of 6% and 20% → original $=\frac{254400}{1.06\times1.20}$, not $254400\times(1-0.26)$.
:::

{{NOTES}}
