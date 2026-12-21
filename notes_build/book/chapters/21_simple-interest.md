# Simple Interest

{{HEAD}}

## What this chapter does

Interest is rent paid for using money. In **simple** interest the rent is charged on the original sum only, so it is the **same every year**. That equal yearly step is the key to every shortcut here. {{REF compound-interest}} builds on this chapter.

{{CONCEPTS}}

## Foundations

::: f
$$SI=\frac{P\times R\times T}{100},\qquad A=P+SI$$
$P$ = principal (money lent), $R$ = rate % per year, $T$ = time in **years**, $A$ = amount.
:::

Think of it as a percentage: the total interest is $R\times T$ **percent of the principal**. At 8% for 5 years, the interest is 40% of $P$ and the amount is 140% of $P$. This removes most of the algebra.

Convert the time: 9 months $=\frac9{12}$ year, 73 days $=\frac{73}{365}=\frac15$ year.

## Problem patterns

### [[si-sub-basic]]

::: pyq 1-20230725-S3-M13 = $3\frac13\%$
The rate of simple interest for which ₹9,000 will amount to ₹10,200 in 4 years is:
--
Interest $=1200$, which is $\frac{1200}{9000}=13\frac13\%$ of $P$. Over 4 years: $3\frac13\%$ a year.
:::

**Variation: interest as a fraction of the sum.**

::: pyq 1-20240925-S1-M11 = 10%
The simple interest on a sum for 6 years is three-fifth of the sum. The rate of interest per annum is:
--
$\frac35=60\%$ in 6 years, so 10% a year.
:::

**Variation: hidden interest in a payment plan.** The interest is charged on the unpaid part.

::: pyq 1-20240924-S2-M21 = 120%
A cell phone is available for Rs.600 or for Rs.300 cash down payment together with Rs.360 to be paid after two months. Find the rate of interest charged under this scheme.
--
Unpaid amount $=300$. Paid after 2 months $=360$. Interest $=60$, which is 20% in 2 months, so $20\times6=120\%$ a year.
:::

### [[si-sub-multiple]]

::: f
If a sum becomes $n$ times itself in $T$ years: $\;RT=100(n-1)$.
:::

**Why.** To become $n$ times, the interest must be $(n-1)$ times the principal.

::: pyq 1-20221212-S4-M24 = 28 years
A sum of money doubles itself in 7 years at simple interest. In how much time will it become 5 times of itself?
--
Doubling needs interest of $1P$, taking 7 years. Five times needs $4P$, taking $4\times7=28$ years.
:::

::: trap
At simple interest, "double in 7 years" does **not** mean "4 times in 14 years". That is the compound-interest rule.
:::

### [[si-sub-amount-two-times]]

**Method.** Subtract the two amounts. The difference is the interest for the extra years only.

::: pyq 1-20250923-S2-M03 = 5%
A sum amounts to ₹6,600 in 2 years and ₹7,200 in 4 years at simple interest. What is the rate of interest per annum?
--
2 years' interest $=600$, so 300 a year. $P=6600-600=6000$. Rate $=\frac{300}{6000}=5\%$.
:::

### [[si-sub-rate-time-change]]

**Method.** Only the **change** in $R\times T$ matters. It is a percentage of the principal.

::: pyq 1-20240918-S1-M01 = 3,600
A certain sum of money is given at a certain rate of simple interest for 6 years. Had it been given at 7% higher rate, it would have fetched ₹1,512 more. Find the sum (in ₹).
--
Extra interest $=7\times6=42\%$ of the sum $=1512$. Sum $=\frac{1512}{0.42}=3600$.
:::

**Variation: rate changes every year.** Add the yearly rates.

::: pyq 1-20230717-S3-M19 = Rs. 20,000
A person took a loan at 5% per annum simple interest during the first year and with an increase of 0.5% simple interest every year from the second year onwards. After 4 years, he paid Rs. 4,600 as a total interest to settle the loan completely. How much was the loan?
--
$5+5.5+6+6.5=23\%$. Loan $=\frac{4600}{0.23}=20000$.
:::

### [[si-sub-split-parts]]

**Method 1: assume all of it at the lower rate**, then the shortfall comes from the other part.

::: pyq 1-20250924-S1-M02 = ₹5000
A sum of ₹8000 is lent out in two parts, one at 5% simple interest and the other at 7% simple interest. If the annual interest is ₹500, the sum lent at 7% is:
--
All at 5% would give 400. The extra 100 comes from the 7% part, at 2% more: $\frac{100}{0.02}=5000$.
:::

**Method 2: alligation** on the rates, when an average rate is known.

::: pyq 1-20240918-S2-M14 = 1,30,000 and 70,000
A total of ₹2,00,000 is divided into two parts for investing in different banks on simple interest. One yields 4% p.a. while the other yields 6% p.a. If the total interest at the end of one year is equivalent to 4.7% p.a. on the whole amount, the amount (in ₹) invested in each bank is ____, respectively.
--
$4\%:6\%=(6-4.7):(4.7-4)=1.3:0.7=13:7$. So 1,30,000 and 70,000.
:::

**Variation: equal interests.** If the interests are equal, the parts are in the ratio $\frac1{R_1T_1}:\frac1{R_2T_2}$. If the **amounts** are equal, the parts are in the ratio $\frac1{100+R_1T_1}:\frac1{100+R_2T_2}$.

### [[si-sub-installment]]

**Idea.** Compare everything at the **end** of the period. The loan grows for the full time. Each instalment earns interest from the day it is paid.

::: pyq 1-20221202-S3-M21 = ₹1,200
What annual instalment will discharge a debt of ₹5,664 in 4 years at 12% simple interest?
--
"Debt due in 4 years" is already the final amount. Instalment $x$ paid at the end of years 1, 2, 3, 4 earns interest for 3, 2, 1, 0 years: $4x+x\times\frac{12(3+2+1)}{100}=4.72x=5664$. $x=1200$.
:::

**Variation: a loan taken now.** First grow the loan.

::: pyq 1-20221213-S3-M13 = ₹$730\frac{10}{63}$
A person borrowed ₹2,000 at 5% annual simple interest repayable in 3 equal annual installments. What will be the annual installment?
--
Loan after 3 years $=2000\times1.15=2300$. Instalments: $3x+x\times\frac{5(2+1)}{100}=3.15x$. $x=\frac{2300}{3.15}=730\frac{10}{63}$.
:::

::: trap
Decide whether the given sum is the **present** loan or the debt **due at the end**. In the first case multiply by $1+\frac{RT}{100}$ first.
:::

## Common mistakes

- Leaving months as a whole number in $T$.
- Treating the amount as the interest.
- For "becomes $n$ times", using $n$ instead of $n-1$.
- Taking a "7% higher rate" as 7% of the old rate. It means 7 percentage points.

## Revision sheet

| Situation | Tool |
|:-----|:-------|
| Interest | $RT\%$ of $P$ |
| $n$ times | $RT=100(n-1)$ |
| Two amounts | difference = interest of the extra years |
| Change in rate or time | change in $RT$ = % of $P$ |
| Two parts | assume one rate, or alligation |
| Instalment, debt $D$ due | $D=nx+\frac{xR}{100}\cdot\frac{n(n-1)}2$ |

{{PRIORITY}}

::: recall
**Quick recall**

1. A sum triples in 10 years at SI. Rate?
2. What is SI on ₹7300 at 10% for 50 days?
3. ₹800 becomes ₹920 in 3 years. If the rate were 3% more, what would it become?

*Answers:* 1. 20%. 2. ₹100. 3. ₹992.
:::

%chk 7300*10*50/36500 == 100 and 920+800*.09 == 992
