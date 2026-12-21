# Surds and Indices

{{HEAD}}

## What this chapter does

An **index** (power) counts repeated multiplication. A **surd** is a root that does not come out exactly, such as $\sqrt2$. The two are the same idea, because a root is a fractional power. The skills here (simplifying, rationalising, spotting a perfect square under a root) are used constantly in {{REF algebra}}, {{REF trigonometry}} and {{REF geometry}}.

{{CONCEPTS}}

## Foundations

### Laws of indices

$a^3\times a^2=(a\cdot a\cdot a)(a\cdot a)=a^5$: multiplying adds the indices. The remaining laws follow from this one.

::: f
$$a^m\times a^n=a^{m+n},\qquad \frac{a^m}{a^n}=a^{m-n},\qquad (a^m)^n=a^{mn}$$
$$a^0=1\ (a\neq0),\qquad a^{-n}=\frac1{a^n},\qquad a^{\frac1n}=\sqrt[n]a,\qquad a^{\frac mn}=\sqrt[n]{a^m}$$
$$(ab)^n=a^nb^n,\qquad \left(\frac ab\right)^{-n}=\left(\frac ba\right)^n$$
:::

**Why $a^0=1$.** $\frac{a^3}{a^3}$ is 1, and by the second law it is also $a^{3-3}=a^0$.

::: trap
$(a^m)^n=a^{mn}$, but $a^{m^n}$ means $a^{(m^n)}$. So $(2^3)^2=2^6=64$, whereas $2^{3^2}=2^9=512$.
:::

### Working with surds

::: f
$$\sqrt{ab}=\sqrt a\,\sqrt b,\qquad \sqrt{\frac ab}=\frac{\sqrt a}{\sqrt b},\qquad (\sqrt a+\sqrt b)(\sqrt a-\sqrt b)=a-b$$
$$(\sqrt a\pm\sqrt b)^2=a+b\pm2\sqrt{ab}$$
:::

Only **like** surds can be added: $3\sqrt2+5\sqrt2=8\sqrt2$. But $\sqrt2+\sqrt3$ cannot be joined, and it is **not** $\sqrt5$.

Values worth knowing: $\sqrt2\approx1.414$, $\sqrt3\approx1.732$, $\sqrt5\approx2.236$, $\sqrt6\approx2.449$, $\sqrt7\approx2.646$, $\sqrt{10}\approx3.162$.

## Problem patterns

### [[surd-indices-laws]]

**Method.** Bring everything to the **same base**. Then compare or combine the indices.

::: pyq 1-20221201-S2-M11 = $x^4$
Simplify $x^9\times x^5\times x^{-4}\times x^0\times x^{-6}$.
--
Add the indices: $9+5-4+0-6=4$. The result is $x^4$.
:::

**Variation: exponential equation.** If $a^m=a^n$ then $m=n$. For $\sqrt{3^n}=2187$: $\ 3^{n/2}=3^7$, so $n=14$.

%chk 3**7 == 2187

**Variation: equal powers with different bases.** Name the common value $k$.

::: pyq 1-20200303-S1-M08 = 3
If $x^{2a}=y^{2b}=z^{2c}\neq0$ and $x^2=yz$, then the value of $\dfrac{ab+bc+ca}{bc}$ is:
--
Let each equal $k$. Then $x=k^{\frac1{2a}}$, $y=k^{\frac1{2b}}$, $z=k^{\frac1{2c}}$.

$x^2=yz$ gives $\frac1a=\frac1{2b}+\frac1{2c}=\frac{b+c}{2bc}$, so $a(b+c)=2bc$.

$\dfrac{ab+ca+bc}{bc}=\dfrac{2bc+bc}{bc}=3$.
:::

**Variation: decimals under roots.** Write them as powers of integers over powers of ten: $0.000008=(0.02)^3$, $0.0016=(0.2)^4$.

### [[surd-like-terms]]

**Method.** Take the largest square factor out of each root, then collect like surds.

::: pyq 1-20250914-S3-M23 = $6\sqrt2$
Simplify: $\sqrt{50}+\sqrt{18}-\sqrt8$
--
$5\sqrt2+3\sqrt2-2\sqrt2=6\sqrt2$.
:::

**Variation: a value is given.** Express both quantities as multiples of the same surd and compare.

::: pyq 1-20220420-S3-M17 = 34.64
If $5\sqrt3+\sqrt{75}=17.32$, then the value of $14\sqrt3+\sqrt{108}$ is:
--
$\sqrt{75}=5\sqrt3$, so $10\sqrt3=17.32$. $\sqrt{108}=6\sqrt3$, so we need $20\sqrt3=2\times17.32=34.64$.
:::

### [[surd-rationalise]]

**Idea.** A root in the denominator is awkward. Multiply top and bottom by the **conjugate** (same terms, opposite sign), and the denominator becomes $a-b$.

::: f
$$\frac1{\sqrt a+\sqrt b}=\frac{\sqrt a-\sqrt b}{a-b}$$
:::

::: pyq 1-20221202-S1-M07 = 322
If $x=\dfrac{\sqrt5-2}{\sqrt5+2}$, then the value of $x^2+x^{-2}$ is:
--
Multiply by $\sqrt5-2$: $x=\frac{(\sqrt5-2)^2}{5-4}=9-4\sqrt5$. Its reciprocal is $9+4\sqrt5$.

$x+\frac1x=18$, so $x^2+\frac1{x^2}=18^2-2=322$.
:::

**Variation: componendo and dividendo.** If $\frac{A+B}{A-B}=\frac k1$, then $\frac AB=\frac{k+1}{k-1}$. It removes the messy fraction in one step.

::: pyq 1-20250920-S1-M01 = $\frac{12}5$
Find the value of $x$ in given equation: $\dfrac{\sqrt{3+x}+\sqrt{3-x}}{\sqrt{3+x}-\sqrt{3-x}}=2$
--
By componendo and dividendo, $\dfrac{\sqrt{3+x}}{\sqrt{3-x}}=\dfrac{2+1}{2-1}=3$. Square: $3+x=9(3-x)$, so $10x=24$ and $x=\frac{12}5$.
:::

::: fast
**Chains.** $\frac1{\sqrt1+\sqrt2}+\frac1{\sqrt2+\sqrt3}+\cdots+\frac1{\sqrt{n-1}+\sqrt n}=\sqrt n-1$. Each term becomes a difference and the middle terms cancel.
:::

### [[surd-nested]]

**Type 1: roots inside roots with exact values.** Work from the innermost root.

::: pyq 2-20230306-M06 = $\frac29$
Simplify the following. $\dfrac{\sqrt{10+\sqrt{25+\sqrt{108+\sqrt{154+\sqrt{225}}}}}}{\sqrt{16+19.25\times4^2}}$
--
Numerator: $\sqrt{225}=15$; $\sqrt{169}=13$; $\sqrt{121}=11$; $\sqrt{36}=6$; $\sqrt{16}=4$.

Denominator: $19.25\times16=308$ and $\sqrt{324}=18$. The value is $\frac4{18}=\frac29$.
:::

**Type 2: $\sqrt{a\pm2\sqrt b}$.** Find two numbers whose **sum is $a$** and **product is $b$**. Then

::: f
$$\sqrt{(p+q)\pm2\sqrt{pq}}=\sqrt p\pm\sqrt q\qquad(p>q)$$
Make sure there is a 2 in front of the inner root. If not, create one: $\sqrt{12+6\sqrt3}=\sqrt{12+2\sqrt{27}}$.
:::

::: pyq 1-20250917-S1-M01 = $3+\sqrt3$
Simplify: $\sqrt{12+6\sqrt3}$
--
$6\sqrt3=2\sqrt{27}$. We need sum 12 and product 27: 9 and 3. So the root is $\sqrt9+\sqrt3=3+\sqrt3$.
:::

::: pyq 2-20190912-M17 = 5.9
If $\sqrt{10-2\sqrt{21}}+\sqrt{8+2\sqrt{15}}=\sqrt a+\sqrt b$, where $a$ and $b$ are positive integers, then the value of $\sqrt{ab}$ is closest to:
--
$\sqrt{10-2\sqrt{21}}=\sqrt7-\sqrt3$ and $\sqrt{8+2\sqrt{15}}=\sqrt5+\sqrt3$. The sum is $\sqrt7+\sqrt5$, so $\sqrt{ab}=\sqrt{35}\approx5.9$.
:::

**Type 3: infinite roots.** If $x=\sqrt{n+\sqrt{n+\sqrt{n+\cdots}}}$, the inside repeats itself, so $x^2=n+x$. For $n=k(k+1)$ the answer is $k+1$ with plus signs and $k$ with minus signs. For example, $\sqrt{12+\sqrt{12+\cdots}}=4$.

%chk 4**2 == 12+4

### [[surd-compare-order]]

**Surds.** Raise all to the LCM of the root orders and compare whole numbers.

::: pyq 2-20180218-M11 = Only III
Which of the following statement(s) is/are true?

I. $(65)^{\frac16}>(17)^{\frac14}>(12)^{\frac13}$ $\quad$ II. $(17)^{\frac14}>(65)^{\frac16}>(12)^{\frac13}$ $\quad$ III. $(12)^{\frac13}>(17)^{\frac14}>(65)^{\frac16}$
--
Raise each to the 12th power: $65^2=4225$, $17^3=4913$, $12^4=20736$. So $12^{\frac13}>17^{\frac14}>65^{\frac16}$, and it is statement III that is true.
:::

**Sums or differences of surds.** For equal totals under the roots, such as $\sqrt{11}+\sqrt7$ and $\sqrt{10}+\sqrt8$, square them: both begin with 18, and the larger product wins. So $\sqrt{10}+\sqrt8$ is larger. For differences with equal gaps, the pair with **smaller** numbers is larger: $\sqrt7-\sqrt5>\sqrt{11}-\sqrt9$.

%chk sqrt(10)+sqrt(8) > sqrt(11)+sqrt(7) and sqrt(7)-sqrt(5) > sqrt(11)-sqrt(9)

**Fractions.** Compare with an easy benchmark such as $\frac12$ first. Then cross-multiply only the close ones.

::: pyq 1-20240925-S1-M25 = $\frac{41}{80}$
Which of the following fractions is the largest? $\frac37,\ \frac7{53},\ \frac{41}{80},\ \frac{29}{79}$
--
$\frac37$, $\frac7{53}$ and $\frac{29}{79}$ are all below $\frac12$. Only $\frac{41}{80}$ is above it, so it is the largest.
:::

## Common mistakes

- Writing $\sqrt{a+b}=\sqrt a+\sqrt b$, or $\sqrt{a^2+b^2}=a+b$. Both are false.
- Taking $\sqrt{x^2}$ as $x$ when $x$ is negative. It is $|x|$.
- In Type 2 nested roots, forgetting to create the factor 2.
- Writing $\sqrt3-\sqrt7$ for $\sqrt{10-2\sqrt{21}}$. A square root is never negative, so the larger root comes first.

## Revision sheet

| Need | Use |
|:----|:-------------|
| Same base | add, subtract or multiply the indices |
| $a^{-n}$, $a^{1/n}$ | $\frac1{a^n}$, $\ \sqrt[n]a$ |
| Denominator with roots | multiply by the conjugate |
| $\frac{A+B}{A-B}=k$ | $\frac AB=\frac{k+1}{k-1}$ |
| $\sqrt{a\pm2\sqrt b}$ | $\sqrt p\pm\sqrt q$ with $p+q=a,\ pq=b$ |
| Infinite root, $n=k(k+1)$ | $+$ gives $k+1$; $-$ gives $k$ |
| Compare roots | raise to the LCM of the orders |

{{PRIORITY}}

::: recall
**Quick recall**

1. Simplify $\sqrt{7+4\sqrt3}$.
2. Rationalise $\frac1{\sqrt7-\sqrt6}$.
3. Which is larger, $\sqrt[3]4$ or $\sqrt[4]6$?

*Answers:* 1. $2+\sqrt3$. 2. $\sqrt7+\sqrt6$. 3. 12th powers are $256$ and $216$, so $\sqrt[3]4$.
:::

%chk near(sqrt(7+4*sqrt(3)), 2+sqrt(3), 1e-9) and 4**4 == 256 and 6**3 == 216
