# Algebra

{{STATS}}

## 1. Core Concepts

- **Identities** hold for all values; **equations** hold for particular values. SSC algebra is mostly identities used to evaluate expressions quickly.
- **Value putting:** if an identity-type question has a unique answer, any values satisfying the condition give it — choose simple ones ($x=1$, $a=b=c$, $a=1,b=-1,c=0$).
- **Linear equations in two variables** represent lines; a pair has one, none or infinitely many solutions.
- **Quadratic** $ax^2+bx+c=0$: roots $\frac{-b\pm\sqrt{b^2-4ac}}{2a}$; sum $-\frac ba$, product $\frac ca$.

## 2. Formula & Identity Sheet

| Identity | Formula |
|---|---|
| $(a+b+c)^2$ | $a^2+b^2+c^2+2(ab+bc+ca)$ |
| $(a\pm b)^3$ | $a^3\pm b^3\pm3ab(a\pm b)$ |
| $a^3+b^3+c^3-3abc$ | $(a+b+c)(a^2+b^2+c^2-ab-bc-ca)$ |
| … also equals | $\frac12(a+b+c)\left[(a-b)^2+(b-c)^2+(c-a)^2\right]$ |
| If $a+b+c=0$ | $a^3+b^3+c^3=3abc$; $a^2+b^2+c^2 = -2(ab+bc+ca)$ |
| If $a^2+b^2+c^2=ab+bc+ca$ | $a=b=c$ |
| $a^4+a^2b^2+b^4$ | $(a^2+ab+b^2)(a^2-ab+b^2)$ |
| $x+\frac1x = k$ | $x^2+\frac1{x^2} = k^2-2$, $x^3+\frac1{x^3} = k^3-3k$ |
| $x-\frac1x = k$ | $x^2+\frac1{x^2} = k^2+2$, $x^3-\frac1{x^3} = k^3+3k$ |
| $x^4+\frac1{x^4}$ | $\left(x^2+\frac1{x^2}\right)^2-2$ |
| $x^5+\frac{1}{x^5}$ | $\left(x^2+\frac{1}{x^2}\right)\left(x^3+\frac{1}{x^3}\right)-\left(x+\frac1x\right)$ |
| $x+\frac1x=2$ | $x=1$ (then every $x^n+\frac1{x^n}=2$) |
| $x+\frac1x=-2$ | $x=-1$ |
| $x+\frac1x=1$ | $x^3=-1$, so $x^3+\frac{1}{x^3}=-2$ |
| $x+\frac1x=\sqrt3$ | $x^6 = -1$ |
| $a_1x+b_1y=c_1$, $a_2x+b_2y=c_2$: unique solution | $\frac{a_1}{a_2}\ne\frac{b_1}{b_2}$ |
| No solution (parallel lines) | $\frac{a_1}{a_2}=\frac{b_1}{b_2}\ne\frac{c_1}{c_2}$ |
| Infinitely many | $\frac{a_1}{a_2}=\frac{b_1}{b_2}=\frac{c_1}{c_2}$ |
| Quadratic: real & distinct / equal / no real roots | $D=b^2-4ac>0$ / $=0$ / $<0$ |
| Remainder theorem | $p(x)\div(x-a)$ leaves $p(a)$ |
| Min of $x+\frac{1}{x}$ ($x>0$); AM–GM | 2; $\frac{a+b}2\ge\sqrt{ab}$ |

## 3. SSC Shortcuts & Fast Methods

::: box
**Cube the given.** $x+\frac1x = 2\sqrt3$ → $x^3+\frac1{x^3} = (2\sqrt3)^3 - 3(2\sqrt3) = 24\sqrt3-6\sqrt3 = 18\sqrt3$. Square for degree 2, cube for degree 3, multiply the two for degree 5.
:::

- **Divide to create $x+\frac1x$:** $x^2-5x+1=0$ → divide by $x$: $x+\frac1x = 5$.
- **$x^2+\frac{1}{x^2}$ to $x-\frac1x$:** $x-\frac1x = \pm\sqrt{x^2+\frac1{x^2}-2}$ (sign from context).
- **Expressions like $\frac{x^4+1}{x^2}$:** $= x^2+\frac1{x^2}$; $\frac{x^6+1}{x^3} = x^3+\frac1{x^3}$.
- **$a+b+c=0$ spotting:** $x+3y+2 = 0$ hides $a=x$, $b=3y$, $c=2$ → $x^3+27y^3+8 = 18xy$.
- **Value putting** for symmetric conditions: $a+b+c = 0$ → try $a=1,b=1,c=-2$; $\frac{a}{b}=\frac{b}{c}$ → try $a=1,b=2,c=4$. Check two sets if options are close.
- **Ratios like $\frac{2x+3y}{3x-2y}$ given $x:y=3:4$** → put $x=3$, $y=4$.

::: trap
**When the shortcut fails:** value putting fails if the condition does not fix the answer (then two trial sets give different results — fall back to algebra). $x+\frac1x\ge2$ only for $x>0$. When squaring both sides, check roots back in the original equation (extraneous roots).
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Algebraic identities ($x+\frac1x$ type) | "if $x+\frac1x = \dots$, find $x^3+\frac1{x^3}$" | square / cube table |
| $a^3+b^3+c^3-3abc$ | three cubes, or $a+b+c$ given | factor identity; $a+b+c=0$ |
| Simplify with identities | big fractions with $a^3\pm b^3$ or $a^2-b^2$ | factorise and cancel |
| Linear equations / consistency | "has no solution", "infinitely many solutions", "value of k" | coefficient ratios |
| Systems of 2–3 equations | "$2x+3y=12$, $3x-y=7$" | elimination; add all equations for symmetric systems |
| Quadratic roots | "if α, β are roots", "sum of squares of roots" | $\alpha+\beta$, $\alpha\beta$ |
| Polynomial remainder | "remainder when $p(x)$ is divided by $x-2$" | $p(2)$ |
| Max / min values | "minimum value of $x^2-6x+11$" | complete the square: $(x-3)^2+2$ → 2 |

::: trap
**Common traps:** (1) $(a+b)^2\ne a^2+b^2$. (2) Squaring $x-\frac1x$ gives $x^2+\frac1{x^2}-2$, not $+2$. (3) In ratio questions the answer may need $x:y$ to be substituted as $3k, 4k$ — the $k$ cancels only in homogeneous expressions.
:::

{{NOTES}}
