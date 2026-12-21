# Algebra

{{HEAD}}

## What this chapter does

SSC algebra is not about long equations. It is about **recognising an identity** and using it to skip the calculation. Most questions give you one relation, such as $x+\frac1x=5$, and ask for a higher power. If you know about ten identities and when each applies, you can answer nearly all of them in three or four lines. Surds from {{REF surds-indices}} appear often.

{{CONCEPTS}}

## Foundations

### The core identities

::: f
$$(a+b)^2=a^2+2ab+b^2,\qquad (a-b)^2=a^2-2ab+b^2$$
$$a^2-b^2=(a+b)(a-b),\qquad (a+b)^2-(a-b)^2=4ab,\qquad (a+b)^2+(a-b)^2=2(a^2+b^2)$$
$$(a+b)^3=a^3+b^3+3ab(a+b),\qquad (a-b)^3=a^3-b^3-3ab(a-b)$$
$$a^3+b^3=(a+b)(a^2-ab+b^2),\qquad a^3-b^3=(a-b)(a^2+ab+b^2)$$
$$(a+b+c)^2=a^2+b^2+c^2+2(ab+bc+ca)$$
$$a^3+b^3+c^3-3abc=(a+b+c)(a^2+b^2+c^2-ab-bc-ca)$$
$$a^4+a^2b^2+b^4=(a^2+ab+b^2)(a^2-ab+b^2)$$
:::

### Why $(a+b)^2$ has a middle term

A square of side $a+b$ is made of a square $a^2$, a square $b^2$ and **two** rectangles $ab$. Leaving out $2ab$ leaves out the rectangles.

{{FIG square_identity "A square of side a + b contains two extra rectangles, each of area ab"}}

The last-but-one identity is worth a second look. The second bracket equals $\frac12\{(a-b)^2+(b-c)^2+(c-a)^2\}$. So $a^3+b^3+c^3=3abc$ in exactly two cases: when $a+b+c=0$, or when $a=b=c$.

### Signs of a cube factor

In $a^3\pm b^3$ the first bracket keeps the **same** sign, the middle term takes the **opposite** sign, and the last term is **always positive**.

### A safe shortcut: put in numbers

If a question says "for all values", or gives one condition on several letters, you may choose easy numbers that satisfy the condition and test the options.

::: trap
Choose numbers that do not make a denominator zero and do not make two options equal. If two options agree, try a second set of numbers.
:::

## Problem patterns

### [[alg-sub-simplify]]

**Method.** Look for a square, a difference of squares or a cube before multiplying anything out.

::: pyq 1-20221205-S1-M16 = $2x^3+24xy^2$
The simplified form of $(x+2y)^3+(x-2y)^3$ is:
--
Adding cancels the odd terms in $y$: $(a+b)^3+(a-b)^3=2a^3+6ab^2$. With $a=x,\ b=2y$: $2x^3+6x(4y^2)=2x^3+24xy^2$.
:::

**Factorising a quadratic.** For $x^2+px+q$, find two numbers with sum $p$ and product $q$: $x^2-8x+15=(x-3)(x-5)$. For $ax^2+bx+c$, split $b$ into two parts whose product is $ac$.

### [[alg-sub-plug-in]]

**Method.** Check whether the expression is a known identity **before** substituting.

::: pyq 1-20230714-S4-M23 = 64
If $a=17$, $b=13$, then find the value of the expression $(a^3-b^3-3a^2b+3ab^2)$.
--
The expression is $(a-b)^3=4^3=64$.
:::

### [[alg-sub-numeric-identity]]

**Recognise it.** Long decimals with repeated numbers, such as $0.7\times0.7\times0.7$. Name the repeated numbers $a$ and $b$.

::: pyq 2-20230307-M30 = 1
The value of $\dfrac{0.7\times0.7\times0.7+0.3\times0.3\times0.3}{0.7\times0.7-0.7\times0.3+0.3\times0.3}$ is:
--
This is $\frac{a^3+b^3}{a^2-ab+b^2}=a+b=0.7+0.3=1$.
:::

**Variation: three cubes whose bases add to zero.**

::: pyq 1-20221205-S3-M01 = $-281250$
Simplify the following. $25^3-75^3+50^3$
--
$25+50+(-75)=0$, so the sum of cubes is $3abc=3\times25\times50\times(-75)=-281250$.
:::

**Variation: products near a round number.** $97\times103=(100-3)(100+3)=10000-9=9991$.

### [[alg-sub-sum-product]]

**Idea.** Everything symmetrical in $a$ and $b$ can be built from $s=a+b$ and $p=ab$.

::: f
$$a^2+b^2=s^2-2p,\qquad (a-b)^2=s^2-4p,\qquad a^3+b^3=s^3-3ps,\qquad a^4+b^4=(a^2+b^2)^2-2p^2$$
$$a^5+b^5=(a^2+b^2)(a^3+b^3)-p^2s$$
:::

::: pyq 1-20190612-S1-M09 = 72
If $(a+b)=6$ and $ab=8$, then $(a^3+b^3)$ is equal to:
--
$6^3-3\times8\times6=216-144=72$.
:::

**Variation: with coefficients.** Treat $4x$ and $7y$ as the two letters.

::: pyq 1-20221206-S3-M17 = 569
If $(4x-7y)=11$ and $xy=8$, what is the value of $16x^2+49y^2$, given that $x$ and $y$ are positive numbers?
--
$(4x-7y)^2+2(4x)(7y)=121+56\times8=121+448=569$.
:::

**Variation: the $x^4+x^2y^2+y^4$ factorisation.**

::: pyq 1-20210818-S1-M09 = $-\frac52$
If $x^4+y^4+x^2y^2=21$ and $x^2+y^2-xy=7$, then what is the value of $\dfrac xy+\dfrac yx$?
--
$x^2+y^2+xy=\frac{21}7=3$. Adding: $2(x^2+y^2)=10$, so $x^2+y^2=5$ and $xy=-2$. $\frac xy+\frac yx=\frac{x^2+y^2}{xy}=-\frac52$.
:::

### [[alg-sub-x-plus-1-over-x]]

The most asked algebra pattern in your bank.

**Why it is easy.** Here the product is $x\cdot\frac1x=1$, so $p$ disappears from the formulas above.

::: f
If $x+\frac1x=k$:
$$x^2+\frac1{x^2}=k^2-2,\qquad x^3+\frac1{x^3}=k^3-3k,\qquad x^4+\frac1{x^4}=(k^2-2)^2-2$$
$$x^5+\frac1{x^5}=(k^2-2)(k^3-3k)-k,\qquad x^6+\frac1{x^6}=(k^3-3k)^2-2$$
If $x-\frac1x=k$: $\quad x^2+\dfrac1{x^2}=k^2+2,\qquad x^3-\dfrac1{x^3}=k^3+3k$

Link between the two: $\left(x+\frac1x\right)^2-\left(x-\frac1x\right)^2=4$
:::

| $x+\frac1x$ | 3 | 4 | 5 | 6 | 7 |
|:--|--:|--:|--:|--:|--:|
| $x^2+\frac1{x^2}$ | 7 | 14 | 23 | 34 | 47 |
| $x^3+\frac1{x^3}$ | 18 | 52 | 110 | 198 | 322 |
| $x^4+\frac1{x^4}$ | 47 | 194 | 527 | 1154 | 2207 |

%chk all((k**3-3*k,(k*k-2)**2-2)==v for k,v in {3:(18,47),4:(52,194),5:(110,527),6:(198,1154),7:(322,2207)}.items())

::: pyq 1-20221207-S3-M02 = 52
If $x^4+\dfrac1{x^4}=194$, then $x^3+\dfrac1{x^3}=$ ? (take $x$ positive)
--
Go down: $x^2+\frac1{x^2}=\sqrt{194+2}=14$; $\ x+\frac1x=\sqrt{14+2}=4$. Go up: $64-12=52$.
:::

**Variation: coefficients.** In $\left(0.4x+\frac1x\right)$ the product is $0.4$, not 1.

::: pyq 1-20220420-S1-M02 = 119
If $\left(0.4x+\dfrac1x\right)=5$, what is the value of $\left(0.064x^3+\dfrac1{x^3}\right)$?
--
$a=0.4x$, $b=\frac1x$, $ab=0.4$. $a^3+b^3=125-3(0.4)(5)=119$.
:::

**Variation: the relation is hidden in a quadratic.** Divide $x^2-kx+1=0$ by $x$ to get $x+\frac1x=k$.

::: pyq 1-20190610-S3-M01 = 727
If $x-5\sqrt x-1=0$, then $x^2+\frac1{x^2}$ is equal to:
--
Divide by $\sqrt x$: $\sqrt x-\frac1{\sqrt x}=5$. Square: $x+\frac1x=27$. Square again: $x^2+\frac1{x^2}=729-2=727$.
:::

::: trap
With $x-\frac1x=k$ the square gives $+2$ and the cube gives $+3k$. Mixing the signs is the commonest error here.
:::

### [[alg-sub-x-power-high]]

Large powers are only possible when $x$ itself is special.

::: f
| Given | Meaning | Use |
|:--|:--|:--|
| $x+\frac1x=2$ | $x=1$ | every power is 1 |
| $x+\frac1x=-2$ | $x=-1$ | odd powers $-1$, even powers 1 |
| $x+\frac1x=1$ | $x^2-x+1=0$ | $x^3=-1$ |
| $x+\frac1x=-1$ | $x^2+x+1=0$ | $x^3=1$ |
| $x+\frac1x=\sqrt3$ | $x^3+\frac1{x^3}=0$ | $x^6=-1$ |
| $x+\frac1x=\sqrt2$ | $x^2+\frac1{x^2}=0$ | $x^4=-1$ |
:::

::: pyq 1-20221206-S1-M05 = 1
If $x+\dfrac1x=1$, then the value of $x^{12}+x^9+x^6+x^3+1$ is:
--
$x^3=-1$. So the terms are $1-1+1-1+1=1$.
:::

::: pyq 1-20160831-S2-M17 = 0
If $\left(a+\dfrac1a\right)^2=3$, then the value of $a^{18}+a^{12}+a^6+1$ is:
--
$a^6=-1$. So $a^{18}=-1$, $a^{12}=1$: $-1+1-1+1=0$.
:::

### [[alg-sub-abc-zero]]

::: f
If $a+b+c=0$: $\ a^3+b^3+c^3=3abc$ $\ $ and $\ a^2+b^2+c^2=-2(ab+bc+ca)$

In general: $a^3+b^3+c^3-3abc=S(S^2-3Q)$, where $S=a+b+c$ and $Q=ab+bc+ca$
:::

::: pyq 1-20220419-S1-M25 = 175
If $x+y+z=7$, $xy+yz+zx=8$, then what is the value of $x^3+y^3+z^3-3xyz$?
--
$7(49-24)=175$.
:::

**Variation: difference of two squares with three letters.**

::: pyq 1-20210820-S1-M17 = $4xz-4yz$
Simplify $(x-y+z)^2-(x-y-z)^2$.
--
With $A=x-y$: $(A+z)^2-(A-z)^2=4Az=4xz-4yz$.
:::

**Close numbers.** For values like $a=997,\ b=998,\ c=999$, use $\frac12(a+b+c)\{(a-b)^2+(b-c)^2+(c-a)^2\}$. The bracket is $1+1+4=6$, so the result is $3(a+b+c)$.

%chk 997**3+998**3+999**3-3*997*998*999 == 3*(997+998+999)

**Variation: the sum is zero in disguise.** Move everything to one side and name the three terms.

::: pyq 1-20210824-S1-M05 = 7
If $2x+3y+1=0$, then what is the value of $(8x^3+8+27y^3-18xy)$?
--
With $a=2x,\ b=3y,\ c=1$: $8x^3+27y^3+1=3(2x)(3y)(1)=18xy$. So the expression is $18xy-1+8-18xy=7$.
:::

::: pyq 1-20221209-S1-M02 = 3
If $x+y+z=0$, then the value of $\dfrac{x^2}{yz}+\dfrac{y^2}{zx}+\dfrac{z^2}{xy}$ is:
--
Common denominator: $\frac{x^3+y^3+z^3}{xyz}=\frac{3xyz}{xyz}=3$.
:::

### [[alg-sub-squares-sum-zero]]

**Idea.** A real square is never negative. If squares add to zero, **each** is zero.

::: pyq 1-20221207-S1-M20 = 3
If $x^2+y^2+2y+4x+5=0$, then $\dfrac{x+y}{x-y}=$
--
$(x+2)^2+(y+1)^2=0$, so $x=-2$, $y=-1$. $\frac{-3}{-1}=3$.
:::

::: pyq 2-20190911-M25 = 4
If $a^2+b^2+c^2+96=8(a+b-2c)$, then $\sqrt{ab-bc+ca}$ is equal to:
--
$(a-4)^2+(b-4)^2+(c+8)^2=0$, since $16+16+64=96$. So $a=b=4$, $c=-8$. $ab-bc+ca=16+32-32=16$. Root $=4$.
:::

If $a^2+b^2+c^2=ab+bc+ca$, multiplying by 2 gives $(a-b)^2+(b-c)^2+(c-a)^2=0$, so $a=b=c$. For sides of a triangle, it is **equilateral**.

### [[alg-sub-cubic-factor]]

**Method.** Factorise the left side, then match term by term. If only a sum of coefficients is asked, put the variable equal to 1.

::: pyq 2-20190912-M09 = 12
If $8x^3-27y^3=(Ax+By)(Cx^2-Dy^2+6xy)$, then $(A+B+C-D)$ is equal to:
--
$8x^3-27y^3=(2x-3y)(4x^2+6xy+9y^2)$. So $A=2$, $B=-3$, $C=4$ and $-D=9$. $A+B+C-D=2-3+4+9=12$.
:::

::: pyq 1-20221208-S3-M23 = 32
If $4(z+7)(2z-1)=Az^2+Bz+C$, then the value of $A+B+C$ is:
--
Put $z=1$: $4\times8\times1=32$.
:::

::: trap
Watch the printed signs. $-Dy^2=+9y^2$ makes $D=-9$.
:::

### [[alg-remainder-theorem]]

::: f
When $f(x)$ is divided by $(x-a)$, the remainder is $f(a)$. If $f(a)=0$, then $(x-a)$ is a factor. For $(ax-b)$, use $x=\frac ba$.
:::

**Why.** $f(x)=(x-a)Q(x)+R$. Put $x=a$ and the first part vanishes.

::: pyq 1-20221207-S4-M11 = $\frac{11}{16}$
Find the remainder when we divide $3x^4-2x^2+4x-1$ by $2x-1$.
--
$x=\frac12$: $\frac3{16}-\frac24+2-1=\frac3{16}+\frac12=\frac{11}{16}$.
:::

### [[alg-sub-surd-substitution]]

**Method.** If $x=a+\sqrt b$ with $a^2-b=1$, then $\frac1x=a-\sqrt b$. Use $x+\frac1x=2a$ and never square the surd directly.

::: pyq 2-20180217-M14 = 194
If $P=7+4\sqrt3$ and $PQ=1$, then what is the value of $\dfrac1{P^2}+\dfrac1{Q^2}$?
--
$Q=\frac1P=7-4\sqrt3$. Since $PQ=1$, $\frac1{P^2}+\frac1{Q^2}=Q^2+P^2=(P+Q)^2-2=14^2-2=194$.
:::

**Variation: lower the degree.** For $x=1+\sqrt2$: $(x-1)^2=2$, so $x^2=2x+1$. Replace $x^2$ again and again until only $x$ remains.

::: pyq 1-20221208-S2-M09 = $40\sqrt3$
If $y=1+\sqrt3+\sqrt4$, then the value of $2y^4-8y^3-6y^2+28y-84$ is:
--
$y=3+\sqrt3$, so $(y-3)^2=3$ and $y^2-6y+6=0$. Dividing by it, the expression is $(y^2-6y+6)(2y^2+4y+6)+40y-120$. The first part is zero. $40(y-3)=40\sqrt3$.
:::

### [[alg-sub-surd-equation]]

**Method.** Isolate a root and square, or test the options.

::: pyq 1-20250918-S1-M19 = 6
Given $\sqrt{x+3}+\sqrt{x-2}=5$, find the value of $x$.
--
The product (sum)(difference) $=(x+3)-(x-2)=5$. So the difference of the roots is $\frac55=1$. Adding: $2\sqrt{x+3}=6$, $x+3=9$, $x=6$.
:::

::: trap
Squaring can create false roots. Always put the answer back.
:::

### [[alg-sub-quadratic]]

::: f
For $ax^2+bx+c=0$ with roots $\alpha,\beta$:
$$x=\frac{-b\pm\sqrt{b^2-4ac}}{2a},\qquad \alpha+\beta=-\frac ba,\qquad \alpha\beta=\frac ca$$
$b^2-4ac>0$: real and different; $=0$: equal; $<0$: not real. $\ $ Equation from its roots: $x^2-(\text{sum})x+(\text{product})=0$
:::

::: pyq 1-20221212-S4-M10 = $36x^2-85x+49=0$
If $\alpha,\beta$ are the roots of $6x^2+13x+7=0$, then the equation whose roots are $\alpha^2,\beta^2$ is:
--
$\alpha+\beta=-\frac{13}6$, $\alpha\beta=\frac76$. $\alpha^2+\beta^2=\frac{169}{36}-\frac{84}{36}=\frac{85}{36}$ and $\alpha^2\beta^2=\frac{49}{36}$. The equation is $36x^2-85x+49=0$.
:::

**Variation: a quadratic that hides $x\pm\frac1x$.**

::: pyq 1-20210813-S3-M17 = 560
If $2x^2-8x-1=0$, then what is the value of $8x^3-\dfrac1{x^3}$?
--
Divide by $x$: $2x-\frac1x=8$. With $a=2x$, $b=\frac1x$, $ab=2$: $a^3-b^3=8^3+3\times2\times8=512+48=560$.
:::

### [[alg-sub-linear-word]]

**Method.** Name the unknowns, write one equation per sentence. Before solving, check whether **adding** the equations already gives what is asked.

::: pyq 2-20250120-M20 = ₹480
Adi and Dia together have ₹1,440. If $\frac3{10}$ of Adi's amount is equal to $\frac35$ of Dia's amount, how much amount does Dia have?
--
$\frac3{10}A=\frac35D$ gives $A=2D$. So $3D=1440$ and $D=480$.
:::

::: pyq 1-20240913-S3-M25 = 355
2 biscuits and 1 chocolate cost ₹69. 2 chocolates and 3 cups of coffee cost ₹127. 3 biscuits, 4 chocolates and 2 cups of coffee cost ₹229. Find the total cost (in ₹) of 5 biscuits, 5 chocolates and 5 cups of coffee.
--
Add all: $5b+7c+5k=425$. We need $2c$ less. From the first two, $b=\frac{69-c}2$ and $k=\frac{127-2c}3$. Put them in the third: $\frac{3(69-c)}2+4c+\frac{2(127-2c)}3=229$, giving $c=35$. Answer $=425-70=355$.
:::

### [[alg-sub-linear-system]]

**Three equations with pairs:** add them all first.

::: pyq 1-20200303-S1-M25 = $\frac{18}{11}$
If $x,y,z$ are three integers such that $x+y=8$, $y+z=13$ and $z+x=17$, then the value of $\dfrac{x^2}{yz}$ is:
--
Sum: $2(x+y+z)=38$, total 19. $z=11$, $x=6$, $y=2$. $\frac{36}{22}=\frac{18}{11}$.
:::

::: pyq 1-20250915-S3-M07 = 80
Three numbers are such that when the sum of any two of them is added to half of the third, the results are 210, 198, and 192 respectively. What is the average of the three numbers?
--
Adding all three, each number is counted $1+1+\frac12=2.5$ times: $2.5S=600$, $S=240$. Average 80.
:::

::: fast
When full solutions are given as options, substitute them. It is quicker than elimination.
:::

### [[alg-sub-graph-lines]]

::: f
For $a_1x+b_1y+c_1=0$ and $a_2x+b_2y+c_2=0$:

| Condition | Lines | Solutions |
|:--|:--|:--|
| $\frac{a_1}{a_2}\neq\frac{b_1}{b_2}$ | cross at a point | one |
| $\frac{a_1}{a_2}=\frac{b_1}{b_2}\neq\frac{c_1}{c_2}$ | parallel | none (inconsistent) |
| $\frac{a_1}{a_2}=\frac{b_1}{b_2}=\frac{c_1}{c_2}$ | the same line | infinitely many |
:::

{{FIG lines_three_cases "Crossing, parallel and coincident lines"}}

::: pyq 1-20240909-S3-M08 = 70
If the equations $4x+(k-2)y+3=0$ and $(k-2)x+9y-5=0$ $(k>0)$ are parallel, then find the value of $k^2+6$.
--
$\frac4{k-2}=\frac{k-2}9$, so $(k-2)^2=36$ and $k=8$ (positive). $k^2+6=70$.
:::

**Variation: area enclosed by lines and an axis.** Find the intercepts and the crossing point.

::: pyq 2-20201115-M83 = 28
The area (in sq. units) of the triangle formed by the graphs of $8x+3y=24$, $2x+8=y$ and the $x$-axis is:
--
On the $x$-axis: $x=3$ and $x=-4$, so the base is 7. Crossing point: $8x+3(2x+8)=24$ gives $x=0,\ y=8$. Area $=\frac12\times7\times8=28$.
:::

### [[alg-sub-expression-value]]

These use a condition in a less standard way. The usual tricks are below.

**Trick 1: replace a sum by the full total.**

::: pyq 1-20200306-S3-M03 = $\frac19$
If $b+c=ax$, $c+a=by$, $a+b=cz$, then the value of $\dfrac19\left[\dfrac1{x+1}+\dfrac1{y+1}+\dfrac1{z+1}\right]$ is:
--
$x+1=\frac{a+b+c}a$, so $\frac1{x+1}=\frac a{a+b+c}$. The three fractions add to 1. The value is $\frac19$.
:::

**Trick 2: use a factorisation of cubes in a denominator.**

::: pyq 1-20160903-S1-M15 = 6
If $x=\sqrt[3]{28}$, $y=\sqrt[3]{27}$, then the value of $x+y-\dfrac1{x^2+xy+y^2}$ is:
--
$x^3-y^3=1$, so $\frac1{x^2+xy+y^2}=x-y$. The expression is $x+y-(x-y)=2y=6$.
:::

**Trick 3: compare coefficients.** If $1-64x^3-12x+px^2=(1-4x)^3$, the $x^2$ term of $(1-4x)^3$ is $3(4x)^2=48x^2$, so $p=48$.

## Common mistakes

- $(a+b)^2=a^2+b^2$ is false. So is $(a+b)^3=a^3+b^3$.
- In $x+\frac1x$ questions with coefficients, forgetting that the product is no longer 1.
- Taking only the positive root when the question allows both signs.
- Using $a^3+b^3+c^3=3abc$ without checking $a+b+c=0$.

## Revision sheet

| You see | Do |
|:-----|:--------|
| $a+b$, $ab$ given | $s^2-2p$, $\ s^3-3ps$ |
| $x+\frac1x=k$ | $k^2-2$, $\ k^3-3k$ |
| $x-\frac1x=k$ | $k^2+2$, $\ k^3+3k$ |
| $x^2-kx+1=0$ | divide by $x$ |
| Very large powers | $x^3=\pm1$, $x^6=-1$ or $x=\pm1$ |
| Three cubes | is $a+b+c=0$? |
| Sum of squares $=0$ | each square is 0 |
| Remainder by $(x-a)$ | $f(a)$ |
| Roots | sum $-\frac ba$, product $\frac ca$ |
| Two lines | compare ratios of coefficients |

{{PRIORITY}}

::: recall
**Quick recall**

1. $x+\frac1x=6$. Find $x^2+\frac1{x^2}$.
2. $a+b+c=0$. Find $\frac{a^2}{bc}+\frac{b^2}{ca}+\frac{c^2}{ab}$.
3. For which $k$ do $2x+3y=5$ and $4x+ky=7$ have no solution?
4. $x+\frac1x=-1$. Find $x^{30}$.

*Answers:* 1. 34. 2. $\frac{3abc}{abc}=3$. 3. 6. 4. 1.
:::
