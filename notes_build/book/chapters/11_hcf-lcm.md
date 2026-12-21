# HCF and LCM

{{HEAD}}

## What this chapter does

The **HCF** (highest common factor) is the largest number that divides all the given numbers. The **LCM** (least common multiple) is the smallest number that all of them divide. HCF answers "largest size that fits exactly"; LCM answers "first time everything coincides". You need prime factorisation from {{REF number-system}}. LCM returns in {{REF time-work}} as "total work" and in {{REF tsd-sub-race}} as the meeting time on a track.

{{CONCEPTS}}

## Foundations

### Meaning through primes

Take $72=2^3\times3^2$ and $60=2^2\times3\times5$.

- A common factor cannot use more of a prime than **either** number has. So the HCF takes the **lowest** power of each common prime: $2^2\times3=12$.
- A common multiple must contain at least as many as **each** number has. So the LCM takes the **highest** power of every prime: $2^3\times3^2\times5=360$.

Notice that $12\times360=4320=72\times60$. For each prime, the lowest and highest powers together are exactly the two powers in the numbers.

::: f
For **two** numbers: $\text{HCF}\times\text{LCM}=\text{product of the numbers}$

If the HCF is $h$, the numbers are $ha$ and $hb$ with $a,b$ **co-prime**, and the LCM is $hab$.
:::

%chk gcd(72,60) == 12 and lcm(72,60) == 360

### The division method for HCF

For large numbers, divide the larger by the smaller, then the divisor by the remainder, until nothing is left. The last divisor is the HCF. It works because any common factor of two numbers also divides their difference.

::: fast
**Difference shortcut.** The HCF of two numbers must divide their difference. For 108 and 124 the difference is 16, so the HCF is a factor of 16.
:::

::: trap
$\text{HCF}\times\text{LCM}=\text{product}$ is **not** true for three numbers. For 2, 4 and 8, the HCF is 2 and the LCM is 8, but the product is 64.
:::

## Problem patterns

### [[hcf-direct]]

**Method.** Factorise when the numbers are small or already in power form. Use repeated division when they are large.

::: pyq 1-20221202-S3-M20 = 17
The HCF of two numbers 2040 and 391 is:
--
$2040=391\times5+85$; $\quad391=85\times4+51$; $\quad85=51+34$; $\quad51=34+17$; $\quad34=17\times2$. The last divisor is 17.
:::

**Variation: algebraic expressions.** Factorise and treat each bracket like a prime.

::: pyq 2-20230303-M03 = $(x-2)(x-3)(x-5)$
The LCM of $x^2-8x+15$ and $x^2-5x+6$ is:
--
$x^2-8x+15=(x-3)(x-5)$ and $x^2-5x+6=(x-2)(x-3)$. The LCM takes each bracket once: $(x-2)(x-3)(x-5)$. The HCF would be $(x-3)$.
:::

### [[hcf-fractions]]

::: f
$$\text{HCF of fractions}=\frac{\text{HCF of numerators}}{\text{LCM of denominators}},\qquad \text{LCM of fractions}=\frac{\text{LCM of numerators}}{\text{HCF of denominators}}$$
Reduce every fraction to lowest terms first.
:::

**Memory aid.** The numerator does what the question says. The denominator does the opposite.

::: pyq 1-20221209-S4-M10 = $52\frac12$
The LCM of $\frac38$, $\frac5{16}$ and $\frac72$ is:
--
LCM of 3, 5, 7 is 105. HCF of 8, 16, 2 is 2. LCM $=\frac{105}2=52\frac12$.
:::

**Decimals.** Multiply all of them by the same power of 10, find the HCF or LCM of the integers, then divide back.

::: pyq 1-20220419-S2-M10 = 3.6
What is the LCM of 3.6, 1.8 and 0.144?
--
Multiply by 1000: 3600, 1800, 144. Since $3600=1800\times2=144\times25$, the LCM is 3600. Divide by 1000: 3.6.
:::

### [[hcf-product-rule]]

**Recognise it.** The question links HCF, LCM, product, sum or reciprocals of two numbers.

::: pyq 1-20221206-S4-M02 = $\frac19$
The sum of two numbers is 18 and their HCF and LCM are 3 and 54 respectively. What will be the sum of their reciprocals?
--
Product $=3\times54=162$. $\dfrac1x+\dfrac1y=\dfrac{x+y}{xy}=\dfrac{18}{162}=\dfrac19$. There is no need to find the numbers.
:::

**Variation: number of pairs.** Write the numbers as $ha$ and $hb$. Then count **co-prime** pairs $(a,b)$.

::: pyq 2-20230302-M16 = 2
The product of the two numbers is 1500 and their HCF is 10. The number of such possible pairs is/are:
--
$10a\times10b=1500$, so $ab=15$. The co-prime pairs are $(1,15)$ and $(3,5)$. There are 2, giving the numbers (10, 150) and (30, 50).
:::

::: trap
Reject pairs that are not co-prime. If $ab=36$, the pair $(2,18)$ is not allowed, because the HCF would then be larger than $h$. Only $(1,36)$ and $(4,9)$ count.
:::

### [[hcf-ratio-numbers]]

**Method.** Numbers in the ratio $a:b:c$ (in lowest terms) are $ha, hb, hc$, where $h$ is the HCF. Their LCM is $h\times\text{LCM}(a,b,c)$.

::: pyq 1-20220419-S1-M22 = 69
Three numbers are in the proportion of 3 : 8 : 15 and their LCM is 8280. What is their HCF?
--
$\text{LCM}(3,8,15)=120$. So $120h=8280$ and $h=69$.
:::

::: fast
For two numbers the LCM is $h\times a\times b$. With ratio $3:4$ and LCM 180, $h=180\div12=15$, so the numbers are 45 and 60.
:::

### [[hcf-remainder]]

This is the pattern where students mix up HCF and LCM. Decide by asking what is being found.

| Wording | Find | Method |
|:---------|:--|:------------|
| Greatest number that divides $x,y,z$ leaving remainders $p,q,r$ | a divisor | HCF of $x-p,\ y-q,\ z-r$ |
| Greatest number that divides $x,y,z$ leaving the **same** (unknown) remainder | a divisor | HCF of the differences $y-x,\ z-y$ |
| Least number which divided by $a,b,c$ leaves the same remainder $r$ | a dividend | $\text{LCM}+r$ |
| Least number which leaves $a-k,\ b-k,\ c-k$ | a dividend | $\text{LCM}-k$ |

::: pyq 1-20220418-S1-M11 = 31
The greatest number that divides 126, 224 and 608 leaving remainders 2, 7 and 19, respectively, is:
--
$126-2=124$, $224-7=217$, $608-19=589$. $124=4\times31$, $217=7\times31$, $589=19\times31$. The HCF is 31.
:::

::: pyq 1-20220411-S2-M12 = 16
Find the greatest number which divides 108, 124 and 156, leaving the same remainder.
--
Differences: $124-108=16$ and $156-124=32$. HCF of 16 and 32 is 16. (The remainder is 12 each time.)
:::

**Why differences work.** If $x=dq_1+r$ and $y=dq_2+r$, then $y-x=d(q_2-q_1)$. The unknown $r$ disappears.

**Variation: an extra condition.** Write the general number $Lk+r$ and test $k=1,2,3,\dots$

::: pyq 1-20220412-S1-M08 = 1085
Which is the smallest multiple of 7, which leaves 5 as remainder in each case, when divided by 8, 9, 12 and 15?
--
$\text{LCM}(8,9,12,15)=360$. The number is $360k+5$. Now $360=7\times51+3$, so on division by 7 the number leaves $3k+5$. We need $3k+5$ divisible by 7: $k=3$ gives 14. The number is $1080+5=1085$.
:::

%chk 1085%7 == 0 and all(1085%d == 5 for d in (8,9,12,15))

### [[hcf-bells-lights]]

**Method.** Events that repeat every $a,b,c$ seconds coincide every $\text{LCM}(a,b,c)$ seconds.

::: pyq 1-20220412-S2-M08 = 168
Six bells begin to toll together and toll, respectively, at intervals of 3, 4, 6, 7, 8 and 12 seconds. After how many seconds, will they toll together again?
--
$8=2^3$, $12=2^2\times3$, and 7 is new. LCM $=2^3\times3\times7=168$ seconds.
:::

::: trap
"How many times in 30 minutes do they ring together?" needs $\left\lfloor\frac{1800}{\text{LCM}}\right\rfloor+1$ if you count the ring at the start.
:::

### [[hcf-tiles-groups]]

**Method.** The fewest tiles means the **largest** tile, and the largest square tile that fits both sides exactly has side = HCF of the length and breadth.

::: pyq 1-20240911-S1-M06 = 407
A rectangular courtyard is 4 m 95 cm long and 16 m 65 cm broad. It is to be paved with the square tiles of the same size. Find the least number of such square tiles required to pave the rectangular courtyard.
--
In cm the sides are 495 and 1665. $495=45\times11$ and $1665=45\times37$, and 11 and 37 are co-prime, so the HCF is 45. Number of tiles $=11\times37=407$.
:::

::: fast
You do not need the area. The number of tiles is the product of the two co-prime parts left after taking out the HCF.
:::

## Common mistakes

- Finding an LCM when the question asks for the **greatest divisor**. If the answer must divide the numbers, it is an HCF.
- Using HCF × LCM = product for three or more numbers.
- Not reducing fractions before using the fraction formulas.
- Mixing metres and centimetres in tile questions.
- Adding the remainder before checking that the answer still has the required number of digits.

## Revision sheet

| Situation | Formula |
|:---------|:---------|
| Two numbers | $\text{HCF}\times\text{LCM}=xy$; numbers are $ha,hb$; LCM $=hab$ |
| Fractions | HCF: $\frac{\text{HCF}}{\text{LCM}}$, $\ $ LCM: $\frac{\text{LCM}}{\text{HCF}}$ |
| Same unknown remainder | HCF of differences |
| Known remainders $p,q,r$ | HCF of (number − remainder) |
| Least dividend, remainder $r$ | LCM $+r$ |
| Equal shortfall $k$ | LCM $-k$ |
| Events together | LCM |
| Largest tile or fewest groups | HCF |

{{PRIORITY}}

::: recall
**Quick recall**

1. Why does the HCF of two numbers divide their difference?
2. The numbers leave remainders 4, 5, 6 when divided by 6, 7, 8. What is the least such number?
3. HCF 6, LCM 180, one number 30. Find the other.
4. When you want the fewest tiles, do you use HCF or LCM?

*Answers:* 1. It divides each of them, so it divides the subtraction. 2. $168-2=166$. 3. 36. 4. HCF.
:::

%chk lcm(6,7,8)-2 == 166 and 6*180/30 == 36
