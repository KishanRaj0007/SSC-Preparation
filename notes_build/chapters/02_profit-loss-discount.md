# Profit, Loss & Discount

{{STATS}}

## 1. Core Concepts

- **Cost price (CP)** is what the seller pays, including overheads (transport, repairs) unless the question says otherwise. **Selling price (SP)** is what the buyer pays.
- **Profit/loss % is always on CP** unless stated "on SP". **Discount % is always on the marked price (MP)**.
- The chain: $\text{CP} \xrightarrow{\ +\text{markup}\ } \text{MP} \xrightarrow{\ -\text{discount}\ } \text{SP}$. Profit links CP and SP directly.
- **Multiplying factor:** $\text{SP} = \text{CP}\times\frac{100+P\%}{100}$; $\text{SP} = \text{MP}\times\frac{100-D\%}{100}$.
- **Dishonest dealer:** cheats by weight (gives less), by measuring tape, or by marking up and then "discounting". Each cheat is a separate multiplying factor.

## 2. Formula & Identity Sheet

| Quantity | Formula |
|---|---|
| Profit %, Loss % | $\frac{\text{SP}-\text{CP}}{\text{CP}}\times100$, $\frac{\text{CP}-\text{SP}}{\text{CP}}\times100$ |
| SP from CP | $\text{CP}\left(1\pm\frac{r}{100}\right)$ |
| CP from SP | $\frac{100\,\text{SP}}{100\pm r}$ |
| Discount % | $\frac{\text{MP}-\text{SP}}{\text{MP}}\times100$ |
| MP / CP relation | $\frac{\text{MP}}{\text{CP}} = \frac{100+P\%}{100-D\%}$ |
| Markup $m\%$ then discount $d\%$ → net profit % | $m - d - \frac{md}{100}$ |
| Successive discounts $d_1, d_2$ → single discount | $d_1+d_2-\frac{d_1d_2}{100}$ |
| Three discounts | $100\left[1-\left(1-\frac{d_1}{100}\right)\left(1-\frac{d_2}{100}\right)\left(1-\frac{d_3}{100}\right)\right]$ |
| Two articles sold at the same SP, one at $+x\%$, other at $-x\%$ | always a **loss** of $\frac{x^2}{100}\%$ |
| False weight: uses $w$ g for 1000 g (sells at CP) | gain % $= \frac{1000-w}{w}\times100$ |
| False weight + profit $p\%$ on price | $\frac{(100+p)\cdot1000}{100\,w} - 1$, as % |
| Buys $a$ articles for ₹$x$, sells $b$ for ₹$y$ | gain % $=\frac{a y - b x}{b x}\times100$ |
| Gain = SP of $k$ articles on selling $n$ | gain % $=\frac{k}{n-k}\times100$ |
| Loss = SP of $k$ articles on selling $n$ | loss % $=\frac{k}{n+k}\times100$ |
| "Buy $a$ get $b$ free" | discount % $=\frac{b}{a+b}\times100$ |

## 3. SSC Shortcuts & Fast Methods

::: box
**Fraction method.** 20% profit → SP : CP $= 6:5$; 25% discount → SP : MP $= 3:4$. Chain the ratios: MP : CP $= \frac{6}{5}\div\frac{3}{4} = 8:5$ → mark up 60%. Most P&L questions become one ratio line.
:::

- **Same SP, profit $a\%$ and loss $b\%$ on two items:** CPs are in ratio $\frac{1}{100+a}:\frac{1}{100-b}$. Overall % comes from total CP vs total SP.
- **"If sold for ₹$x$ more, gain would be $g_2\%$ instead of $g_1\%$":** $\text{CP} = \frac{x\times100}{g_2-g_1}$ (a loss counts as negative gain).
- **Successive discounts vs a single offer:** compare the single equivalent discount $d_1+d_2-\frac{d_1d_2}{100}$. Order of discounts never matters.
- **Dishonest dealer, both cheats:** multiply factors. Buys with 10% extra weight and sells with 10% less: $\frac{110}{90}$ → gain $22\frac{2}{9}\%$.
- **Articles per rupee:** buys 6 for ₹5 and sells 5 for ₹6 → take LCM of 5 and 6 articles; gain $=\frac{6\cdot6-5\cdot5}{25} = 44\%$.

::: trap
**When the shortcut fails:** $m-d-\frac{md}{100}$ needs the discount on MP and the markup on CP. If a question gives "profit on SP", convert first: profit $x\%$ of SP = $\frac{x}{100-x}\times100\%$ of CP. With **free articles plus a discount**, apply the discount on MP first, then divide by total articles handed over.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Profit/loss on CP–SP | "bought at … sold at …", "gain %" | SP/CP ratio; $\text{CP}=\frac{100\,\text{SP}}{100\pm r}$ |
| Marked price & successive discounts | "marked … above CP", "discounts of x% and y%" | MP/CP $= \frac{100+P}{100-D}$; equivalent discount |
| Dishonest dealer / false weights | "uses a weight of 900 g", "cheats by x%" | gain $=\frac{\text{true}-\text{false}}{\text{false}}$; multiply factors |
| Same SP, gain and loss | "sold two articles for ₹x each" | net loss $\frac{x^2}{100}\%$ when rates equal |
| Change in SP / CP | "had he sold for ₹x more", "bought 10% cheaper" | difference of % equals difference in money |
| Buy $a$ get $b$ free, articles per rupee | "free", "for a rupee", "dozens" | convert everything to the price of one article |
| Partnership inside P&L | "invested", "share of profit" | capital × time ratio (see Ch. 6) |

::: trap
**Common traps:** (1) Overheads ("spent ₹200 on repairs") go into CP. (2) "Profit = 25% of SP" means 33⅓% on CP. (3) In successive discounts, the second discount is on the reduced price, not on MP. (4) The answer is often asked "to the nearest integer" or "correct to one decimal place" — finish in fractions, then round once.
:::

{{NOTES}}
