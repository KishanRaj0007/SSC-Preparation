# Prerequisites: Calculation Tools {#prereq}

These tools are used in every chapter. Spend a few days on them first, then five minutes daily.

## Fractions as percentages

::: f
| Fraction | Percent | Fraction | Percent | Fraction | Percent |
|:--|--:|:--|--:|:--|--:|
| $\frac12$ | 50 | $\frac17$ | $14\frac27$ | $\frac1{12}$ | $8\frac13$ |
| $\frac13$ | $33\frac13$ | $\frac18$ | $12\frac12$ | $\frac1{13}$ | $7\frac9{13}$ |
| $\frac23$ | $66\frac23$ | $\frac38$ | $37\frac12$ | $\frac1{14}$ | $7\frac17$ |
| $\frac14$ | 25 | $\frac58$ | $62\frac12$ | $\frac1{15}$ | $6\frac23$ |
| $\frac34$ | 75 | $\frac78$ | $87\frac12$ | $\frac1{16}$ | $6\frac14$ |
| $\frac15$ | 20 | $\frac19$ | $11\frac19$ | $\frac1{20}$ | 5 |
| $\frac16$ | $16\frac23$ | $\frac1{10}$ | 10 | $\frac1{25}$ | 4 |
| $\frac56$ | $83\frac13$ | $\frac1{11}$ | $9\frac1{11}$ | $\frac1{40}$ | $2\frac12$ |
:::

Build the others from these: $\frac37=3\times14\frac27=42\frac67\%$.

## Squares and cubes

::: f
| $n$ | $n^2$ | $n^3$ | $n$ | $n^2$ | $n^3$ | $n$ | $n^2$ | $n$ | $n^2$ |
|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| 1 | 1 | 1 | 11 | 121 | 1331 | 21 | 441 | 31 | 961 |
| 2 | 4 | 8 | 12 | 144 | 1728 | 22 | 484 | 32 | 1024 |
| 3 | 9 | 27 | 13 | 169 | 2197 | 23 | 529 | 33 | 1089 |
| 4 | 16 | 64 | 14 | 196 | 2744 | 24 | 576 | 34 | 1156 |
| 5 | 25 | 125 | 15 | 225 | 3375 | 25 | 625 | 35 | 1225 |
| 6 | 36 | 216 | 16 | 256 | 4096 | 26 | 676 | 36 | 1296 |
| 7 | 49 | 343 | 17 | 289 | 4913 | 27 | 729 | 37 | 1369 |
| 8 | 64 | 512 | 18 | 324 | 5832 | 28 | 784 | 38 | 1444 |
| 9 | 81 | 729 | 19 | 361 | 6859 | 29 | 841 | 39 | 1521 |
| 10 | 100 | 1000 | 20 | 400 | 8000 | 30 | 900 | 40 | 1600 |
:::

**Squares near 50 and 100.**

- $(50+x)^2=100(25+x)+x^2$. So $53^2=2800+9=2809$.
- $(100+x)^2=100(100+2x)+x^2$. So $96^2=9200+16=9216$.
- Ending in 5: $85^2$: $8\times9=72$, then 25, giving 7225.

%chk 53**2 == 2809 and 96**2 == 9216 and 85**2 == 7225

**Useful roots.** $\sqrt2=1.414,\ \sqrt3=1.732,\ \sqrt5=2.236,\ \sqrt6=2.449,\ \sqrt7=2.646,\ \sqrt{10}=3.162$.

## Square root of a perfect square

1. The last digit gives two choices: 1→1,9; 4→2,8; 9→3,7; 6→4,6; 5→5; 0→0.
2. Remove the last two digits. The largest square inside the rest gives the first part $a$.
3. Compare the rest with $a(a+1)$: smaller means the smaller digit, larger means the larger digit.

**Example.** $\sqrt{7396}$: last digit 6, so 4 or 6. $73$ holds $8^2$. $8\times9=72<73$, so take 6. The root is 86.

%chk 86**2 == 7396

**Cube root.** The last digit of the root is fixed: 2↔8 and 3↔7 swap; the others stay. Remove three digits; the largest cube inside the rest gives the first digit. $\sqrt[3]{39304}$: last digit 4; 39 holds $3^3$; the root is 34.

%chk 34**3 == 39304

## Fast multiplication

| Case | Method | Example |
|:---|:-----|:----|
| ×5, ×25, ×125 | ÷2, ÷4, ÷8 with zeros | $48\times25=1200$ |
| ×11 | add neighbouring digits | $63\times11=693$ |
| ×99 | ×100 minus one | $47\times99=4653$ |
| same distance from a middle | $m^2-d^2$ | $47\times53=2500-9=2491$ |
| near 100 | cross-add, then multiply the gaps | $97\times94=9118$ |

%chk 97*94 == 9118 and 47*53 == 2491

## Percentages in the head

Break into 10%, 5% and 1%. $17\%$ of $640=64+32+12.8=108.8$. Also $x\%$ of $y=y\%$ of $x$: $36\%$ of $25=25\%$ of $36=9$.

%chk near(.17*640, 108.8, 1e-9)

## Order, signs and equations

- Order of operations: brackets, "of", division and multiplication from left to right, then addition and subtraction. See {{REF simplification}}.
- $(-)\times(-)=(+)$, and $(-)\times(+)=(-)$.
- To solve an equation, do the same thing to both sides. A term that crosses the equals sign changes its sign.
- If $\frac ab=\frac cd$, then $ad=bc$.
- To compare $\frac ab$ and $\frac cd$, compare $ad$ with $bc$.

## Working with options

1. **Check the last digit** or the digit sum when the options are close.
2. **Check a factor.** If the answer must be a multiple of 7, cross out the rest.
3. **Put the option back** when the question is an equation or a condition.
4. **Take easy numbers.** Use 100 for a percentage, the LCM for work and distance, 1 for a variable.

::: trap
Taking easy numbers is safe only when the answer is the same for every permitted value. Make sure your value obeys all conditions and does not make a denominator zero.
:::

## Approximation

Round one factor up and the other down so that the errors cancel. Before you round, look at the gap between the options.

## Units

| Quantity | Conversion |
|:--|:------|
| Length | 1 km = 1000 m; 1 m = 100 cm |
| Area | 1 m² = 10,000 cm²; 1 hectare = 10,000 m² |
| Volume | 1 m³ = 1000 litres; 1 litre = 1000 cm³ |
| Speed | km/h × $\frac5{18}$ = m/s |
| Numbers | 1 lakh = $10^5$; 1 crore = $10^7$; 1 million = $10^6$ |

## Symbols

| Symbol | Meaning | Symbol | Meaning |
|:--|:----|:--|:----|
| $\sim$ | similar | $\cong$ | congruent |
| $\parallel$ | parallel | $\perp$ | perpendicular |
| $\Rightarrow$ | so, it follows | $\propto$ | proportional to |
| $\lvert x\rvert$ | size without sign | $\sum$ | sum of |
| $\triangle$ | triangle | $\pm$ | plus or minus |

::: recall
**Quick recall**

1. $\frac58$ as a percent?
2. $37\frac12\%$ of 240?
3. $\sqrt{5776}$?
4. $98^2$?

*Answers:* 1. $62\frac12\%$. 2. 90. 3. 76. 4. 9604.
:::

%chk 76**2 == 5776 and 98**2 == 9604
