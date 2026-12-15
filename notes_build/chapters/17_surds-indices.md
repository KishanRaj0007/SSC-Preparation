# Surds & Indices

{{STATS}}

## 1. Core Concepts

- **Indices (exponents):** $a^m$ means $a$ multiplied $m$ times; the laws below extend this to zero, negative and fractional powers.
- **Surd:** an irrational root of a rational number, e.g. $\sqrt2$, $\sqrt[3]{5}$. $\sqrt[n]{a} = a^{1/n}$.
- **Like surds** have the same irrational part ($3\sqrt2$, $5\sqrt2$) and can be added.
- **Rationalising** removes a surd from the denominator using the conjugate $a\pm\sqrt b \to a\mp\sqrt b$.

## 2. Formula & Identity Sheet

| Law | Formula |
|---|---|
| Product / quotient | $a^m a^n = a^{m+n}$, $\frac{a^m}{a^n} = a^{m-n}$ |
| Power of a power | $(a^m)^n = a^{mn}$ |
| Zero / negative power | $a^0=1$ ($a\ne0$), $a^{-n} = \frac1{a^n}$ |
| Fractional power | $a^{p/q} = \sqrt[q]{a^p}$ |
| Same base | $a^x = a^y \Rightarrow x=y$ ($a\ne0, \pm1$) |
| Surd products | $\sqrt a\sqrt b = \sqrt{ab}$, $\frac{\sqrt a}{\sqrt b} = \sqrt{\frac ab}$ |
| Rationalise | $\frac{1}{\sqrt a\pm\sqrt b} = \frac{\sqrt a\mp\sqrt b}{a-b}$ |
| Square root of $a+2\sqrt b$ | $\sqrt x+\sqrt y$ with $x+y=a$, $xy=b$ |
| Square root of $a+\sqrt c$ | write $\sqrt c = 2\sqrt{c/4}$ first |
| $\sqrt{x\sqrt{x\sqrt{x\cdots}}}$ (infinite) | $x$ |
| $\sqrt{x\sqrt{x\sqrt x}}$ ($n$ roots) | $x^{1-\frac{1}{2^n}}$ |
| $\sqrt{x+\sqrt{x+\sqrt{x+\cdots}}}$ | $\frac{1+\sqrt{1+4x}}{2}$ (if $x = n(n+1)$, answer $n+1$) |
| $\sqrt{x-\sqrt{x-\sqrt{x-\cdots}}}$ | $\frac{-1+\sqrt{1+4x}}{2}$ (if $x = n(n+1)$, answer $n$) |

## 3. SSC Shortcuts & Fast Methods

::: box
**Nested root in one step.** $\sqrt{12+6\sqrt3} = \sqrt{12+2\sqrt{27}}$: find $x+y = 12$, $xy = 27$ → $9, 3$ → $\sqrt9+\sqrt3 = 3+\sqrt3$.
:::

- **Compare surds:** raise to the LCM of the root orders: $\sqrt[3]4$ vs $\sqrt[4]{6}$ → 12th powers: $4^4 = 256$ vs $6^3 = 216$ → $\sqrt[3]4$ is larger.
- **Compare $\sqrt a+\sqrt b$ with $\sqrt c+\sqrt d$ when $a+b = c+d$:** the pair closer together is larger ($\sqrt5+\sqrt7 > \sqrt3+\sqrt9$).
- **Compare $\sqrt{a+1}-\sqrt a$:** decreases as $a$ increases ($=\frac1{\sqrt{a+1}+\sqrt a}$).
- **Componendo–dividendo with roots:** $\frac{\sqrt{7+x}+\sqrt{7-x}}{\sqrt{7+x}-\sqrt{7-x}} = 4$ → $\frac{\sqrt{7+x}}{\sqrt{7-x}} = \frac53$ → $\frac{7+x}{7-x} = \frac{25}9$ → $x = \frac{56}{17}$.
- **Equal bases:** convert all to primes: $8^{x} = 32^{x-1}$ → $3x = 5x-5$ → $x = 2.5$.

::: trap
**When the shortcut fails:** the $x+y=a$, $xy=b$ method needs the surd written as **$2\sqrt b$** — adjust the coefficient first. Comparing $\sqrt a + \sqrt b$ by "closer pair is larger" only works when the sums $a+b$ and $c+d$ are equal.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Nested surds | $\sqrt{a+2\sqrt b}$, $\sqrt{a-\sqrt c}$ | $x+y=a$, $xy=b$ |
| Rationalisation | $\frac1{7+\sqrt2}$, sums of such fractions | conjugate; telescoping |
| Comparison / ordering | "which is the largest", "arrange in ascending order" | LCM powers; closer-pair rule |
| Index equations | "$2^{x+3}=32$", "$(0.25)^{x}=16$" | same prime base |
| Infinite roots | $\sqrt{6+\sqrt{6+\cdots}}$ | $\frac{1+\sqrt{1+4x}}2$ |
| Componendo–dividendo with roots | $\frac{\sqrt{a+x}+\sqrt{a-x}}{\sqrt{a+x}-\sqrt{a-x}}=k$ | C–D, then square |

::: trap
**Common traps:** (1) $\sqrt{a+b}\ne\sqrt a+\sqrt b$. (2) $(-8)^{1/3} = -2$ but $\sqrt{-4}$ is not real. (3) $a^{m^n}$ means $a^{(m^n)}$, not $(a^m)^n$.
:::

{{NOTES}}
