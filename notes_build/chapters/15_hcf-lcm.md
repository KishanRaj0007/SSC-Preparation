# HCF & LCM

{{STATS}}

## 1. Core Concepts

- **HCF** (GCD): the largest number dividing all the given numbers — lowest powers of common primes.
- **LCM**: the smallest number divisible by all of them — highest powers of all primes.
- For two numbers, $\text{HCF}\times\text{LCM} = a\times b$. **Not** true for three numbers in general.
- HCF always divides LCM. Co-prime numbers have HCF 1 and LCM equal to their product.

## 2. Formula & Identity Sheet

| Situation | Formula |
|---|---|
| Two numbers | $\text{HCF}\cdot\text{LCM} = ab$ |
| Numbers with HCF $h$ | $a = hx$, $b = hy$, $\gcd(x,y)=1$, $\text{LCM} = hxy$ |
| HCF of fractions | $\frac{\text{HCF of numerators}}{\text{LCM of denominators}}$ |
| LCM of fractions | $\frac{\text{LCM of numerators}}{\text{HCF of denominators}}$ |
| Decimals | make equal decimal places, work as integers, put the point back |
| Largest number dividing $a, b, c$ leaving the **same** remainder | HCF of $(b-a), (c-b), (c-a)$ |
| Largest number dividing $a, b, c$ leaving remainders $r_1, r_2, r_3$ | HCF of $(a-r_1), (b-r_2), (c-r_3)$ |
| Smallest number which, divided by $x, y, z$, leaves remainder $r$ each time | $\text{LCM}(x,y,z) + r$ |
| Leaves remainders $x-k, y-k, z-k$ (a constant shortfall $k$) | $\text{LCM}(x,y,z) - k$ |
| Smallest such number that is also divisible by $d$ | $\text{LCM}\cdot m + r$, choose the least $m$ that makes it divisible by $d$ |
| Bells/lights at intervals $a, b, c$ | together again after $\text{LCM}(a,b,c)$ |
| Pairs of numbers with HCF $h$ and LCM $L$ | co-prime splits $x\cdot y = \frac Lh$; count $=2^{k-1}$, $k$ = number of distinct primes of $\frac Lh$ |
| HCF/LCM of polynomials | factorise; HCF = common factors (lowest powers), LCM = all factors (highest powers) |

## 3. SSC Shortcuts & Fast Methods

::: box
**HCF via differences.** $\gcd(a, b) = \gcd(a, b-a)$. HCF of 1095 and 1168: difference 73, and 73 divides both → HCF 73. Test the difference (or its factors) first.
:::

- **Given HCF $h$ and sum $S$:** $x + y = \frac{S}{h}$ with $x, y$ co-prime → count the co-prime splits.
- **Given HCF and LCM, find the other number:** $b = \frac{h\cdot L}{a}$.
- **Ratio given:** numbers $3k, 4k$, LCM $= 12k$ → $k$ from the given LCM.
- **Tiles / plots:** largest square tile for an $a\times b$ floor = HCF; fewest tiles $=\frac{ab}{\text{HCF}^2}$.
- **Containers / bags:** largest equal packet size = HCF of the quantities.

::: trap
**When the shortcut fails:** $\text{HCF}\cdot\text{LCM}=$ product only for **two** numbers. The "same remainder" rule takes HCF of the **differences**, not of the numbers. In the "$\text{LCM}-k$" pattern the shortfall must be the same for every divisor (e.g. remainders 3, 4, 5 for divisors 4, 5, 6 → shortfall 1).
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| HCF & LCM | "HCF and LCM of two numbers are …" | $ab = hL$; $a=hx$, $b=hy$ |
| HCF of fractions / decimals | "HCF of $\frac23, \frac89, \frac{10}{27}$", "LCM of 0.6, 1.2, 0.18" | fraction rules; scale decimals |
| Remainder conditions | "leaves remainder 5 in each case", "the least number which when divided by" | $\text{LCM}+r$ or HCF of differences |
| Co-prime pairs | "how many pairs of numbers with HCF 16 and sum 384" | co-prime split count |
| Tiles, bells, rows | "ring together", "largest tile", "minimum number of rows" | LCM / HCF |
| Polynomials | "LCM of $x^2-1$ and $x^2+2x+1$" | factorise |

::: trap
**Common traps:** (1) Bells "ring together at 12 noon; how many times in the next hour" — count includes or excludes 12:00 as asked. (2) HCF of fractions: reduce each fraction to lowest terms first. (3) "Ratio of two numbers 3 : 4, HCF 5" → numbers 15 and 20 (HCF equals $k$ when the ratio terms are co-prime).
:::

{{NOTES}}
