# Percentage

{{HEAD}}

## What this chapter does

Percentage is the language of arithmetic. Profit, interest, discounts, population, elections and most data-interpretation questions are percentage questions in different clothes. If you master one idea here, the **multiplying factor**, the next eight chapters become much lighter. You need fractions from {{REF simplification}}.

{{CONCEPTS}}

## Foundations

### What a percentage is

"Per cent" means "out of 100". So $35\%=\frac{35}{100}$. A percentage has no meaning on its own. It is always a percentage **of something**, called the **base**.

::: f
$$x\%\text{ of }N=\frac x{100}\times N,\qquad \text{Percentage change}=\frac{\text{New}-\text{Old}}{\text{Old}}\times100$$
:::

In a comparison, the base is the quantity after the word **"than"**. "A is what percent more **than** B" puts B in the denominator.

### The multiplying factor

Increasing a number by 20% means keeping 100% and adding 20%: you now have 120%, so multiply by $1.2=\frac65$. Decreasing by 20% leaves 80%, so multiply by $0.8=\frac45$.

::: f
Increase by $r\%$: multiply by $\left(1+\frac r{100}\right)$. $\quad$ Decrease by $r\%$: multiply by $\left(1-\frac r{100}\right)$.

To go **back** to the old value, **divide** by the same factor.
:::

### Fractions to memorise

| Fraction | Percent | Fraction | Percent | Fraction | Percent |
|:--|:--|:--|:--|:--|:--|
| $\frac12$ | 50% | $\frac17$ | $14\frac27\%$ | $\frac1{12}$ | $8\frac13\%$ |
| $\frac13$ | $33\frac13\%$ | $\frac18$ | $12\frac12\%$ | $\frac1{13}$ | $7\frac9{13}\%$ |
| $\frac14$ | 25% | $\frac19$ | $11\frac19\%$ | $\frac1{14}$ | $7\frac17\%$ |
| $\frac15$ | 20% | $\frac1{10}$ | 10% | $\frac1{15}$ | $6\frac23\%$ |
| $\frac16$ | $16\frac23\%$ | $\frac1{11}$ | $9\frac1{11}\%$ | $\frac1{16}$ | $6\frac14\%$ |

Multiples follow at once: $\frac38=37\frac12\%$, $\frac27=28\frac47\%$, $\frac56=83\frac13\%$.

### Why "+20% then −20%" is a loss

Take 100. A rise of 20% gives 120. A fall of 20% is now taken on **120**, not on 100, and removes 24. You end at 96. The second percentage has a bigger base.

## Problem patterns

### [[pct-sub-other]]

**Recognise it.** One number, one percentage sentence. **Method:** translate word by word: "is" becomes $=$, "of" becomes $\times$, "%" becomes $\frac1{100}$.

::: pyq 1-20190613-S3-M15 = 500
If 85% of a number is added to 75, then the result is the number itself. The number is:
--
The missing part is $100\%-85\%=15\%$. So $15\%$ of the number is 75, and the number is $\frac{75}{0.15}=500$.
:::

**Variation: percentages of a sum and a difference.** Collect like terms to get a ratio.

::: pyq 2-20230307-M24 = 500%
If 20% of $(A+B)$ = 30% of $(A-B)$, then what percentage of $B$ is equal to $A$?
--
$2(A+B)=3(A-B)$ gives $A=5B$. So $A$ is 500% of $B$.
:::

**Variation: a mistake was made.** Compare the two factors directly.

::: pyq 1-20250921-S3-M12 = 56.25%
A number was mistakenly increased by 25% instead of decreased by 20%. By what percent is the final result more than the CORRECT value?
--
Wrong value $=1.25N$, correct value $=0.8N$. Ratio $=\frac{1.25}{0.8}=1.5625$. The wrong result is 56.25% more than the correct one.
:::

### [[pct-sub-more-less]]

**Method.** Give the last quantity in the chain the value 100 and work outwards.

::: pyq 1-20220420-S3-M23 = 10%
A is 25% more than B, and B is 40% less than C. If C is 20% more than D, then A is what percentage less than D?
--
Let $D=100$. Then $C=120$, $B=0.6\times120=72$, $A=1.25\times72=90$. So A is 10% less than D.
:::

::: f
If A is $r\%$ **more** than B, then B is $\dfrac r{100+r}\times100\%$ **less** than A.

If A is $r\%$ **less** than B, then B is $\dfrac r{100-r}\times100\%$ **more** than A.
:::

::: fast
Use fractions. "25% more" is $+\frac14$, so going back is $-\frac15$ (add the numerator to the denominator). "20% less" is $-\frac15$, so going back is $+\frac14$.
:::

### [[pct-sub-successive]]

::: f
Two changes of $a\%$ and $b\%$, one after the other: net $=\left(a+b+\dfrac{ab}{100}\right)\%$, with a minus sign for a decrease.
:::

**Why.** $\left(1+\frac a{100}\right)\left(1+\frac b{100}\right)=1+\frac{a+b}{100}+\frac{ab}{10000}$. For three or more changes, multiply the factors.

::: pyq 1-20240909-S3-M22 = 9% decrease
A number is first increased by 12% and then increased by 23%. The number, so obtained, is now decreased by 34%. What is the net increase or decrease percent in the original number (nearest to an integer)?
--
First two: $12+23+\frac{12\times23}{100}=37.76\%$. With $-34\%$: $37.76-34-\frac{37.76\times34}{100}=3.76-12.84=-9.08\%$. A decrease of about 9%.
:::

::: fast
Equal rise and fall of $x\%$ always gives a **loss** of $\frac{x^2}{100}\%$. For 50% it is 25%.
:::

### [[pct-sub-income-salary]]

The most asked percentage pattern in your bank.

**Method.** Take income as 100. Then expenditure and saving are plain numbers, and Income = Expenditure + Saving holds before and after the change.

::: pyq 1-20210813-S2-M02 = 56%
Radha saves 25% of her income. If her expenditure increases by 20% and her income increases by 29%, then her savings increase by:
--
Income 100, saving 25, expenditure 75. New expenditure $=90$, new income $=129$, new saving $=39$.

Increase $=\frac{39-25}{25}\times100=56\%$.
:::

**Variation: spending from what is left.** Multiply the fractions that **remain**.

::: pyq 1-20221203-S1-M16 = Rs. 2,880
Ram loses $12\frac12\%$ of his money and after spending 75% of the remainder, is left with Rs. 630. How much money did Ram have initially?
--
He keeps $\frac78$ of the money and then $\frac14$ of that: $\frac78\times\frac14=\frac7{32}$. So $\frac7{32}$ of the money is 630, and the money is $630\times\frac{32}7=2880$.
:::

**Variation: two people.** Write each expenditure as a percentage of income and equate.

::: pyq 1-20240925-S1-M01 = 7 : 3
The salaries of P and Q together amount to ₹9,60,000. P and Q save 64% and 44%, respectively of their individual salaries. If P's expenditure is 1.5 times Q's expenditure, then what is the ratio of P's salary to Q's salary?
--
P spends 36% and Q spends 56%. So $0.36P=1.5\times0.56Q=0.84Q$. $P:Q=84:36=7:3$. The total salary is not needed.
:::

::: trap
Savings do not rise by "income % − expenditure %". The two percentages have different bases.
:::

### [[pct-sub-price-consumption]]

**Idea.** Expenditure = Price × Consumption. If expenditure is fixed, price and consumption move in **inverse** ratio.

::: f
Price up by $r\%$, same expenditure: consumption must fall by $\dfrac r{100+r}\times100\%$. $\quad$ Price down by $r\%$: consumption can rise by $\dfrac r{100-r}\times100\%$.
:::

::: pyq 1-20221203-S3-M06 = 25%
If the price of salt decreases by 20%, then by what percentage should consumption be increased to keep the expenditure same?
--
Price ratio $5:4$, so consumption ratio $4:5$. Increase $=\frac14=25\%$.
:::

**Variation: expenditure also changes.** New consumption $=\dfrac{\text{expenditure factor}}{\text{price factor}}$.

::: pyq 1-20190612-S2-M02 = 7.3
The price of sugar is increased by 24%. A person wants to increase his expenditure by 15% only. By what percentage, correct to one decimal place, should he reduce his consumption?
--
$\frac{115}{124}=0.9274$. The reduction is $\frac9{124}\times100\approx7.3\%$.
:::

**Variation: "…kg more for ₹…".** The money saved by the price cut buys the extra quantity at the **reduced** price.

::: pyq 1-20220421-S3-M10 = 68
A reduction of 15% in the price of wheat enables a housewife to buy 6 kg more for ₹2,720. The reduced price of wheat per kg (in ₹) is:
--
Money saved $=15\%$ of $2720=408$. It buys 6 kg at the reduced price: $\frac{408}6=68$. (The original price would be $68\div0.85=80$.)
:::

**Variation: reduction given in rupees.** If the price drops by $d$ rupees and $m$ more articles are obtained for total $T$, then $n(n+m)=\dfrac{Tm}d$.

::: pyq 1-20240911-S3-M01 = 36
Naman bought few apples for ₹720 from a shop. He negotiated the price and the shopkeeper reduced it by ₹2 per apple. Due to this Naman could buy four more apples than what he had bought earlier. How many apples did he originally buy?
--
$n(n+4)=\frac{720\times4}2=1440=36\times40$. So $n=36$. Check: ₹20 and ₹18 per apple.
:::

### [[pct-sub-population]]

**Method.** Yearly changes are multiplied. For the population **years ago**, divide.

::: f
$$P_n=P\left(1\pm\frac r{100}\right)^n,\qquad P_{\text{ago}}=\frac P{\left(1\pm\frac r{100}\right)^n}$$
:::

::: pyq 1-20250922-S2-M12 = Rs. 5040
The value of a machine depreciates 10% in the first year, 20% in the second year, and 30% in the third year. If the initial value was Rs. 10,000, what is its value at the end of 3 years?
--
$10000\times0.9\times0.8\times0.7=5040$.
:::

::: pyq 1-20250921-S2-M10 = 50000
The population of a village increases by 8% annually. If the current population is 58,320, what was it two years ago (approx)?
--
$\frac{58320}{1.08^2}=\frac{58320}{1.1664}=50000$.
:::

### [[pct-sub-exams]]

**Idea.** Two students' marks differ by a percentage of the maximum. The same gap in marks comes from their distance to the pass mark.

::: pyq 1-20200307-S1-M16 = 264
In an examination, Anita scored 31% marks and failed by 16 marks. Sunita scored 40% marks and obtained 56 marks more than those required to pass. Find the minimum marks required to pass.
--
From Anita to Sunita: $40\%-31\%=9\%$ of the maximum, and in marks $16+56=72$. So the maximum is $\frac{72}{0.09}=800$.

Pass marks $=31\%$ of $800+16=248+16=264$.
:::

::: trap
Add the two margins when one student fails and the other passes. Subtract them when both fail or both pass.
:::

**Variation: pass percentage of a mixed group.** Take 100 students.

::: pyq 1-20210818-S1-M06 = 34.5
In an examination, 45% of all the students who appeared are boys and the rest are girls. If 60% of the boys and 70% of the girls passed, then what is the percentage of students who failed?
--
Boys 45, girls 55. Failed: $40\%$ of $45=18$ and $30\%$ of $55=16.5$. Total 34.5%.
:::

**Variation: two subjects.** If $a\%$ fail in the first, $b\%$ in the second and $c\%$ in both, then failed in at least one $=(a+b-c)\%$, and passed in both $=100-(a+b-c)$.

### [[pct-sub-elections]]

**Method.** Draw the chain: registered → polled → valid → each candidate. Multiply along it. In a two-candidate contest, a winner with $w\%$ of valid votes wins by $(2w-100)\%$.

::: pyq 1-20221208-S1-M20 = 2846
In an election between two candidates, a candidate who gets 76% of the total votes polled is elected by a majority of 1480 votes. What is the total number of votes polled? (Consider integral part only)
--
The loser has 24%, so the majority is $76-24=52\%$. Total $=\frac{1480}{0.52}\approx2846$.
:::

::: pyq 1-20240924-S1-M06 = 25,000
In an election between two candidates, 80% of the voters cast their votes, out of which 4% votes were declared invalid. A candidate got 15,360 votes which were 80% of the valid votes. Find the total number of votes.
--
$0.8\times0.96\times0.8=0.6144$. Total $=\frac{15360}{0.6144}=25000$.
:::

### [[pct-group]]

**Method.** Find the size of each part first; then apply its own percentage. When the parts are unknown, form two equations.

::: pyq 1-20220413-S1-M18 = 80%
In a factory with 400 employees, the ratio of the number of male employees to that of female employees is 5 : 3. There are 87.5% regular employees in the factory. If 92% of male employees are regular employees, then what is the percentage of regular female employees?
--
Males 250, females 150. Regular employees $=350$; regular males $=230$; regular females $=120$. As a percentage of females: $\frac{120}{150}=80\%$.
:::

::: pyq 1-20220411-S1-M07 = 500
Some students (only boys and girls) from different schools appeared for an Olympiad exam. 20% of the boys and 15% of the girls failed the exam. The number of boys who passed the exam was 70 more than that of the girls who passed the exam. A total of 90 students failed. Find the number of students that appeared for the exam.
--
$0.2B+0.15G=90$ and $0.8B-0.85G=70$. Multiply the first by 4: $0.8B+0.6G=360$. Subtract: $1.45G=290$, so $G=200$ and $B=300$. Total 500.
:::

### [[pct-sub-area-dimensions]]

**Idea.** Any product of quantities (length × breadth, price × quantity, speed × time) changes by the successive-change rule. For a square or a circle both dimensions change by the same percentage.

::: pyq 1-20250912-S3-M22 = 19%
A circular disc's radius is decreased by 10%. What is the percentage decrease in its area?
--
Area varies as $r^2$: $0.9^2=0.81$, a decrease of 19%.
:::

In reverse: if a square's area rises by 69%, the side factor is $\sqrt{1.69}=1.3$, a rise of 30%. More of these are in {{REF m2-sub-change-percent}} and {{REF m3-sub-percent-change}}.

## Common mistakes

- Using the wrong base. "Than" or "of" is followed by the base.
- Adding successive percentages: +10% and +20% make 32%, not 30%.
- Reversing a 20% increase by subtracting 20%. You must divide by 1.2.
- Confusing percentage **points** with percent. From 40% to 50% is 10 points, but a 25% increase.
- Taking the candidate's percentage on polled votes when the question says **valid** votes.

## Revision sheet

| Situation | Tool |
|:------|:---------|
| Change by $r\%$ | multiply by $1\pm\frac r{100}$; to reverse, divide |
| Two changes | $a+b+\frac{ab}{100}$ |
| $+x\%$ and $-x\%$ | loss of $\frac{x^2}{100}\%$ |
| $r\%$ more, look back | $\frac r{100+r}\times100\%$ less |
| Fixed expenditure | consumption is inverse to price |
| Price cut, more kg | saving ÷ extra kg = reduced price |
| Pass marks | difference in % = sum of margins |
| Two candidates | majority $=(2w-100)\%$ of valid votes |

{{PRIORITY}}

::: recall
**Quick recall**

1. A is 50% more than B. B is what percent less than A?
2. Net change for +30% and −20%?
3. Write $\frac5{16}$ as a percentage.
4. A price rises 25%. By how much must consumption fall for the same expenditure?

*Answers:* 1. $33\frac13\%$. 2. $+4\%$. 3. $31\frac14\%$. 4. 20%.
:::
