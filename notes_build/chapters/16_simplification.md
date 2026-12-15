# Simplification

{{STATS}}

## 1. Core Concepts

- **VBODMAS order:** Vinculum (bar) → Brackets ( ), { }, [ ] from inside out → **Of** → Division → Multiplication → Addition → Subtraction.
- **"Of" binds tighter than ÷ and ×:** $12\div3\text{ of }2 = 12\div6 = 2$, but $12\div3\times2 = 8$.
- Division and multiplication have equal priority and run **left to right** once "of" is done; the same for $+$ and $-$.
- Approximation questions: round each number to a convenient value, then pick the nearest option.

## 2. Formula & Identity Sheet

| Item | Formula / value |
|---|---|
| $(a+b)^2$, $(a-b)^2$ | $a^2\pm2ab+b^2$ |
| $a^2-b^2$ | $(a+b)(a-b)$ |
| $a^3\pm b^3$ | $(a\pm b)(a^2\mp ab+b^2)$ |
| $\frac{a^3+b^3}{a^2-ab+b^2}$ | $a+b$ |
| $\frac{a^3-b^3}{a^2+ab+b^2}$ | $a-b$ |
| $\frac{a^3+b^3+c^3-3abc}{a^2+b^2+c^2-ab-bc-ca}$ | $a+b+c$ |
| If $a+b+c=0$ | $a^3+b^3+c^3=3abc$; e.g. $27^3+10^3-37^3 = 3(27)(10)(-37) = -29970$ |
| $0.\overline{a}$ / $0.\overline{ab}$ | $\frac a9$ / $\frac{ab}{99}$ |
| Square of numbers near 50 / 100 | $(50\pm x)^2 = 2500\pm100x+x^2$; $(100\pm x)^2 = 10000\pm200x+x^2$ |
| Squares ending in 5 | write $n(n+1)$, then append 25 (e.g. $65^2$: $6\cdot7=42$ → 4225) |
| Continued fraction | evaluate from the **bottom** up |
| Digit-sum (casting out 9s) | check $a\times b$ by digit sums mod 9 |

## 3. SSC Shortcuts & Fast Methods

::: box
**Pattern first, arithmetic second.** Before computing, look for an identity: $\frac{(0.25)^3+(0.05)^3}{(0.25)^2-(0.25)(0.05)+(0.05)^2} = 0.25+0.05 = 0.3$. Most "ugly" simplifications are one identity in disguise.
:::

- **$a+b+c=0$ check:** in $x^3+y^3+z^3$ questions, see if the bases add to zero (like $27+10-37$); then the answer is $3xyz$.
- **Option elimination by unit digit or digit sum:** compute only the last digit or the digit sum of the expression and match.
- **Approximation:** $\sqrt{1520}\approx39$, $24.97\%$ of $801\approx\frac14\times800 = 200$; keep errors in opposite directions where possible.
- **Telescoping sums:** $\frac{1}{n(n+1)} = \frac1n - \frac1{n+1}$; $\frac{1}{n(n+2)} = \frac12\left(\frac1n-\frac1{n+2}\right)$.
- **Product of $(1-\frac1{k^2})$ terms:** $\prod_{k=2}^{n}\left(1-\frac{1}{k^2}\right) = \frac{n+1}{2n}$.

::: trap
**When the shortcut fails:** a vinculum (bar) is solved before brackets. "$\div$ of" — compute the "of" first. Telescoping needs a constant gap between the factors in each denominator; for gaps of $d$, multiply by $\frac1d$.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| BODMAS / VBODMAS | long expression with "of", ÷, ×, brackets | strict order; "of" before ÷ |
| Identity-based fractions | cubes and squares of decimals in a fraction | $\frac{a^3\pm b^3}{a^2\mp ab+b^2} = a\pm b$ |
| Approximation | "approximately equal to", "?" in place of a value | round smartly, compare options |
| Recurring decimals | bars over digits | 9s and 0s rule |
| Telescoping series | $\frac1{2\cdot3}+\frac1{3\cdot4}+\dots$ | split into differences |
| Factorial / percentage inside expressions | "5!", "x% of" inside a fraction | evaluate pieces, then simplify |

::: trap
**Common traps:** (1) $-3^2 = -9$ but $(-3)^2 = 9$. (2) Mixed fractions: $2\frac13 = \frac73$, not $2\times\frac13$. (3) $\frac{a}{b}\div\frac{c}{d}\times\frac{e}{f}$ runs left to right.
:::

{{NOTES}}
