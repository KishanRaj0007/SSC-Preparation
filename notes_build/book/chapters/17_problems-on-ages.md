# Problems on Ages

{{HEAD}}

## What this chapter does

Age questions are linear equations with one built-in fact: **everyone grows older at the same rate**. The ratio of two ages keeps changing, but their **difference never does**. That single fact gives a shortcut for most questions. You need {{REF ratio-proportion}}.

{{CONCEPTS}}

## Foundations

Write each age at the time the question describes. If the present age is $x$, then $n$ years ago it was $x-n$, and $n$ years later it will be $x+n$. For a group of $k$ people, the total age changes by $kn$.

::: f
Difference of ages $=$ constant. $\quad$ If two ages are $a:b$ at one time, then one part $=\dfrac{\text{difference}}{a-b}$.
:::

A small table keeps the times straight:

| Person | $n$ years ago | Now | $m$ years later |
|:--|:--|:--|:--|
| A | $x-n$ | $x$ | $x+m$ |
| B | $y-n$ | $y$ | $y+m$ |

## Problem patterns

### [[age-sub-ratio-time]]

**Method.** Start from the time where the ratio is given. Name the ages $7x$ and $5x$ **at that time**, then move to the second time.

::: pyq 2-20230306-M27 = $23\frac12$ years
Six years ago, the ratio of ages of A to B was 7 : 5. After 4 years from now, the ratio of their ages will be 11 : 9. What is A's age at present?
--
From "6 years ago" to "4 years from now" is 10 years. $\frac{7x+10}{5x+10}=\frac{11}9$. So $63x+90=55x+110$ and $x=2.5$.

A now $=7(2.5)+6=23\frac12$ years.
:::

::: fast
**Equal-difference method.** $7:5$ and $11:9$ both have a difference of 2 parts, so the parts are the same size. A moves from 7 to 11 parts in 10 years: 4 parts = 10 years, one part = 2.5 years.
:::

**Variation: "how many years ago?"** The difference is known, so find the part.

::: pyq 1-20240923-S2-M09 = 5
Hema is 20 years old and her sister Neha is 30 years old. How many years ago were their ages in the ratio of 3 : 5?
--
Difference $=10=2$ parts, so one part is 5. Hema was $3\times5=15$ then. That was 5 years ago.
:::

::: pyq 1-20240924-S3-M05 = 17
One year ago, the age of B was twice that of A. After 9 years, if the ratio of the ages of B and A would be 4 : 3, then the sum of their present ages is ____ years.
--
One year ago: $A=a$, $B=2a$. The time gap to "after 9 years" is 10 years. $\frac{2a+10}{a+10}=\frac43$ gives $6a+30=4a+40$, $a=5$. Present ages 6 and 11. Sum 17.
:::

::: trap
Count the gap between the two times properly. From 6 years ago to 4 years later is 10 years, not 4.
:::

### [[age-sub-times]]

"A is three times as old as B" means $A=3B$. "A is three times **older than** B" is used loosely in papers; check against the options.

::: pyq 1-20230714-S2-M25 = 35
The present age of Rahim is five times the present age of his daughter, Savita. Seven years from now, Rahim will be three times as old as Savita. What is the present age (in years) of Rahim?
--
$5x+7=3(x+7)$, so $2x=14$ and $x=7$. Rahim is 35.
:::

::: pyq 1-20230719-S3-M04 = 42; 12
Mother told her daughter, "Seven years ago, I was seven times as old as you were then. Also, three years from now, I shall be three times as old as you will be". Find the present ages of the mother and the daughter, respectively.
--
Seven years ago: $7d$ and $d$. Ten years after that: $7d+10=3(d+10)$, so $d=5$. Now the daughter is 12 and the mother is 42.
:::

### [[age-sub-sum-average]]

**Method.** Treat the family as a total. Every living member adds one year per year.

::: pyq 1-20221212-S4-M04 = 75
The average age of six members of a family is 40 years. If the age of a guest is included, then the average age increases by 12.5%. What is the age (in years) of the guest?
--
$12.5\%$ of 40 is 5, so the new average is 45. Guest $=40+7\times5=75$.
:::

::: pyq 1-20240919-S2-M16 = 20
The sum of the ages of 6 children born at the interval of two years each is 90 years. What is the age (in years) of the eldest child?
--
Average $=15$. The ages are 10, 12, 14, 16, 18, 20. The eldest is 20.
:::

**Variation: a chain of relations.** Express everyone through one person.

::: pyq 2-20250118-M24 = 69 years
Anil and Beena are friends, and the difference between their ages is 5 years. Anil's father Dinesh is three times as old as Anil, and Beena is twice as old as her sister Charu. The ages of Dinesh and Charu differ by 45 years. If Beena is older than Anil, then find the sum of the present ages of both Dinesh and Charu.
--
Anil $=x$, Beena $=x+5$, Dinesh $=3x$, Charu $=\frac{x+5}2$. $3x-\frac{x+5}2=45$ gives $5x=95$, $x=19$. Dinesh 57, Charu 12, sum 69.
:::

## Common mistakes

- Adding the years to only one person.
- Forgetting that a child may not have been born at the earlier time. If an age becomes negative, that person was not in the family total.
- Answering with the age at the other time. Reread whether the question asks "present", "ago" or "after".

## Revision sheet

| Fact | Use |
|:----|:------|
| Difference is constant | one part = difference ÷ (difference of ratio terms) |
| Two ratios at two times | make the differences equal; growth in parts = years passed |
| Family total | rises by (number of members) × years |

{{PRIORITY}}

::: recall
**Quick recall**

1. Ages are 5 : 3 and differ by 12 years. Find them.
2. In 8 years the ratio 4 : 3 becomes 6 : 5. Find the present ages.

*Answers:* 1. 30 and 18. 2. Equal differences, 2 parts = 8 years, so 16 and 12.
:::
