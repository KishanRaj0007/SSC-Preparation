# Ratio and Proportion

{{HEAD}}

## What this chapter does

A ratio compares two quantities by division. It ignores the actual sizes and keeps only the shape: 10 : 15 and 2 : 3 say the same thing. Working with **parts** instead of actual values is the fastest habit you can build for {{REF partnership}}, {{REF mixture-alligation}}, {{REF problems-on-ages}} and {{REF time-speed-distance}}.

{{CONCEPTS}}

## Foundations

### Ratio as parts

If a sum is divided in the ratio $2:3$, imagine 5 equal parts: one person takes 2 and the other 3. Everything follows from the value of **one part**.

::: f
Amount $S$ divided in $a:b$: shares $=\dfrac a{a+b}S$ and $\dfrac b{a+b}S$. $\quad$ Difference of shares $=\dfrac{a-b}{a+b}S$.
:::

A ratio stays the same when both terms are **multiplied or divided** by the same number. It changes when the same number is **added or subtracted**. The quantities must be in the same unit.

### Proportion

Four numbers are in proportion when $a:b=c:d$. Then the product of the outer terms equals the product of the inner terms.

::: f
$$a:b::c:d\iff ad=bc$$

| Name | Meaning | Value |
|:--|:--|:--|
| Fourth proportional to $a,b,c$ | $a:b::c:x$ | $x=\frac{bc}a$ |
| Third proportional to $a,b$ | $a:b::b:x$ | $x=\frac{b^2}a$ |
| Mean proportional of $a,b$ | $a:x::x:b$ | $x=\sqrt{ab}$ |
:::

Useful rules if $\frac ab=\frac cd$: $\ \frac{a+b}b=\frac{c+d}d$ (componendo), $\ \frac{a-b}b=\frac{c-d}d$ (dividendo), $\ \frac{a+b}{a-b}=\frac{c+d}{c-d}$ (both together).

### Names of ratios

Duplicate ratio of $a:b$ is $a^2:b^2$; triplicate is $a^3:b^3$; sub-duplicate is $\sqrt a:\sqrt b$; inverse is $b:a$. The compound ratio of $a:b$ and $c:d$ is $ac:bd$.

## Problem patterns

### [[ratio-sub-other]]

**Method.** Write the ratio as a fraction, reduce it, and scale it to the known value.

::: pyq 1-20200303-S3-M09 = 28
Two numbers are in the ratio 5 : 7. If the first number is 20, then the second number will be:
--
5 parts $=20$, so one part is 4. Second $=7\times4=28$.
:::

To compare ratios, cross-multiply: $\frac37$ and $\frac49$ give $27$ and $28$, so $\frac49$ is larger.

### [[ratio-sub-compound-ratio]]

**Method.** To join $A:B$ and $B:C$, make the $B$ terms equal by using their LCM.

::: pyq 1-20240910-S2-M04 = 15:20:48
If A:B = 6:8 and B:C = 5:12, then A:B:C is:
--
$A:B=3:4$ and $B:C=5:12$. Make B equal to 20: $15:20$ and $20:48$. So $15:20:48$.
:::

::: fast
If only the end ratio is needed, multiply the fractions. For $A:B=3:4$, $B:C=6:7$, $C:D=14:15$: $\frac AD=\frac34\times\frac67\times\frac{14}{15}=\frac35$.
:::

**Variation: "3A = 4B = 6C".** Divide the LCM by each coefficient: LCM 12 gives $A:B:C=4:3:2$. If instead $\frac A3=\frac B4=\frac C6$, the ratio is directly $3:4:6$.

### [[ratio-expression]]

**Method.** Only the ratio matters, so replace the letters by the ratio numbers.

::: pyq 1-20250922-S3-M08 = 19:7
If $x:y=2:5$, then what is $(2x+3y):(x+y)$?
--
Put $x=2$, $y=5$: $(4+15):(2+5)=19:7$.
:::

This works only when every term has the **same degree**. In reverse, cross-multiply and collect.

::: pyq 1-20190613-S2-M03 = 5 : 7
If $(5a-3b):(4a-2b)=2:3$, then $a:b$ is equal to:
--
$3(5a-3b)=2(4a-2b)$, so $15a-9b=8a-4b$ and $7a=5b$. $a:b=5:7$.
:::

### [[ratio-sub-divide-amount]]

::: pyq 1-20210817-S1-M01 = 9024
A sum of Rs. 31866 is divided between A, B and C such that the ratio of shares of A and B is 9 : 8 and that of A and C is 4 : 5. The share (in Rs.) of B is:
--
Make A equal to 36: $A:B:C=36:32:45$, total 113 parts. One part $=\frac{31866}{113}=282$. B $=32\times282=9024$.
:::

**Variation: sum of squares or cubes.** Use $k$ and collect powers.

::: pyq 1-20221209-S3-M23 = 208
Three positive numbers are in the ratio of 4 : 5 : 7, and the sum of their squares is 15,210. Find the sum of the three numbers.
--
$(16+25+49)k^2=90k^2=15210$, so $k^2=169$ and $k=13$. Sum $=16\times13=208$.
:::

### [[ratio-sub-add-subtract]]

**Method.** Write the numbers as $ax$ and $bx$, apply the change, and cross-multiply.

::: pyq 1-20240919-S3-M24 = 720
The ratio of boys to girls initial in a college is 5 : 6. If 40 boys leave the college and 50 girls join the college, the ratio will become 8 : 11. Find the number of girls (initial) in the college.
--
$\frac{5x-40}{6x+50}=\frac8{11}$. So $55x-440=48x+400$, $7x=840$, $x=120$. Girls $=720$.
:::

**Shortcut when the same number is added to both.** The difference does not change, so make the differences equal.

::: pyq 1-20221213-S1-M20 = Rs. 12,500
Salaries of Rida and Riya are in the ratio of 3 : 5, respectively. If the salary of each one is increased by Rs. 5,000, then the new ratio becomes 5 : 7. What is Riya's present salary?
--
$3:5$ and $5:7$ both have difference 2, so the parts are equal in size. Each salary rises by 2 parts $=5000$. One part $=2500$. Riya $=5\times2500=12500$.
:::

::: trap
If the two differences are not equal, multiply the ratios to make them equal **before** comparing. This works only when both quantities change by the same amount.
:::

### [[ratio-sub-proportion]]

::: pyq 1-20221208-S2-M18 = 52
The fourth proportional to 16 and 26 and 32 is:
--
$x=\frac{26\times32}{16}=52$.
:::

::: pyq 1-20221206-S2-M02 = 28.8
If $x$ is the mean proportional between 12.8 and 64.8, then the value of $x$ is:
--
$x=\sqrt{12.8\times64.8}=\sqrt{\frac{128\times648}{100}}=\frac{\sqrt{82944}}{10}=28.8$. Splitting helps: $128\times648=(64\times2)(324\times2)=(8\times18\times2)^2$.
:::

**Variation: a number is added or subtracted first.** Set up the proportion and test the options.

::: pyq 1-20221203-S3-M08 = 1
Which smallest positive number should be subtracted from each 9 and 13 so that 18 is the third proportion of them?
--
We need $(13-x)^2=18(9-x)$. For $x=1$: $144=144$. So the answer is 1.
:::

### [[ratio-sub-income-expenditure]]

**Method.** Let incomes be $5x,7x$ and so on. Income − saving = expenditure. Then use the ratio of expenditures.

::: pyq 2-20190911-M66 = ₹24,000
The ratio of the income of A to that of B is 5 : 7. A and B save ₹4,000 and ₹5,000 respectively. If the expenditure of A is equal to $66\frac23\%$ of the expenditure of B, then the total income of A and B is:
--
$66\frac23\%=\frac23$. So $5x-4000=\frac23(7x-5000)$. Multiply by 3: $15x-12000=14x-10000$, giving $x=2000$. Total $=12x=24000$.
:::

**Variation: last year and this year.** Convert each person separately.

::: pyq 2-20190912-M52 = ₹2.7 lakh
The ratio of the incomes of A and B last year was 4 : 3, respectively. The ratios of their individual incomes of the last year and the present year are 3 : 4 and 5 : 6, respectively. If their total income for the present year is ₹8.04 lakh, then the income of B last year was:
--
Last year: $4k$ and $3k$. This year: A $=4k\times\frac43=\frac{16k}3$ and B $=3k\times\frac65=\frac{18k}5$. Sum $=\frac{80k+54k}{15}=\frac{134k}{15}=8.04$, so $k=0.9$. B last year $=3k=2.7$ lakh.
:::

### [[ratio-sub-coins]]

**Method.** Number of coins × value = amount. Turn the number ratio into an amount ratio.

::: pyq 1-20210813-S3-M18 = 8
Atul purchased bread costing Rs.20 and gave a 100 rupee note to the shopkeeper. The shopkeeper gave the balance money in coins of denomination Rs.2, Rs.5 and Rs.10. If these coins are in the ratio 5 : 4 : 1, then how many Rs.5 coins did the shopkeeper give?
--
Balance $=80$. One set of $5,4,1$ coins is worth $10+20+10=40$. So there are 2 sets, and $4\times2=8$ five-rupee coins.
:::

::: trap
Convert paise to rupees before adding. Fifty 50-paise coins are worth ₹25, not ₹2500.
:::

### [[ratio-scale]]

**Idea.** "Increased in the ratio 11 : 13" means multiply by $\frac{13}{11}$. "Decreased in the ratio 5 : 3" means multiply by $\frac35$.

::: pyq 1-20170812-S1-M05 = 175000
A company, at the time of inflation reduced the staff in the ratio 5 : 3 and average salary per employee is increased in the ratio 7 : 8. By doing so, the company saved Rs 55000. What was the initial expenditure (in Rs) of company?
--
Expenditure = staff × salary, so it changes in the ratio $5\times7:3\times8=35:24$. The saving of 11 parts is 55000, so one part is 5000. Initial expenditure $=35\times5000=175000$.
:::

### [[ratio-sub-variation]]

::: f
$y$ varies **directly** as $x$: $\frac yx$ is constant. $\quad$ $y$ varies **inversely** as $x$: $xy$ is constant.
:::

::: pyq 1-20221203-S2-M18 = Rs. 3,718
The cost of a piece of diamond varies with the square of its weight. A diamond of Rs. 6,084 value is cut into 3 pieces whose weights are in the ratio 3 : 2 : 1. Find the loss involved in the cutting.
--
Whole weight 6 parts: value $\propto36$. Pieces: $9+4+1=14$. Loss $=\frac{36-14}{36}\times6084=22\times169=3718$.
:::

::: pyq 1-20230719-S1-M20 = 172
$A$ varies directly as $(B+18)$ and $A=108$ when $B=36$. Find the value of $A$ when $B=68$.
--
$\frac A{B+18}=\frac{108}{54}=2$. When $B=68$, $A=2\times86=172$.
:::

## Common mistakes

- Adding ratios of different wholes. $2:3$ and $4:5$ of different quantities cannot be added to $6:8$.
- Matching $A:B$ and $B:C$ without equalising $B$.
- Substituting ratio numbers into an expression with mixed degrees, such as $x^2+y$.
- Ignoring units (paise and rupees, cm and m).

## Revision sheet

| Need | Use |
|:------|:--------|
| One part | total ÷ sum of ratio terms |
| $A:B$, $B:C$ | equalise $B$ by LCM |
| $aA=bB=cC$ | $\frac1a:\frac1b:\frac1c$ |
| Same number added to both | equalise the differences |
| Fourth, third, mean proportional | $\frac{bc}a$, $\frac{b^2}a$, $\sqrt{ab}$ |
| Product of quantities changes | multiply the ratios |
| Direct, inverse | $\frac yx$ constant, $xy$ constant |

{{PRIORITY}}

::: recall
**Quick recall**

1. $2A=3B=4C$. Find $A:B:C$.
2. Third proportional to 6 and 12?
3. Two numbers are 3 : 5 and their difference is 14. Find them.

*Answers:* 1. $6:4:3$. 2. 24. 3. 21 and 35.
:::
