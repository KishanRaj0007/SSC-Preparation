# Average

{{HEAD}}

## What this chapter does

An average is the value each member would have if the total were shared equally. Almost every question is about **totals**: a total changes because someone joins, leaves, is replaced or was recorded wrongly. Averages return in {{REF tsd-sub-average-speed}}, {{REF mixture-alligation}}, {{REF statistics}} and {{REF data-interpretation}}.

{{CONCEPTS}}

## Foundations

::: f
$$\text{Average}=\frac{\text{Sum}}{\text{Number}},\qquad \text{Sum}=\text{Average}\times\text{Number}$$
:::

**The balance idea.** Think of the average as a balance point. The amounts above it and below it cancel exactly. For 40, 44, 51, choose 45 as a guess: deviations are $-5,-1,+6$, total 0, so 45 is the average. This "assumed mean" method avoids large sums.

**What changes and what does not.** If every value rises by $k$, the average rises by $k$. If every value is multiplied by $k$, the average is multiplied by $k$.

::: f
For equally spaced numbers, the average is the **middle** value $=\dfrac{\text{first}+\text{last}}2$.

| Numbers | Average |
|:--|:--|
| $1$ to $n$ | $\frac{n+1}2$ |
| first $n$ even numbers | $n+1$ |
| first $n$ odd numbers | $n$ |
| squares of $1$ to $n$ | $\frac{(n+1)(2n+1)}6$ |
| cubes of $1$ to $n$ | $\frac{n(n+1)^2}4$ |
:::

## Problem patterns

### [[avg-sub-basic]]

**Method.** Change each average to a sum, then add or subtract.

::: pyq 1-20250914-S2-M09 = ₹13,750
The monthly average salary for 8 employees plus one supervisor is ₹15,000. If the supervisor earns ₹25,000, what is the average salary of the 8 employees?
--
Total $=9\times15000=135000$. Without the supervisor: $110000$. Average $=\frac{110000}8=13750$.
:::

**Variation: number of items from a change in average.** Extra total ÷ change in average = number.

::: pyq 1-20210823-S1-M12 = 11
In an examination, the average score of a student was 67.6. If he would have got 27 more marks in Mathematics, 10 more marks in Computer Science, 18 more marks in History and retained the same marks in other subjects, then his average score would have been 72.6. How many papers were there in the examination?
--
Extra marks $=27+10+18=55$. Average rises by 5. Number of papers $=\frac{55}5=11$.
:::

### [[avg-sub-consecutive]]

::: pyq 1-20250912-S3-M10 = 377
What is the average of all integers between 300 and 450 that are exactly divisible by 13?
--
First multiple: $13\times24=312$. Last: $13\times34=442$. Average $=\frac{312+442}2=377$.
:::

::: pyq 1-20210817-S1-M13 = 31
The average of 8 consecutive even numbers written in ascending order is 17. What is the average of the last three numbers, 36 and 53?
--
The average 17 lies between the 4th and 5th numbers, so these are 16 and 18, and the list ends 20, 22, 24. Sum $=20+22+24+36+53=155$. Average $=31$.
:::

### [[avg-sub-groups]]

The most asked average pattern in your bank.

::: f
$$\text{Combined average}=\frac{n_1a_1+n_2a_2}{n_1+n_2}$$
:::

It always lies **between** the two averages, nearer to the larger group. It equals $\frac{a_1+a_2}2$ only when the groups are equal in size.

::: pyq 1-20221203-S3-M09 = Rs. 415
A company employed 700 men and 300 women and the average wage was Rs. 450 per day. If a man got Rs. 50 more than a woman, then the daily wage of the women is:
--
Let a woman get $w$. The men's extra ₹50 spread over all 1000 workers adds $\frac{700\times50}{1000}=35$. So $w+35=450$ and $w=415$.
:::

**Shortcut: alligation.** Group sizes are in the inverse ratio of the distances from the combined average.

::: pyq 1-20230724-S1-M09 = 45
During a school excursion each student of junior school was charged Rs. 325 and each student of senior school was charged Rs. 400. If there were 80 students from junior school and the combined average amount charged per student was Rs. 352, then how many students from senior school went for the excursion?
--
Distances: $352-325=27$ and $400-352=48$. Junior : senior $=48:27=16:9$. With 80 juniors, one part is 5, so seniors $=45$.
:::

### [[avg-sub-replacement]]

::: f
**Joins:** new member $=$ old average $+\,(n+1)\times$ rise. $\quad$ **Leaves:** leaving member $=$ old average $-\,(n-1)\times$ rise.

**Replaced:** new member $=$ old member $+\,n\times$ rise. (Use a negative rise for a fall.)
:::

**Why.** A new member must first bring the old average as their own share, and then lift everyone, new member included, by the rise.

::: pyq 1-20221207-S2-M05 = 100 kg
The average weight of 12 persons increases by 3.5 kg when a new person comes in place of one of them weighing 58 kg. The weight of the new person is:
--
$58+12\times3.5=100$ kg.
:::

::: pyq 1-20200305-S3-M04 = 181 cm
The average height of 5 boys is 175 cm. A sixth boy joined the group and the average height of all the boys in the group now increased by one centimetre. The height of the sixth boy is:
--
$175+6\times1=181$ cm.
:::

**Variation: two cases with the same result.** Work with deviations from the old average.

::: pyq 1-20210823-S3-M17 = 45
There are some children in a camp and their average weight is 40 kg. If 5 children with average weight 36 kg join the camp or if 5 children with average weight 43.2 kg leave the camp, the average weight of children in both cases is equal. How many children are there in the camp, initially?
--
Joining brings $5\times(-4)=-20$ spread over $n+5$. Leaving removes $5\times3.2=16$ from $n-5$. So $\frac{20}{n+5}=\frac{16}{n-5}$, giving $20n-100=16n+80$ and $n=45$.
:::

::: trap
Count correctly. When someone **joins**, multiply by the **new** number of members. When someone is **replaced**, the number does not change.
:::

### [[avg-sub-middle-overlap]]

**Method.** If the first group and the last group overlap, their sums count the common member twice: common $=$ sum of both groups − total.

::: pyq 1-20250921-S1-M16 = 61
The average of a group of 11 numbers is 61. If the first six numbers have an average of 57 and the last six numbers have an average of 65, what is the sixth number?
--
$6\times57+6\times65-11\times61=342+390-671=61$.
:::

**Variation: a gap instead of an overlap.** Subtract the known groups.

::: pyq 1-20200306-S3-M21 = 77.33
The average of 60 student's results is 38. If the average of the first 22 students is 36, and that of the last 32 students is 32, then the average result of the remaining students is:
--
Remaining number $=60-54=6$. Remaining sum $=2280-792-1024=464$. Average $=77.33$.
:::

**Variation: a member defined by the overall average.**

::: pyq 2-20231026-M11 = 120 kg
The average weight of the first thirteen persons among fourteen persons is 78 kg. The weight of the 14th person is 39 kg more than the average weight of all the fourteen persons. Find the weight of the 14th person.
--
The extra 39 kg of the 14th person balances the other 13, raising them by $\frac{39}{13}=3$ from 78 to the overall average 81. The 14th person weighs $81+39=120$ kg.
:::

### [[avg-sub-wrong-value]]

::: f
$$\text{Correct average}=\text{old average}+\frac{\text{correct values}-\text{wrong values}}n$$
:::

::: pyq 1-20190610-S3-M18 = 64.54
The average marks of 50 students in a class was found to be 64. If the marks of two students were incorrectly entered as 38 and 42 instead of 83 and 24, respectively, then what is the correct average?
--
Change in total $=(83+24)-(38+42)=27$. Correct average $=64+\frac{27}{50}=64.54$.
:::

**Variation: number of members.** $n=\dfrac{\text{error}}{\text{change in average}}$. If 89 was entered as 98 and the average rose by 0.25, there are $\frac9{0.25}=36$ students.

### [[avg-sub-batting-runs]]

Runs are totals; innings are the number. Bowling average = runs given ÷ wickets.

::: pyq 1-20221213-S4-M19 = 88
In nine innings of cricket, the average of a batsman is 58 runs. How many runs does he need to make in the tenth innings to get the average score 61?
--
$58+10\times3=88$.
:::

::: pyq 1-20221201-S1-M11 = 188
The batting average for 27 innings of a cricket player is 47 runs. His highest score in an innings exceeds his lowest score by 157 runs. If these two innings are excluded, the average score of the remaining 25 innings is 42 runs. Find his highest score in an innings.
--
Highest + lowest $=27\times47-25\times42=1269-1050=219$. Difference $=157$. Highest $=\frac{219+157}2=188$.
:::

## Common mistakes

- Averaging two averages directly when the groups are of different sizes.
- Multiplying the rise by the old number when a member joins.
- Using $(\text{first}+\text{last})/2$ for numbers that are not equally spaced.
- In "wrong value" questions, adding the error when it should be subtracted. Ask: was the entry too large or too small?

## Revision sheet

| Situation | Formula |
|:------|:--------|
| Combined groups | $\frac{n_1a_1+n_2a_2}{n_1+n_2}$ |
| Member joins | old average + new number × rise |
| Member replaced | old member + number × rise |
| Overlap | sums of both groups − total |
| Wrong entry | shift the average by error ÷ $n$ |
| Equally spaced numbers | (first + last) ÷ 2 |

{{PRIORITY}}

::: recall
**Quick recall**

1. Average of the first 20 odd numbers?
2. The average of 9 numbers is 30. One number, 14, is removed. New average?
3. Boys average 60, girls 70, class 64. Boys : girls?

*Answers:* 1. 20. 2. $\frac{270-14}8=32$. 3. $6:4=3:2$.
:::
