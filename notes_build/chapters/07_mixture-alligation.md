# Mixture & Alligation

{{STATS}}

## 1. Core Concepts

- **Alligation** finds the ratio in which two ingredients at different "prices" (or concentrations, rates, speeds, averages) are mixed to get a mixture at a mean value.
- It is a weighted average in reverse: $\text{mean} = \frac{q_1x_1 + q_2x_2}{q_1+q_2}$.
- **Replacement:** removing part of a mixture and refilling with one ingredient reduces the other ingredient geometrically each time.

## 2. Formula & Identity Sheet

| Situation | Formula |
|---|---|
| Rule of alligation (cheaper $c$, dearer $d$, mean $m$) | $\frac{q_c}{q_d} = \frac{d-m}{m-c}$ |
| Mean of a mixture | $\frac{q_1x_1+q_2x_2}{q_1+q_2}$ |
| Replacement: vessel $V$, remove $x$ and refill with water, $n$ times | pure left $= V\left(1-\frac xV\right)^n$ |
| Ratio of pure to total after $n$ replacements | $\left(1-\frac xV\right)^n$ |
| Mixing ratios $a:b$ and $c:d$ (A : B) in quantities $Q_1, Q_2$ | A $=\frac{a}{a+b}Q_1+\frac{c}{c+d}Q_2$ |
| Mixtures of ratios $a:b$, $c:d$ mixed to get $p:q$ | alligate on the fraction of A: $\frac{a}{a+b}$, $\frac{c}{c+d}$, mean $\frac{p}{p+q}$ |
| Adding pure component $x$ to change $a:b$ to $p:q$ | (A) $\frac{a k + x}{bk} = \frac pq$ |
| Milkman: milk at CP, sells mixture at CP for profit $p\%$ | water : milk $= p : 100$ |
| Sells mixture at a price with profit $p\%$ | find mixture CP $=\frac{\text{SP}\cdot100}{100+p}$, then alligate |

## 3. SSC Shortcuts & Fast Methods

::: box
**Cross diagram.** Write the two values top-left and top-right, the mean in the centre, and the differences diagonally: ratio = (dearer − mean) : (mean − cheaper). Works for price, %, speed, average marks or interest rate.
:::

- **Profit-based mixtures:** "sold at cost price for 25% gain" → 25% of the quantity sold is free water → water : milk = 1 : 4.
- **Replacement shortcut:** 40 L of milk, 4 L replaced 3 times → milk $= 40\left(\frac{9}{10}\right)^3 = 29.16$ L.
- **Ratio-of-ratios:** convert each mixture to a fraction of the same ingredient with a common denominator, then alligate.
- **Two interest rates:** ₹x lent partly at 8% and partly at 12%, overall 10.5% → parts $1.5 : 2.5 = 3:5$.

::: trap
**When the shortcut fails:** the replacement formula assumes each removal is the **same volume** and refilling restores the **same total**. If different amounts are removed, multiply each step's fraction separately. In alligation, the "mean" must lie between the two values — if not, the data or your reading is wrong.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Alligation & replacement | "in what ratio must … be mixed", "replaced by water" | cross diagram; $(1-\frac xV)^n$ |
| Mixtures of two ratios | "vessel A has milk and water 3 : 2, vessel B 5 : 3" | fraction of one ingredient, alligate |
| Adding a pure component | "how much water must be added" | keep the other ingredient fixed |
| Mixture sold at profit | "sells the mixture at ₹x … gains y%" | mixture CP, then alligation |
| Rates / speeds / averages | "part at 8%, part at 12%", "average of boys and girls" | alligation on rates |

::: trap
**Common traps:** (1) When water is added, the amount of milk is unchanged — anchor on it. (2) A ratio "by weight" and a ratio "by volume" can't be mixed directly. (3) After removing $x$ litres of a mixture, both ingredients fall in the **same** proportion.
:::

{{NOTES}}
