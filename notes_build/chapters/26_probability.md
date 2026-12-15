# Probability

{{STATS}}

::: trap
**Coverage note.** Probability is a Tier-II-only topic: all 9 questions in your bank are Tier-II. They are few but each is worth more there — know every row below.
:::

## 1. Core Concepts

- **Classical probability** $P(E)=\frac{\text{favourable outcomes}}{\text{total equally likely outcomes}}$; $0\le P(E)\le1$.
- **Complement:** $P(\text{not }E)=1-P(E)$ — the fastest route for "at least one".
- **Mutually exclusive** events can't happen together ($P(A\cap B)=0$). **Independent** events don't affect each other ($P(A\cap B)=P(A)P(B)$).
- Sample spaces: 1 die — 6; 2 dice — 36; $n$ coins — $2^n$; a deck — 52 cards (4 suits × 13; 12 face cards; 4 aces).

## 2. Formula & Identity Sheet

| Rule | Formula |
|---|---|
| Addition rule | $P(A\cup B)=P(A)+P(B)-P(A\cap B)$ |
| Exactly one of A, B | $P(A)+P(B)-2P(A\cap B)$ |
| A but not B | $P(A)-P(A\cap B)$ |
| Independent | $P(A\cap B)=P(A)P(B)$ (test for independence) |
| At least one of independent $A_1,\dots,A_n$ | $1-(1-p_1)(1-p_2)\cdots(1-p_n)$ |
| Exactly one of two independent events | $p_1(1-p_2)+p_2(1-p_1)$ |
| Conditional | $P(A\mid B)=\frac{P(A\cap B)}{P(B)}$ |
| Odds in favour $a:b$ | $P=\frac{a}{a+b}$; odds against $a:b$ → $P=\frac{b}{a+b}$ |
| Binomial ($n$ trials, success $p$) | $P(X=r)=\binom nr p^r(1-p)^{n-r}$ |
| Two witnesses contradict each other | $p_A(1-p_B)+p_B(1-p_A)$ |
| Combinations | $\binom nr=\frac{n!}{r!(n-r)!}$ |
| Two dice: sum $s$ ($2\le s\le 12$) | ways $=6-\text{distance of } s \text{ from } 7$ (sum 7: 6 ways) |

## 3. SSC Shortcuts & Fast Methods

::: box
**Count the complement.** "At least one six in 3 throws" $=1-\left(\frac56\right)^3=\frac{91}{216}$. "At least one problem solved" when A, B solve with $\frac12,\frac13$ → $1-\frac12\cdot\frac23 = \frac23$.
:::

- **Divisible by 6 or 8 but not 24** (numbers 1 to $N$): count multiples of 6 and of 8, subtract **twice** the multiples of 24 (they are in both lists and must be removed entirely).
- **Cards:** red = 26, black = 26, face cards (J, Q, K) = 12, honours (A, K, Q, J) = 16; "a king or a heart" $=\frac{4+13-1}{52}=\frac{4}{13}$.
- **Balls without replacement:** multiply conditional fractions step by step, or use $\frac{\binom{a}{r}}{\binom{n}{r}}$.
- **Leap year with 53 Sundays:** 366 days = 52 weeks + 2 days → $\frac27$; non-leap year → $\frac17$.

::: trap
**When the shortcut fails:** $P(A\cup B)=P(A)+P(B)$ only for mutually exclusive events; for independent events subtract $P(A)P(B)$. "Exactly one" and "at least one" differ — read the wording twice.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Numbers satisfying divisibility conditions | "divisible by 6 or 8 but not by 24" | inclusion–exclusion on counts |
| Two people solving / hitting a target | "probabilities of A and B hitting are … find exactly one / at least one" | complement; exactly-one formula |
| Independence test | "are A and B independent?" | check $P(A\cap B)=P(A)P(B)$ |
| Odds | "odds against an event are 5 : 3" | $P=\frac{3}{8}$ |
| Binomial | "a coin is tossed 6 times, exactly 4 heads" | $\binom64\left(\frac12\right)^6$ |
| Witness / truth-telling | "speak the truth 60% and 70% of the time, contradict each other" | $p_A(1-p_B)+p_B(1-p_A)$ |
| Dice / coins / cards | "two dice are thrown, sum is a prime" | list outcomes from 36 |

{{NOTES}}
