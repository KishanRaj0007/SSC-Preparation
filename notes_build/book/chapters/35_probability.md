# Probability

{{HEAD}}

## What this chapter does

Probability measures how likely an event is, on a scale from 0 (impossible) to 1 (certain). Your bank has very few probability questions, and all of them are from Tier-II. So this chapter is short: learn the four basic rules and the standard counts for cards and dice.

{{CONCEPTS}}

## Foundations

When all outcomes are equally likely:

::: f
$$P(E)=\frac{\text{favourable outcomes}}{\text{total outcomes}},\qquad P(\text{not }E)=1-P(E)$$
**AND** (independent events): $P(A\cap B)=P(A)\,P(B)$

**OR:** $P(A\cup B)=P(A)+P(B)-P(A\cap B)$

Odds in favour $=P(E):P(\bar E)$. $\quad$ Odds against $=P(\bar E):P(E)$.
:::

**Why we subtract in OR.** Outcomes in both events are counted twice when we add. **Independent** means one event does not affect the other.

**Choosing.** The number of ways to choose $r$ things from $n$ is $\displaystyle{}^nC_r=\frac{n(n-1)\cdots(n-r+1)}{r!}$. For example ${}^{10}C_2=\frac{10\times9}2=45$.

| Object | Counts to remember |
|:--|:-------|
| Coins | $n$ coins give $2^n$ outcomes |
| Dice | two dice give 36; sum 7 has 6 ways, sums 6 and 8 have 5, sums 5 and 9 have 4 |
| Cards | 52 = 4 suits × 13; 26 red, 26 black; 4 of each rank; 12 face cards (J, Q, K); even numbers 2, 4, 6, 8, 10: 20 cards |

## Problem patterns

### [[prob-sub-cards-dice-coins]]

**With replacement** the pack is the same each time, so the draws are independent. **Without replacement** both the favourable count and the total fall.

::: pyq 2-20231026-M13 = 5/338
Three cards are drawn one after another with replacement from a pack of cards. What is the probability of getting first card a Jack, second card a black card, and third card an even numbered card?
--
$\frac4{52}\times\frac{26}{52}\times\frac{20}{52}=\frac1{13}\times\frac12\times\frac5{13}=\frac5{338}$.
:::

**Two more examples.** Two cards without replacement, both kings: $\frac4{52}\times\frac3{51}=\frac1{221}$. Two dice, sum at least 10: $3+2+1=6$ ways, $\frac6{36}=\frac16$.

### [[prob-sub-numbers]]

Count with multiples ({{REF number-system}}). "Divisible by 6 or 8" means add, then subtract the multiples of their LCM.

::: pyq 2-20260119-M11 = 25/120
A number is chosen at random from the set 1, 2, 3, …, 120. What is the probability that the number chosen is divisible by 6 or 8 but not divisible by 24?
--
By 6: 20. By 8: 15. By both (24): 5. Divisible by 6 or 8: 30. Remove the 5 multiples of 24: 25. Probability $\frac{25}{120}$.
:::

::: pyq 2-20230302-M06 = 11/21
A glass jar contains 6 white, 8 black, 4 red and 3 blue marbles. If a single marble is chosen at random from the jar, what is the probability that it is black or blue?
--
$\frac{8+3}{21}=\frac{11}{21}$.
:::

::: trap
"6 or 8 but not 24": the common multiples are counted once in the 30, and must then be removed fully. Alternatively $20+15-2\times5=25$.
:::

### [[prob-sub-independent]]

| Wanted | Calculation |
|:--|:----|
| all happen | multiply the probabilities |
| none happens | multiply the "not" probabilities |
| **at least one** | $1-P(\text{none})$ |
| exactly one of two | $P(A)P(\bar B)+P(\bar A)P(B)$ |

::: pyq 2-20230306-M08 = 251/315
The probabilities of solving a problem by three students A, B and C are $\frac37,\frac59$ and $\frac15$ respectively. The probability that problem will be solved is:
--
Nobody solves it: $\frac47\times\frac49\times\frac45=\frac{64}{315}$. Solved: $1-\frac{64}{315}=\frac{251}{315}$.
:::

::: pyq 2-20230303-M27 = 1/3
A speaks the truth 5 out of 7 times and B speaks truth 8 out of 9 times. What is the probability that they contradict each other in stating the same fact?
--
One is true and the other false: $\frac57\times\frac19+\frac27\times\frac89=\frac{21}{63}=\frac13$.
:::

**Variation: repeated trials (binomial).** Exactly $r$ successes in $n$ trials: ${}^nC_r\,p^rq^{n-r}$, where $q=1-p$.

::: pyq 2-20230307-M03 = $\frac{1125\times3^8}{8^{10}}$
A person can hit a target 5 times out of 8 shots. If he fires 10 shots, what is the probability that he will hit the target twice?
--
${}^{10}C_2\left(\frac58\right)^2\left(\frac38\right)^8=\frac{45\times25\times3^8}{8^{10}}=\frac{1125\times3^8}{8^{10}}$.
:::

### [[prob-sub-set-algebra]]

::: f
$P(\bar A\cup\bar B)=1-P(A\cap B)$, $\quad P(\bar A\cap\bar B)=1-P(A\cup B)$, $\quad P(A\text{ only})=P(A)-P(A\cap B)$
:::

::: pyq 2-20231026-M10 = 29/25
If $P(A\cup B)=\frac59$, $P(\bar A\cup\bar B)=\frac{13}{27}$, $P(A)=\frac{11}{18}$, then the odds against the event $B$ are:
--
$P(A\cap B)=1-\frac{13}{27}=\frac{14}{27}$. $P(B)=\frac{30+28-33}{54}=\frac{25}{54}$. Odds against $=29:25$.
:::

The data of this question are not consistent, because $P(A)=\frac{33}{54}$ cannot be larger than $P(A\cup B)=\frac{30}{54}$. The keyed answer still follows from the formula. In the exam, apply the formula and move on.

## Common mistakes

- Adding probabilities for "and", or multiplying for "or".
- Forgetting to subtract the overlap in "or".
- Using 52 again for the second card when there is no replacement.
- Writing odds as a probability. Odds of $3:2$ in favour mean probability $\frac35$.

## Revision sheet

| Phrase | Do this |
|:----|:------|
| not | $1-P$ |
| and (independent) | multiply |
| or | add, subtract the overlap |
| at least one | $1-$ none |
| exactly $r$ of $n$ | ${}^nC_rp^rq^{n-r}$ |

{{PRIORITY}}

::: recall
**Quick recall**

1. Three coins are tossed. Probability of at least one head?
2. Two dice are thrown. Probability of sum 7?
3. One card is drawn. Probability of a king or a heart?
4. Odds in favour are $2:7$. Probability?

*Answers:* 1. $\frac78$. 2. $\frac16$. 3. $\frac4{13}$. 4. $\frac29$.
:::
