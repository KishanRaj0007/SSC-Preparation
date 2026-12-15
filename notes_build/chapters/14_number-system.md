# Number System

{{STATS}}

## 1. Core Concepts

- **Natural** $\{1,2,\dots\}$, **whole** (adds 0), **integers**, **rationals** $\frac pq$ ($q\ne0$), **irrationals** ($\sqrt2$, $\pi$). 1 is neither prime nor composite; 2 is the only even prime.
- **Division algorithm:** $N = dq + r$, $0\le r<d$.
- **Prime factorisation** $N = p^a q^b r^c$ drives factor counts, sums, HCF/LCM and perfect-square tests.
- **Remainders multiply and add:** $(a\cdot b)\bmod n = (a\bmod n)(b\bmod n)\bmod n$. Negative remainders are allowed while working.
- **Unit digits repeat** with period 4 for 2, 3, 7, 8; period 2 for 4 and 9; 0, 1, 5, 6 never change.

## 2. Formula & Identity Sheet

| Divisible by | Test |
|---|---|
| 3 / 9 | digit sum divisible by 3 / 9 |
| 4 / 8 | last 2 / last 3 digits divisible by 4 / 8 |
| 6, 12, 15, 18, 24, 36, 72 | co-prime pairs: 2·3, 3·4, 3·5, 2·9, 3·8, 4·9, 8·9 |
| 7 | double the last digit, subtract from the rest; repeat |
| 11 | (sum of odd-place digits) − (sum of even-place digits) is 0 or a multiple of 11 |
| 13 | add 4 × last digit to the rest; repeat |
| 7, 11, 13 together | 1001 = 7·11·13; any $abcabc$ is divisible by all three |

| Quantity | Formula |
|---|---|
| Number of factors of $p^aq^br^c$ | $(a+1)(b+1)(c+1)$ |
| Sum of factors | $\frac{p^{a+1}-1}{p-1}\cdot\frac{q^{b+1}-1}{q-1}\cdots$ |
| Numbers with exactly 3 factors | squares of primes ($4, 9, 25, 49, \dots$) |
| Odd number of factors | perfect squares only |
| Trailing zeros in $n!$ | $\left\lfloor\frac n5\right\rfloor+\left\lfloor\frac n{25}\right\rfloor+\left\lfloor\frac n{125}\right\rfloor+\cdots$ |
| Multiples of $k$ from 1 to $N$ | $\left\lfloor\frac Nk\right\rfloor$ |
| Divisible by $a$ or $b$ | $\lfloor\frac Na\rfloor + \lfloor\frac Nb\rfloor - \lfloor\frac N{\text{lcm}(a,b)}\rfloor$ |
| $x^n - a^n$ | divisible by $x-a$ always; by $x+a$ when $n$ is even |
| $x^n + a^n$ | divisible by $x+a$ when $n$ is odd |
| Fermat | $a^{p-1}\equiv1 \pmod p$ for prime $p$ not dividing $a$ |
| Sum $1+2+\dots+n$; squares; cubes | $\frac{n(n+1)}2$; $\frac{n(n+1)(2n+1)}6$; $\left[\frac{n(n+1)}2\right]^2$ |
| Sum of first $n$ odd numbers | $n^2$ |
| Recurring decimal $0.\overline{ab}$ | $\frac{ab}{99}$; $0.a\overline{b} = \frac{ab-a}{90}$ |
| Product of $n$ consecutive integers | divisible by $n!$ |

## 3. SSC Shortcuts & Fast Methods

::: box
**Remainder by "near-multiples".** $\frac{17^{23}}{16}$: $17 \equiv 1$ → remainder 1. $\frac{2^{31}}{5}$: $2^4=16\equiv1$ → $2^{31} = (2^4)^7\cdot2^3 \equiv 8 \equiv 3$. Push the base to $\pm1$ whenever possible.
:::

- **Unit digit:** divide the power by 4, use the remainder (remainder 0 → use 4). $7^{95}$: $95 = 4\cdot23+3$ → unit digit of $7^3$ = 3.
- **Largest $n$-digit number divisible by $d$:** $10^n-1-\left((10^n-1)\bmod d\right)$. Smallest: $10^{n-1} + (d - (10^{n-1}\bmod d))$ if not already divisible.
- **Successive division** (by $a$, then $b$; remainders $r_1, r_2$): $N = r_1 + a\,r_2$ for the smallest such number (quotient 1 at the end gives the next).
- **Divisibility by 24:** test 3 and 8 separately; $n(n+1)(n+2)$ is divisible by 6; the product of 4 consecutive integers by 24.
- **$a^2-b^2$ simplification:** $\frac{(0.67)^2-(0.33)^2}{0.67-0.33} = 0.67+0.33 = 1$.
- **Find unknown digits:** for "$52x4y$ divisible by 36", force 4 (last two digits) and 9 (digit sum); test the options.

::: trap
**When the shortcut fails:** the 3, 9 and 11 rules don't tell you the remainder for 11 beyond "alternating sum mod 11" — subtract carefully (it can be negative). "Divisible by 6 or 8 but not 24": numbers divisible by both 6 and 8 are exactly the multiples of 24, so count multiples of 6 and 8 and subtract **twice** the multiples of 24.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Divisibility & remainders | "is divisible by", "remainder when … is divided by" | rules table; reduce base to $\pm1$ |
| Unknown digit | "if 7x8y is divisible by 72" | split into co-prime tests |
| Unit / last digit | "unit digit of $3^{65}\times6^{59}\times7^{71}$" | cyclicity 4 |
| Factors & primes | "number of factors", "exactly three divisors", "sum of factors" | prime factorisation |
| Counting multiples | "how many numbers between 100 and 500 divisible by 7 and 11" | divisible by 77; floors |
| Largest / smallest n-digit | "largest 5-digit number divisible by 47" | subtract remainder |
| Series & sums | "sum of all even numbers from …" | AP: $\frac n2(a+l)$ |
| Recurring decimals | "$0.\overline{36}$ as a fraction" | 99/90 rule |

::: trap
**Common traps:** (1) "Between 100 and 500" usually excludes both ends — check. (2) A number divisible by 4 and 6 is not necessarily divisible by 24 (they are not co-prime): use 3 and 8. (3) In remainder questions with negative remainders, add the divisor back at the end.
:::

{{NOTES}}
