# Time and Work

{{HEAD}}

## What this chapter does

Work questions look different but use one plan: choose a convenient **total work**, find how much each person does **per day**, then add, subtract or sequence those amounts. The LCM from {{REF hcf-lcm}} chooses the total for you. {{REF pipes-cisterns}} is the same chapter with water.

{{CONCEPTS}}

## Foundations

### The LCM method

A does a job in 12 days, B in 18 days. Let the job be $\text{LCM}(12,18)=36$ units. Then A does 3 units a day and B does 2 units a day. Together: 5 units a day, so $\frac{36}5=7\frac15$ days. No fractions appear until the last step.

::: f
$$\text{Work}=\text{Efficiency}\times\text{Time}$$
For the same work, efficiency and time are in **inverse** ratio. For two people taking $a$ and $b$ days: together $\dfrac{ab}{a+b}$ days.
:::

### Man-days

If all workers are equal, work is measured in worker × days × hours.

::: f
$$\frac{M_1D_1H_1}{W_1}=\frac{M_2D_2H_2}{W_2}$$
$M$ = workers, $D$ = days, $H$ = hours a day, $W$ = work done.
:::

## Problem patterns

### [[tw-sub-together]]

::: pyq 1-20250913-S2-M16 = $9\frac35$ days
A can lay railway track between two specified stations in 16 days, while B can complete the same task in 12 days. When C assists them, they manage to finish the job in just 4 days. How long would it take for C to complete the job on their own?
--
Work $=48$. A 3, B 4 units a day. All three: $\frac{48}4=12$ a day. So C does 5 a day. Time $=\frac{48}5=9\frac35$ days.
:::

**Variation: pairs.** Adding (A+B), (B+C), (C+A) counts everyone twice.

::: pyq 1-20230720-S3-M04 = 8
A and B can do a project in 9 days. B and C can do it in 12 days while C and A can do it in 18 days. In how many days A, B and C all working together, can finish the project?
--
Work $=36$. Pairs do 4, 3, 2 a day. Sum $=9=2(A+B+C)$, so all three do 4.5 a day. Time $=8$ days.
:::

To find A alone, subtract: $(A+B+C)-(B+C)=4.5-3=1.5$ units a day, 24 days.

### [[tw-sub-efficiency-ratio]]

**Method.** Turn the sentence into an efficiency ratio. "60% more efficient" is $160:100=8:5$. "Takes twice as long" is efficiency $1:2$.

::: pyq 1-20230714-S3-M01 = $18\frac34$ days
Virat can complete a work in 30 days and Daniel is 60% more efficient than Virat to complete the same work. Find the total time taken by Daniel to complete the work.
--
Efficiency Virat : Daniel $=5:8$, so time $=8:5$. Daniel takes $30\times\frac58=18\frac34$ days.
:::

::: pyq 1-20210823-S2-M21 = 21
To do a certain work, efficiencies of A and B are in the ratio 7 : 5. Working together, they can complete the work in $17\frac12$ days. In how many days, will B alone complete 50% of the same work?
--
Work $=12\times17.5=210$. Half is 105. B does 5 a day: 21 days.
:::

**Variation: difference of times is known.** If P is twice as efficient as Q, the times are $1:2$. A difference of 40 days gives 40 and 80 days.

::: trap
"40% less efficient than B" is $60:100=3:5$. It does not mean B is 40% more efficient than A.
:::

### [[tw-sub-leave-join]]

**Method.** Find who worked on which days. Count each person's total units.

::: pyq 1-20250918-S2-M05 = 8 days
A and B can finish a certain job in 28 and 35 days, respectively. They started working together, but A left after a while, and B managed to complete the remaining work in 17 days. How many days did A work before leaving?
--
Work $=140$; A 5, B 4 a day. B's last 17 days: 68 units. The other 72 units were done together at 9 a day: 8 days.
:::

**Variation: "leaves $x$ days before completion".** Pretend the person stays till the end. The extra units they would have done are added to the work.

::: pyq 1-20221212-S4-M02 = 8
Aarif, Arun and Abraham can do a work in 12, 20 and 24 days, respectively. They all begin together. Arun leaves the work 3 days and Abraham 6 days before its completion. In how many days is the work finished?
--
Work $=120$; efficiencies 10, 6, 5. Add the missing work: $120+3\times6+6\times5=168$. All three do 21 a day: $\frac{168}{21}=8$ days.
:::

### [[tw-sub-alternate]]

**Method.** Find the work of one full **cycle**, count complete cycles, then finish the remainder in the correct order.

::: pyq 1-20230720-S2-M05 = $14\frac13$
A and B can complete a piece of work in 12 days and 18 days, respectively. If they work at it alternately, A beginning, in how many days will the work be finished?
--
Work $=36$; A 3, B 2. A 2-day cycle does 5 units. 7 cycles (14 days) do 35. The last unit is done by A in $\frac13$ day. Total $14\frac13$ days.
:::

**Variation: a daily worker with helpers on some days.**

::: pyq 1-20230726-S3-M15 = 4 days
X, Y and Z can complete a work in 5 days, 15 days and 30 days, respectively. In how many days can the work be completed if X is assisted by Y and Z together, on every second day?
--
Work $=30$; X 6, Y 2, Z 1. Day 1: 6. Day 2: 9. Each pair of days does 15, so 4 days.
:::

::: trap
Do not divide the total by the cycle work and stop. The remainder must be done by whoever's turn comes next, at that person's speed.
:::

### [[tw-sub-mdh]]

::: pyq 1-20210813-S2-M18 = 16
Eighteen persons working 8 hours a day can complete 3 units of work in 10 days. How many days are required by 25 persons to complete 5 units of work working 6 hours a day?
--
$\frac{18\times8\times10}3=\frac{25\times6\times D}5$. Left $=480$; right $=30D$. $D=16$.
:::

**Variation: men and women.** Convert all into one kind of worker.

::: pyq 1-20230719-S3-M13 = 12
Work done by 8 men is completed in 10 days. The same work can be completed in 12 days when done by 10 women. How many days will it take to complete when 4 men and 4 women are employed to perform the same job?
--
80 man-days = 120 woman-days, so 1 man = 1.5 women. 4 men + 4 women = 10 women. Time $=\frac{120}{10}=12$ days.
:::

When two mixed groups are given, such as $5m+8w$ in 12 days and $3m+7w$ in 15 days, equate the total work: $12(5m+8w)=15(3m+7w)$, and find $m:w$.

**Variation: workers join midway.** Compare the remaining work in man-days.

::: pyq 1-20230718-S1-M02 = $3\frac13$ days
30 men can complete a work in 12 days. After 6 days, 24 more men joined them. How many days will they now take to complete the remaining work?
--
Remaining work $=30\times6=180$ man-days. With 54 men: $\frac{180}{54}=3\frac13$ days.
:::

**Variation: someone drops out every day.** The daily workers form an AP.

::: pyq 1-20230725-S4-M03 = 42
A group of college students had decided to complete a project in 10 days. As 2 students dropped out every day, the project got completed at the end of the 15th day. The number of students at the beginning of the project was:
--
$10n=n+(n-2)+\cdots$ for 15 days $=15n-2(0+1+\cdots+14)=15n-210$. So $5n=210$ and $n=42$.
:::

### [[tw-sub-wages]]

::: f
Wages are shared in the ratio of **work done** = efficiency × days worked. If all work the same days, it is the ratio of efficiencies, not of times.
:::

::: pyq 1-20230727-S1-M12 = ₹750
Ashok and Anil undertake to do a piece of work for ₹4,500. Ashok alone could do the work in 8 days and Anil in 12 days. With the assistance of Amar, they finished the work in 4 days. What is the share of Amar?
--
In 4 days Ashok does $\frac48=\frac12$ and Anil $\frac4{12}=\frac13$. Amar did the remaining $\frac16$. Share $=\frac{4500}6=750$.
:::

## Common mistakes

- Adding days instead of daily work.
- Dividing wages in the ratio of days needed. A faster worker needs fewer days but earns more.
- Forgetting to change the number of workers after someone leaves.
- In alternate-day questions, starting with the wrong person.

## Revision sheet

| Situation | Tool |
|:-----|:-------|
| Total work | LCM of the given days |
| A and B | $\frac{ab}{a+b}$ |
| Three pairs | add, then halve |
| Leaves $x$ days early | add the missing work to the total |
| Alternate days | work per cycle, then the remainder |
| Workers, days, hours | $\frac{MDH}W$ constant |
| Wages | ratio of work done |

{{PRIORITY}}

::: recall
**Quick recall**

1. A takes 10 days and B 15. Together?
2. A is twice as fast as B; together they take 12 days. A alone?
3. 12 men finish in 8 days. How long do 16 men take?

*Answers:* 1. 6 days. 2. Work 36 units, A does 2 a day: 18 days. 3. 6 days.
:::
