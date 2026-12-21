# Trigonometry

{{HEAD}}

## What this chapter does

Trigonometry connects the angles of a right triangle with the ratios of its sides. SSC asks it in three ways: find ratios from one given ratio, simplify with identities, and use angles that add to $90^\circ$. The same ratios then measure towers in {{REF heights-distances}}. You need Pythagoras and the identities of {{REF algebra}}.

{{CONCEPTS}}

## Foundations

### The six ratios

{{FIG right_triangle "The sides are named from the angle: opposite it is the perpendicular P, beside it the base B"}}

::: f
$$\sin\theta=\frac PH,\qquad \cos\theta=\frac BH,\qquad \tan\theta=\frac PB=\frac{\sin\theta}{\cos\theta}$$
$$\operatorname{cosec}\theta=\frac1{\sin\theta}=\frac HP,\qquad \sec\theta=\frac1{\cos\theta}=\frac HB,\qquad \cot\theta=\frac1{\tan\theta}=\frac BP$$
:::

**Why ratios?** All right triangles with the same angle are similar. They may be large or small, but $\frac PH$ stays the same. So the ratio belongs to the angle, not to the triangle.

### Standard values

| $\theta$ | $0^\circ$ | $30^\circ$ | $45^\circ$ | $60^\circ$ | $90^\circ$ |
|:--|:--|:--|:--|:--|:--|
| $\sin\theta$ | 0 | $\frac12$ | $\frac1{\sqrt2}$ | $\frac{\sqrt3}2$ | 1 |
| $\cos\theta$ | 1 | $\frac{\sqrt3}2$ | $\frac1{\sqrt2}$ | $\frac12$ | 0 |
| $\tan\theta$ | 0 | $\frac1{\sqrt3}$ | 1 | $\sqrt3$ | not defined |

**Memory aid.** For sine, write $\frac{\sqrt0}2,\frac{\sqrt1}2,\frac{\sqrt2}2,\frac{\sqrt3}2,\frac{\sqrt4}2$. Cosine is the same list backwards. Tangent is sine ÷ cosine.

They come from two triangles: half an equilateral triangle ($1:\sqrt3:2$) and half a square ($1:1:\sqrt2$).

### The three identities

Divide $P^2+B^2=H^2$ by $H^2$, by $B^2$ and by $P^2$:

::: f
$$\sin^2\theta+\cos^2\theta=1,\qquad \sec^2\theta-\tan^2\theta=1,\qquad \operatorname{cosec}^2\theta-\cot^2\theta=1$$
So $\sec\theta+\tan\theta$ and $\sec\theta-\tan\theta$ are **reciprocals** of each other. The same is true for $\operatorname{cosec}\theta\pm\cot\theta$.
:::

### Complementary angles

The two sharp angles of a right triangle add to $90^\circ$. The perpendicular of one is the base of the other. So "co" ratios swap:

::: f
$$\sin(90^\circ-\theta)=\cos\theta,\qquad \tan(90^\circ-\theta)=\cot\theta,\qquad \sec(90^\circ-\theta)=\operatorname{cosec}\theta$$
:::

## Problem patterns

### [[trig-sub-right-triangle]]

The most asked trigonometry pattern in your bank.

**Method.** Turn the given ratio into two sides, find the third by Pythagoras, then read off anything. Learn the triples: 3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29, 9-40-41, 12-35-37.

::: pyq 1-20240910-S3-M20 = $\frac8{29}$
If $7\tan\theta=3$, and $\theta$ is an acute angle, then $\dfrac{5\sin\theta-\cos\theta}{5\sin\theta+2\cos\theta}$ is equal to:
--
Divide top and bottom by $\cos\theta$: $\dfrac{5\tan\theta-1}{5\tan\theta+2}=\dfrac{\frac{15}7-1}{\frac{15}7+2}=\dfrac8{29}$.
:::

::: fast
If top and bottom are both of the same degree in sine and cosine, put $\sin\theta=P$ and $\cos\theta=B$. The hypotenuse cancels. Here $P=3,\ B=7$: $\frac{15-7}{15+14}$.
:::

**Variation: another quadrant.** Find the size from the triangle, then fix the sign (see {{REF trig-sub-compound-angle}}).

::: pyq 1-20250922-S1-M17 = $-\frac5{12}$
If $\sin A=\frac5{13}$ and $A$ lies in the 2nd quadrant, then find the value of $\sin A\times\sec A$.
--
Size of $\cos A$ is $\frac{12}{13}$; in the 2nd quadrant it is negative. $\sin A\sec A=\tan A=-\frac5{12}$.
:::

### [[trig-sub-standard-values]]

**Method.** Write each value, square carefully, simplify top and bottom separately.

::: pyq 1-20210813-S2-M05 = $\frac{2(\sqrt3-2)}3$
The value of $\dfrac{2\sin^230^\circ\tan60^\circ-3\cos^260^\circ\sec^230^\circ}{4\cot^245^\circ-\sec^260^\circ+\sin^260^\circ+\cos^290^\circ}$ is:
--
Top: $2\cdot\frac14\cdot\sqrt3-3\cdot\frac14\cdot\frac43=\frac{\sqrt3}2-1$. Bottom: $4-4+\frac34+0=\frac34$.

$\frac43\left(\frac{\sqrt3}2-1\right)=\frac{2\sqrt3-4}3=\frac{2(\sqrt3-2)}3$.
:::

::: trap
$\sin^230^\circ$ means $(\sin30^\circ)^2=\frac14$. It is not $\sin900^\circ$.
:::

::: pyq 1-20190607-S3-M09 = 47/24
The value of $\sin^230^\circ\cdot\cos^245^\circ+4\tan^230^\circ+\dfrac{\sin^290^\circ}2+2\cos90^\circ$ is:
--
$\frac14\cdot\frac12+4\cdot\frac13+\frac12+0=\frac{3+32+12}{24}=\frac{47}{24}$.
:::

**Variation: an unknown multiplier.** Put in the values and solve a simple equation.

::: pyq 1-20240913-S1-M01 = 1
If $p(\sqrt3+\cot30^\circ)=\tan^360^\circ-2\sin60^\circ$, then the value of $p$ is:
--
$p\cdot2\sqrt3=3\sqrt3-\sqrt3=2\sqrt3$, so $p=1$.
:::

::: fast
To rebuild the table: $\sin$ of $0,30,45,60,90$ is $\sqrt{\frac04},\sqrt{\frac14},\sqrt{\frac24},\sqrt{\frac34},\sqrt{\frac44}$. Read it backwards for $\cos$, and divide for $\tan$.
:::

### [[trig-sub-solve-angle]]

**Method.** Reduce the equation to **one** ratio, solve it like algebra, reject impossible values ($|\sin\theta|\le1$, $\sec\theta\ge1$ for acute angles).

::: pyq 1-20220412-S3-M01 = 60
$\tan^2A+5\sec A=13$, where $0<A<90^\circ$. Solve for $A$ (in degrees).
--
$\tan^2A=\sec^2A-1$. So $s^2+5s-14=0$, $(s+7)(s-2)=0$. $\sec A=2$, $A=60^\circ$.
:::

**Variation: complementary form.** If $\tan X=\cot Y$ with acute angles, then $X+Y=90^\circ$.

::: pyq 1-20221208-S4-M10 = $30^\circ$
If $\alpha$ is an acute angle, $\tan(4\alpha-50^\circ)=\cot(50^\circ-\alpha)$, then find the value of $\alpha$ (in degrees).
--
$(4\alpha-50)+(50-\alpha)=90$, so $3\alpha=90$ and $\alpha=30^\circ$.
:::

**Variation: find another expression, not the angle.**

::: pyq 1-20210816-S1-M02 = $\sqrt5$
If $3\cos^2\theta-4\sin\theta+1=0$, $0^\circ<\theta<90^\circ$, then $\tan\theta+\sec\theta=$ ?
--
$3(1-s^2)-4s+1=0$ gives $3s^2+4s-4=0$, $s=\frac23$. $\cos\theta=\frac{\sqrt5}3$. $\frac{1+s}{\cos\theta}=\frac{5/3}{\sqrt5/3}=\sqrt5$.
:::

### [[trig-sub-complementary]]

**Recognise it.** Strange angles that pair to $90^\circ$: 54 and 36, 25 and 65, 41 and 49.

::: pyq 1-20240925-S1-M03 = 1
Evaluate $2\dfrac{\tan54^\circ}{\cot36^\circ}-\dfrac{\cot41^\circ}{\tan49^\circ}$.
--
$\cot36^\circ=\tan54^\circ$ and $\tan49^\circ=\cot41^\circ$. So $2-1=1$.
:::

::: pyq 1-20221205-S2-M01 = 2
$\cos^235^\circ+\cos55^\circ\cdot\sin35^\circ+\dfrac{\tan34^\circ}{\cot56^\circ}=$
--
$\cos55^\circ=\sin35^\circ$, so the first two terms are $\cos^235^\circ+\sin^235^\circ=1$. The last is 1. Total 2.
:::

::: f
Long products: $\tan1^\circ\tan2^\circ\cdots\tan89^\circ=1$, because $\tan\theta\cdot\tan(90^\circ-\theta)=1$ and $\tan45^\circ=1$.

Long sums: $\sin^2\theta+\sin^2(90^\circ-\theta)=1$. Count the pairs, then add the middle term if it is alone.
:::

### [[trig-sub-identity-simplify]]

**Method.** Work in this order: (1) use an identity if a square is visible; (2) otherwise change everything to $\sin$ and $\cos$; (3) factorise with $a^2-b^2$ or $a^3\pm b^3$; (4) if stuck, put $\theta=45^\circ$ or $30^\circ$ and compare with the options.

::: pyq 1-20221205-S4-M06 = $\sec A+\tan A$
$\sqrt{\dfrac{1+\sin A}{1-\sin A}}=$
--
Multiply inside by $\frac{1+\sin A}{1+\sin A}$: $\sqrt{\frac{(1+\sin A)^2}{\cos^2A}}=\frac{1+\sin A}{\cos A}=\sec A+\tan A$.
:::

::: pyq 1-20240912-S2-M09 = $2\operatorname{cosec}^2\theta$
Solve the following: $\dfrac1{1+\cos\theta}+\dfrac1{1-\cos\theta}=$ ?
--
$\frac{(1-\cos\theta)+(1+\cos\theta)}{1-\cos^2\theta}=\frac2{\sin^2\theta}=2\operatorname{cosec}^2\theta$.
:::

**Variation: fourth and sixth powers.** Let $s=\sin^2\theta$, $c=\cos^2\theta$ with $s+c=1$.

::: f
$$\sin^4\theta+\cos^4\theta=1-2\sin^2\theta\cos^2\theta,\qquad \sin^6\theta+\cos^6\theta=1-3\sin^2\theta\cos^2\theta$$
$$\sin^4\theta-\cos^4\theta=\sin^2\theta-\cos^2\theta,\qquad \sec^6\theta-\tan^6\theta=1+3\sec^2\theta\tan^2\theta$$
:::

::: pyq 1-20200304-S2-M01 = $-1$
The expression $3\sec^2\theta\tan^2\theta+\tan^6\theta-\sec^6\theta$ is equal to:
--
Let $a=\sec^2\theta$, $b=\tan^2\theta$, so $a-b=1$. $a^3-b^3=(a-b)^3+3ab(a-b)=1+3ab$. The expression is $3ab-(1+3ab)=-1$.
:::

::: trap
Putting $\theta=45^\circ$ is quick but $\sin$ and $\cos$ are then equal, so different options may match. Use $30^\circ$ if two options agree.
:::

### [[trig-sub-given-sum]]

**Type 1: $\sec\theta+\tan\theta=k$.** Then $\sec\theta-\tan\theta=\frac1k$. Add or subtract.

::: pyq 1-20250926-S1-M23 = $\frac43$
If $\tan A+\sec A=3$, find $\tan A$.
--
$\sec A-\tan A=\frac13$. Subtract: $2\tan A=\frac83$, $\tan A=\frac43$.
:::

**Type 2: $a\sin\theta+b\cos\theta=c$ with $a^2+b^2=c^2$.** Then $\sin\theta=\frac ac$ and $\cos\theta=\frac bc$.

::: pyq 1-20240918-S1-M23 = $\frac34$
If $3\sin A+4\cos A=5$, then the value of $\tan A$ is:
--
$3^2+4^2=5^2$, so $\sin A=\frac35$, $\cos A=\frac45$ and $\tan A=\frac34$.
:::

**Type 3: $\sin\theta\pm\cos\theta=k$.** Square it: $1\pm2\sin\theta\cos\theta=k^2$. Also $(\sin\theta+\cos\theta)^2+(\sin\theta-\cos\theta)^2=2$.

In general, if $a\sin\theta+b\cos\theta=c$, then $a\cos\theta-b\sin\theta=\pm\sqrt{a^2+b^2-c^2}$.

**Type 4: a ratio plus its reciprocal.** $\tan\theta+\cot\theta=2$ means $\theta=45^\circ$. Treat others like $x+\frac1x$ of {{REF alg-sub-x-plus-1-over-x}}.

::: pyq 1-20240924-S2-M06 = 2
If $\tan A+\cot A=2$, then the value of $\tan^2A+\cot^2A$ is:
--
$2^2-2=2$.
:::

**Type 5: a hidden $\tan\theta$.** From $5\sin\theta-4\cos\theta=0$ we get $\tan\theta=\frac45$.

::: pyq 1-20220413-S2-M06 = $\frac37$
If $5\sin\theta-4\cos\theta=0$, $0^\circ<\theta<90^\circ$, then the value of $\dfrac{5\sin\theta-\cos\theta}{5\sin\theta+3\cos\theta}$ is:
--
$5\sin\theta=4\cos\theta$. So the value is $\frac{4-1}{4+3}=\frac37$.
:::

### [[trig-sub-eliminate]]

**Method.** Isolate two ratios that share an identity, square, and add or subtract.

::: pyq 1-20230719-S2-M12 = $\frac{P^2}9-\frac{Q^2}{16}=1$
If $P\cos\alpha=3$ and $4\tan\alpha=Q$, then what is the relation between $P$ and $Q$, which is independent of $\alpha$?
--
$\sec\alpha=\frac P3$ and $\tan\alpha=\frac Q4$. $\sec^2\alpha-\tan^2\alpha=1$ gives $\frac{P^2}9-\frac{Q^2}{16}=1$.
:::

::: pyq 1-20200306-S1-M21 = 289
If $x\cos A-y\sin A=1$ and $x\sin A+y\cos A=4$, then the value of $17x^2+17y^2$ is:
--
Square and add: the cross terms cancel and $x^2+y^2=1+16=17$. $17\times17=289$.
:::

### [[trig-formula]]

These ask which formula is right or wrong. Test with $\theta=30^\circ$ if unsure.

::: pyq 1-20230717-S1-M15 = $\sec^2\theta+\cos^2\theta=1$
Select the INCORRECT formula from the following options.
--
$\sec^2\theta\ge1$, so adding $\cos^2\theta$ cannot give 1. The correct identity is $\sec^2\theta-\tan^2\theta=1$.
:::

### [[trig-sub-compound-angle]]

#### Large and negative angles

{{FIG quadrants "Which ratios are positive: All, Sin, Tan, Cos"}}

::: f
Write the angle as $(180^\circ\pm\theta)$ or $(360^\circ\pm\theta)$: the ratio **stays the same**. As $(90^\circ\pm\theta)$ or $(270^\circ\pm\theta)$: it **changes to its co-ratio**. The sign comes from the quadrant of the original angle.

$\sin(-\theta)=-\sin\theta,\quad \cos(-\theta)=\cos\theta,\quad \tan(-\theta)=-\tan\theta$
:::

First remove full turns of $360^\circ$ (for $\tan$ and $\cot$, half turns of $180^\circ$).

::: pyq 1-20230726-S4-M18 = $-1$
$\sin600^\circ\cos750^\circ+\sin150^\circ\cos240^\circ=$ ?
--
$\sin600^\circ=\sin240^\circ=-\frac{\sqrt3}2$. $\cos750^\circ=\cos30^\circ=\frac{\sqrt3}2$. $\sin150^\circ=\frac12$. $\cos240^\circ=-\frac12$.

$-\frac34-\frac14=-1$.
:::

#### Sum and difference formulas

::: f
$$\sin(A\pm B)=\sin A\cos B\pm\cos A\sin B,\qquad \cos(A\pm B)=\cos A\cos B\mp\sin A\sin B$$
$$\tan(A\pm B)=\frac{\tan A\pm\tan B}{1\mp\tan A\tan B}$$
$\sin15^\circ=\cos75^\circ=\dfrac{\sqrt3-1}{2\sqrt2},\quad \sin75^\circ=\cos15^\circ=\dfrac{\sqrt3+1}{2\sqrt2},\quad \tan15^\circ=2-\sqrt3,\quad \tan75^\circ=2+\sqrt3$
:::

%chk near(sin(radians(15)),(sqrt(3)-1)/(2*sqrt(2)),1e-9) and near(tan(radians(15)),2-sqrt(3),1e-9)

::: pyq 1-20200303-S1-M16 = 4
If $A+B=45^\circ$, then the value of $2(1+\tan A)(1+\tan B)$ is:
--
$\tan45^\circ=1$ gives $\tan A+\tan B=1-\tan A\tan B$. So $(1+\tan A)(1+\tan B)=1+(\tan A+\tan B)+\tan A\tan B=2$. The value is 4.
:::

If $A+B+C=180^\circ$, then $\tan A+\tan B+\tan C=\tan A\tan B\tan C$.

#### Double and triple angles

::: f
$$\sin2A=2\sin A\cos A=\frac{2\tan A}{1+\tan^2A},\qquad \tan2A=\frac{2\tan A}{1-\tan^2A}$$
$$\cos2A=\cos^2A-\sin^2A=2\cos^2A-1=1-2\sin^2A$$
$$\sin3A=3\sin A-4\sin^3A,\qquad \cos3A=4\cos^3A-3\cos A$$
$$\sin A\sin(60^\circ-A)\sin(60^\circ+A)=\tfrac14\sin3A,\quad \cos A\cos(60^\circ-A)\cos(60^\circ+A)=\tfrac14\cos3A$$
:::

::: pyq 1-20221206-S2-M03 = $\frac{240}{161}$
If $\cot A=\frac{15}8$, then what will be the value of $\tan2A$?
--
$\tan A=\frac8{15}$. $\tan2A=\frac{16/15}{1-64/225}=\frac{16}{15}\times\frac{225}{161}=\frac{240}{161}$.
:::

#### Sums into products

::: f
$$\sin C+\sin D=2\sin\tfrac{C+D}2\cos\tfrac{C-D}2,\qquad \sin C-\sin D=2\cos\tfrac{C+D}2\sin\tfrac{C-D}2$$
$$\cos C+\cos D=2\cos\tfrac{C+D}2\cos\tfrac{C-D}2,\qquad \cos C-\cos D=-2\sin\tfrac{C+D}2\sin\tfrac{C-D}2$$
:::

::: pyq 1-20230718-S2-M08 = $4\cos^2x\sin4x$
Simplify the following: $\sin2x+2\sin4x+\sin6x$
--
$\sin2x+\sin6x=2\sin4x\cos2x$. Total $=2\sin4x(1+\cos2x)=2\sin4x\cdot2\cos^2x=4\cos^2x\sin4x$.
:::

::: fast
In option questions, $A=30^\circ$ or a similar value usually settles the answer without any formula. Keep $\theta$ small enough that no denominator is zero.
:::

### [[trig-radian]]

::: f
$$\pi\text{ radians}=180^\circ,\qquad \text{degrees}\to\text{radians: }\times\frac\pi{180},\qquad \text{radians}\to\text{degrees: }\times\frac{180}\pi$$
1 radian $\approx57.3^\circ$. Arc $=r\theta$ with $\theta$ in radians.
:::

::: pyq 1-20240913-S3-M07 = $5\pi/6$
The angle turned by minutes hand in 25 minutes in a clock is:
--
The minute hand turns $6^\circ$ a minute: $150^\circ=150\times\frac\pi{180}=\frac{5\pi}6$.
:::

### [[trig-sub-max-min]]

::: f
$a\sin\theta+b\cos\theta$ lies between $-\sqrt{a^2+b^2}$ and $+\sqrt{a^2+b^2}$.

$a\sin^2\theta+b\cos^2\theta$ lies between the smaller and the larger of $a$ and $b$.

$a\tan^2\theta+b\cot^2\theta$ has minimum $2\sqrt{ab}$.
:::

::: pyq 1-20240919-S2-M01 = $\sqrt{13}$
The maximum value of $2\sin\theta+3\cos\theta$ is:
--
$\sqrt{4+9}=\sqrt{13}$.
:::

**Why $2\sqrt{ab}$.** The average of two positive numbers is never less than the square root of their product (AM ≥ GM).

::: pyq 1-20210823-S1-M14 = 30
If $x$ is a real quantity, what is the minimum value of $(25\cos^2x+9\sec^2x)$?
--
$2\sqrt{25\times9}=30$. It is reached when $25\cos^2x=9\sec^2x$, that is $\cos^2x=\frac35$, which is possible.
:::

::: trap
The AM–GM minimum must be **reachable**. For $4\cos^2x+9\sec^2x$ it would need $\cos^2x=\frac32$, which is impossible. The minimum is then at $\cos^2x=1$: $4+9=13$.
:::

For any mix of squares such as $\tan^2\theta+\cot^2\theta+\sin^2\theta+\cos^2\theta+\sec^2\theta+\operatorname{cosec}^2\theta$, reduce first: it is $3+2(\tan^2\theta+\cot^2\theta)$, so the least value is $3+4=7$.

## Common mistakes

- Writing $\sin(A+B)=\sin A+\sin B$.
- Taking $\sec\theta+\tan\theta=1$ as an identity. The identity has squares and a minus sign.
- Forgetting signs outside the first quadrant.
- Dividing by $\cos\theta$ in an expression that is not of the same degree throughout.

## Revision sheet

| You see | Do |
|:-----|:---------|
| One ratio | draw the triangle, use a triple |
| Angles adding to $90^\circ$ | change to the co-ratio |
| $\sec\theta+\tan\theta=k$ | the difference is $\frac1k$ |
| $a\sin\theta+b\cos\theta=\sqrt{a^2+b^2}$ | $\sin\theta=\frac a{\sqrt{a^2+b^2}}$ |
| $\sin^4+\cos^4$, $\ \sin^6+\cos^6$ | $1-2s c$, $\ 1-3sc$ with $s=\sin^2\theta,\ c=\cos^2\theta$ |
| $\sqrt{\frac{1+\sin A}{1-\sin A}}$ | $\sec A+\tan A$ |
| $A+B=45^\circ$ | $(1+\tan A)(1+\tan B)=2$ |
| Large angle | remove $360^\circ$, use the quadrant |
| Max or min | $\pm\sqrt{a^2+b^2}$ or $2\sqrt{ab}$ |

{{PRIORITY}}

::: recall
**Quick recall**

1. $\sin\theta=\frac8{17}$. Find $\tan\theta$.
2. $\sec\theta-\tan\theta=\frac14$. Find $\sec\theta$.
3. Value of $\cos1^\circ\cos2^\circ\cdots\cos180^\circ$?
4. $\sin^230^\circ+\sin^260^\circ$?

*Answers:* 1. $\frac8{15}$. 2. $\frac12\left(4+\frac14\right)=\frac{17}8$. 3. 0, because $\cos90^\circ=0$. 4. 1.
:::
