# Mixture and Alligation

{{HEAD}}

## What this chapter does

Mixing two things of different strength or price gives something in between. **Alligation** finds the mixing ratio by looking at the distances from the middle. The same picture solves average, profit, interest and speed questions, so it is worth more than its own chapter. It rests on the combined average in {{REF avg-sub-groups}}.

{{CONCEPTS}}

## Foundations

### Why alligation works

Mix quantities $q_1$ and $q_2$ with values $c$ (cheaper) and $d$ (dearer) to get mean $m$. The loss on one side must equal the gain on the other: $q_1(m-c)=q_2(d-m)$. Therefore

::: f
$$\frac{\text{quantity of cheaper}}{\text{quantity of dearer}}=\frac{d-m}{m-c}$$
Write the two values on top, the mean in the middle, and subtract **diagonally**.
:::

{{FIG alligation "Alligation: subtract diagonally; the answers sit under the opposite item"}}

The three values must be of the **same kind**: all prices per kg, or all percentages of the same ingredient, or all profit percentages on cost price.

### Follow the ingredient that does not change

If only water is added, the amount of milk stays the same, so measure everything against the milk. Many "add to change the ratio" questions become one line this way.

### Repeated replacement

Remove $x$ litres from $V$ litres of pure liquid and replace with water. A fraction $\frac xV$ of the liquid leaves each time.

::: f
$$\text{Liquid left after }n\text{ operations}=V\left(1-\frac xV\right)^n$$
:::

## Problem patterns

### [[mix-sub-price-alligation]]

::: pyq 1-20240926-S3-M15 = 21 kg
How much rice of ₹4 per kg should be mixed to 15 kg of rice of ₹10 per kg, so as to make a mixture worth ₹6.50 per kg?
--
Cheaper : dearer $=(10-6.5):(6.5-4)=3.5:2.5=7:5$. For 15 kg of the dearer, the cheaper is $15\times\frac75=21$ kg.
:::

**Variation: water has price 0.**

::: pyq 1-20230714-S2-M10 = 1 : 7
In what ratio must water be mixed with milk, costing ₹32 per litre, in order to get a mixture costing ₹28 per litre?
--
Water : milk $=(32-28):(28-0)=4:28=1:7$.
:::

**Variation: selling price given.** Alligation uses **cost** prices. Convert the selling price to cost first.

::: pyq 1-20250917-S2-M03 = 8% Gain
A shopkeeper mixes two varieties of pulses - one costing ₹80 per kg and the other costing ₹100 per kg, in the ratio 3 : 1. If he sells the mixed variety at ₹91.80 per kg, find his gain or loss percent.
--
Cost of mixture $=\frac{3\times80+100}4=85$. Gain $=\frac{6.8}{85}\times100=8\%$.
:::

::: trap
Never place a selling price beside cost prices in the alligation cross.
:::

### [[mix-sub-mean-alligation]]

::: pyq 1-20220420-S1-M09 = 6
80% and 90% pure acid solutions are mixed to obtain 20 litres of 87% pure acid solution. Find the quantity (in litres) of 80% pure acid solution taken to form the mixture.
--
$80\%:90\%=(90-87):(87-80)=3:7$. Of 20 litres, the 80% solution is $\frac3{10}\times20=6$ litres.
:::

**Variation: profit percentages.** Overall profit is a weighted average on cost. A loss is negative.

::: pyq 2-20190913-M34 = 72
Sudha bought 80 articles at the same price. She sold some of them at 8% profit and the remaining at 12% loss resulting in an overall profit of 6%. The number of items sold at 8% profit is:
--
$8\%$ part : $(-12\%)$ part $=(6-(-12)):(8-6)=18:2=9:1$. Items at 8% profit $=\frac9{10}\times80=72$.
:::

**Variation: three liquids.** Use the balance of deviations. For concentrations 20, 30, 40 in the ratio $3:5:a$ with mean 30, the deviations give $3\times10=a\times10$, so $a=3$.

### [[mix-sub-add-to-ratio]]

**Method.** Find the ingredient that stays fixed and express the new total through it.

::: pyq 1-20240926-S2-M09 = 350 ml
Half litre of a solution contains 15% of alcohol. To change the alcohol concentration to 50%, find the quantity of alcohol to be mixed.
--
The other liquid is fixed: $85\%$ of $500=425$ ml. In the new mixture it is 50%, so the new total is 850 ml. Alcohol added $=850-500=350$ ml.
:::

::: pyq 1-20200306-S3-M10 = 25%
25 litres of a mixture contains 30% of spirit and the rest is water. If 5 litres of water is mixed in it, the percentage of spirit in the new mixture is:
--
Spirit $=7.5$ litres, fixed. New total 30 litres. $\frac{7.5}{30}=25\%$.
:::

::: fast
Adding pure ingredient or pure water is also alligation, with 100% or 0%. Raising 25 kg from 40% to 50% silver: $(100-50):(50-40)=5:1$, so add 5 kg.
:::

### [[mix-sub-two-vessels]]

**Method.** Convert each ratio to the **fraction of one ingredient**. Then use alligation or a weighted average.

::: pyq 2-20190911-M09 = 27 : 43
The ratios of copper to zinc in alloys A and B are 3 : 4 and 5 : 9, respectively. A and B are taken in the ratio 2 : 3 and melted to form a new alloy C. What is the ratio of copper to zinc in C?
--
Totals are 7 and 14 parts. Take 28 kg of A and 42 kg of B (ratio $2:3$, both divisible). Copper $=12+15=27$. Zinc $=16+27=43$.
:::

::: pyq 1-20250922-S2-M17 = 40 kg
An alloy contains tin and copper in the ratio 5:3. A second alloy contains tin and copper in the ratio 3:1. What quantity of the first alloy must be mixed with 20 kg of the second alloy to produce a new alloy with tin and copper in the ratio 4:2?
--
Tin fractions: $\frac58,\ \frac34$, target $\frac23$. First : second $=\left(\frac34-\frac23\right):\left(\frac23-\frac58\right)=\frac1{12}:\frac1{24}=2:1$. So $2\times20=40$ kg.
:::

::: trap
Do not add ratio terms of vessels directly. $3:4$ and $5:9$ do not combine to $8:13$ unless the quantities happen to be 7 and 14.
:::

### [[mix-sub-replacement]]

::: pyq 1-20250913-S1-M12 = 42.88 liters
From a 64-liter container of pure spirit, 8 liters are removed and replaced by water. This operation is performed a total of three times. What is the final quantity of spirit remaining in the container?
--
$64\left(1-\frac8{64}\right)^3=64\times\frac{343}{512}=42.875\approx42.88$ litres.
:::

**Variation: one replacement of an impure mixture.** Track the ingredient that is **not** in the added liquid.

::: pyq 1-20250912-S2-M13 = 25 litres
A 100-litre solution contains acid and water in the ratio 3:2. Some quantity of this solution is removed and replaced with pure acid. If the final ratio of acid to water becomes 7:3, how many litres of solution were replaced?
--
Water falls from 40 to 30 litres, so $\frac14$ of the water left with the removed solution. That means $\frac14$ of the solution, 25 litres, was replaced.
:::

::: pyq 1-20250926-S2-M20 = 35%
A tank contains 120 litres of liquid, 30% of which is alcohol. If 30 litres of this mixture is replaced by another liquid containing 50% alcohol, what is the percentage of alcohol in the resulting solution?
--
The final tank holds 90 litres at 30% and 30 litres at 50%. Alcohol $=27+15=42$ litres. $\frac{42}{120}=35\%$.
:::

## Common mistakes

- Writing the alligation ratio straight instead of crosswise.
- Mixing up "ratio of milk to water" $3:2$ (a fraction $\frac35$) with "milk is $\frac32$ of the mixture".
- Using the replacement formula when the added liquid already contains some of the ingredient.

## Revision sheet

| Situation | Tool |
|:-----|:--------|
| Mixing ratio | $(d-m):(m-c)$ |
| Add water or pure item | the other ingredient is fixed |
| Two alloys | fractions of one metal, then alligation |
| $n$ replacements | $V\left(1-\frac xV\right)^n$ |
| Final ratio, replacements | $\frac{\text{left}}{V}=\left(1-\frac xV\right)^n$ |

{{PRIORITY}}

::: recall
**Quick recall**

1. Mix ₹30 and ₹45 per kg to get ₹36. Ratio?
2. 40 litres of milk; 4 litres replaced by water twice. Milk left?

*Answers:* 1. $9:6=3:2$. 2. $40\times0.81=32.4$ litres.
:::
