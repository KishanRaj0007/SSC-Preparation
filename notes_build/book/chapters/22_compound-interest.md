# Compound Interest

{{HEAD}}

## What this chapter does

In compound interest, each year's interest is added to the sum and **earns interest itself**. So the yearly step grows. The mathematics is the population formula of {{REF pct-sub-population}} again, with money in place of people. Know {{REF simple-interest}} first.

{{CONCEPTS}}

## Foundations

### Year by year

₹1000 at 10%:

| Year | Sum at the start | Interest | Amount |
|:--|--:|--:|--:|
| 1 | 1000 | 100 | 1100 |
| 2 | 1100 | 110 | 1210 |
| 3 | 1210 | 121 | 1331 |

Each amount is 1.1 times the last. Each year's interest is also 1.1 times the last year's interest.

::: f
$$A=P\left(1+\frac R{100}\right)^n,\qquad CI=A-P$$
Different rates: $A=P\left(1+\frac{R_1}{100}\right)\left(1+\frac{R_2}{100}\right)\cdots$

Half-yearly: use rate $\frac R2$ and $2n$ periods. $\quad$ Quarterly: rate $\frac R4$ and $4n$ periods.
:::

**Interest for 2 years as a percentage** is the successive-change rule: at 10% it is $10+10+1=21\%$; at 20%, $44\%$; at 5%, $10.25\%$. For 3 years: 10% gives $33.1\%$, 20% gives $72.8\%$, 5% gives $15.7625\%$.

### Compound versus simple

In the first year they are equal. In the second year, compound interest gains the interest **on the first year's interest**.

::: f
$$\text{2 years: } CI-SI=P\left(\frac R{100}\right)^2,\qquad \text{3 years: } CI-SI=P\left(\frac R{100}\right)^2\left(3+\frac R{100}\right)$$
$$\frac{CI}{SI}\text{ for 2 years}=1+\frac R{200}$$
:::

## Problem patterns

### [[ci-sub-ci-basic]]

**Whole years:** use the factor. **Years and months:** compound for the whole years, then add simple interest for the fraction.

::: pyq 1-20250914-S1-M09 = ₹2,705
Find the compound interest on ₹10,000 at 10% per annum for 2 years 6 months, compounded annually.
--
After 2 years: $12100$. Half a year at 10% is 5%: $12100\times1.05=12705$. CI $=2705$.
:::

**Variation: find the rate.** Take the root of $\frac AP$.

::: pyq 1-20250926-S3-M02 = 27.5%
The production of bottles rose to 26000 from 16000 in 2 years. Find the rate of growth per annum.
--
$\frac{26000}{16000}=1.625$ and $\sqrt{1.625}\approx1.275$. The rate is about 27.5%.
:::

**Variation: two people, equal final payments.** If A repays after 3 years the same amount that B repays after 4 years, the sums are in the ratio of one extra year's factor.

::: pyq 1-20200305-S2-M12 = 26,750
A and B together borrowed a sum of Rs. 51,750 at an interest rate of 7% p.a. compound interest in such a way that to settle the loan, A paid as much amount after three years as paid by B after 4 years from the day of borrowing. The sum (in Rs.) borrowed by A was:
--
$A(1.07)^3=B(1.07)^4$, so $A:B=107:100$. A $=51750\times\frac{107}{207}=250\times107=26750$.
:::

### [[ci-sub-half-quarterly]]

::: pyq 1-20220418-S1-M15 = 37,044
What is the amount (in ₹) of a sum of ₹32,000 at 20% per annum for 9 months, compounded quarterly?
--
Rate per quarter 5%; 3 quarters. $32000\times\left(\frac{21}{20}\right)^3=32000\times\frac{9261}{8000}=37044$.
:::

::: pyq 2-20231026-M23 = 2
The compound interest on Rs. 10,000 at 20% per annum is Rs. 4,641. If the compounding is done half-yearly, then for how many years was the sum invested?
--
$\frac{14641}{10000}=1.1^4$. That is 4 half-years, so 2 years.
:::

::: fast
Powers of 11 appear often: $1.1^2=1.21$, $1.1^3=1.331$, $1.1^4=1.4641$. Also $1.05^2=1.1025$, $1.05^3=1.157625$, $1.2^3=1.728$, $1.04^2=1.0816$.
:::

### [[ci-sub-two-amounts]]

**Consecutive years:** the ratio of amounts is the yearly factor.

::: pyq 1-20200305-S3-M22 = 10%
A certain amount of money at compound interest grown to Rs. 66,550 in 3 years and Rs. 73,205 in 4 years. The rate per cent per annum is:
--
$\frac{73205}{66550}=1.1$. Rate 10%.
:::

**Equal gaps:** the factor from 0 to 3 years equals the factor from 3 to 6 years.

::: pyq 1-20190607-S1-M15 = Rs. 12,400
A sum amounts to Rs. 18,600 after 3 years and to Rs. 27,900 after 6 years, at a certain rate percent p.a., when the interest is compounded annually. The sum is:
--
3-year factor $=\frac{27900}{18600}=1.5$. Sum $=\frac{18600}{1.5}=12400$.
:::

### [[ci-sub-multiple]]

::: f
If a sum becomes $m$ times in $T$ years, it becomes $m^k$ times in $kT$ years.
:::

::: pyq 1-20250921-S2-M02 = 12 years
A sum of money invested at compound interest amounts to twice itself in 4 years. In how many years will it become 8 times itself?
--
$8=2^3$, so $3\times4=12$ years.
:::

### [[ci-sub-ci-si-diff]]

::: pyq 1-20190611-S1-M09 = 4000
The difference between the compound interest and simple interest on Rs. $x$ at 8.5% per annum for 2 years is Rs. 28.90. The value of $x$ is:
--
$x\times(0.085)^2=28.90$. $(0.085)^2=0.007225$. $x=\frac{28.90}{0.007225}=4000$.
:::

::: pyq 1-20160828-S1-M21 = Rs. 788.48
The difference between the simple interest and compound interest (compounded annually) on Rs. 40,000 for 3 years at 8% per annum is:
--
$40000\times(0.08)^2\times3.08=256\times3.08=788.48$.
:::

**Variation: SI and CI are given, find the rate.** One year's SI earns the extra interest.

::: pyq 2-20180217-M100 = 8
What is the rate of interest (in %) if simple interest earned on a certain sum for the 3rd year is Rs 2,000 and compound interest earned in 2 years is Rs 4,160?
--
SI is 2000 each year, so 4000 in 2 years. The extra 160 is one year's interest on 2000: $\frac{160}{2000}=8\%$.
:::

**Variation: interest of a particular year.** Interest of year $k+1$ = interest of year $k$ × yearly factor.

::: pyq 1-20190606-S1-M18 = Rs. 445.44
A sum of Rs. 15,000 is lent at 16% p.a. compound interest. What is the difference between the compound interest for the second year and the third year?
--
First year 2400. Second year $2400\times1.16=2784$. The third year is 16% more than the second, so the difference is $0.16\times2784=445.44$.
:::

### [[ci-sub-different-rates]]

::: pyq 1-20160902-S1-M20 = Rs. 12,320
The amount of Rs. 10,000 after 2 years, compounded annually with the rate of interest being 10% per annum during the first year and 12% per annum during the second year, would be (in rupees):
--
$10000\times1.1\times1.12=12320$.
:::

**Part-payment in between.** Move the balance forward one stage at a time, or work backwards.

::: pyq 1-20190606-S3-M21 = Rs. 15,400
A person borrowed a certain sum at 10% p.a. for three years, interest being compounded annually. At the end of two years, he repaid a sum of Rs. 6,634 and at the end of the third year, he cleared off the debt by paying Rs.13,200. What was the sum borrowed by him?
--
Backwards: before the last year the balance was $\frac{13200}{1.1}=12000$. Before the payment it was $12000+6634=18634$. Two years earlier: $\frac{18634}{1.21}=15400$.
:::

### [[ci-sub-installment]]

**Idea.** The loan equals the **present value** of all instalments. An instalment paid after $k$ years is worth $\dfrac x{(1+r)^k}$ today.

::: f
$$P=\frac x{1+r}+\frac x{(1+r)^2}+\cdots\qquad\left(r=\frac R{100}\right)$$
:::

::: pyq 1-20190607-S2-M15 = 65,600
A sum of Rs. $P$ was borrowed and paid back in two equal yearly instalments, each of Rs. 35,280. If the rate of interest was 5% compounded annually, then the value of $P$ is:
--
Dividing by 1.05 is multiplying by $\frac{20}{21}$. $35280\times\frac{20}{21}=33600$; $\ 33600\times\frac{20}{21}=32000$. $P=65600$.
:::

::: trap
Do not divide the total repaid by the number of years. Early instalments are worth more, because they stop interest sooner.
:::

## Common mistakes

- Halving the rate but forgetting to double the periods.
- Applying the 2-year difference formula to 3 years.
- For "2 years 6 months, compounded annually", using the power $2.5$. Compound for 2 years and take simple interest for 6 months.
- Confusing CI (interest only) with the amount.

## Revision sheet

| Situation | Tool |
|:-----|:--------|
| Amount | $P\left(1+\frac R{100}\right)^n$ |
| Half-yearly, quarterly | $\frac R2,2n$; $\ \frac R4,4n$ |
| CI − SI, 2 years | $P\left(\frac R{100}\right)^2$ |
| CI − SI, 3 years | $P\left(\frac R{100}\right)^2\left(3+\frac R{100}\right)$ |
| Consecutive amounts | ratio = yearly factor |
| $m$ times in $T$ | $m^k$ times in $kT$ |
| Equal instalments | sum of present values |

{{PRIORITY}}

::: recall
**Quick recall**

1. CI on ₹5000 at 20% for 2 years?
2. CI − SI for 2 years is ₹36 at 6%. Sum?
3. Effective yearly rate for 20% compounded half-yearly?

*Answers:* 1. 44% of 5000 = ₹2200. 2. ₹10,000. 3. 21%.
:::
