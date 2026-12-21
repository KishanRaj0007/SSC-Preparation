# Simplification

{{HEAD}}

## What this chapter does

These questions test order and care, not theory. They are quick marks once the order of operations is automatic. Everything here is used inside other chapters, so treat it as calculation practice too. Questions that hide an identity such as $a^3+b^3$ in decimals are taught in {{REF alg-sub-numeric-identity}}, and roots in {{REF surds-indices}}.

{{CONCEPTS}}

## Foundations

### The order of operations

A calculation has one agreed order, remembered as **VBODMAS**:

::: f
**V**inculum (a bar over numbers) → **B**rackets, innermost first: ( ), { }, [ ] → **O**f → **D**ivision and **M**ultiplication, left to right → **A**ddition and **S**ubtraction, left to right
:::

Two points decide most of the marks:

1. **"Of" is done before division.** It binds its two numbers into one block. $12\div2\text{ of }3=12\div6=2$, whereas $12\div2\times3=18$.
2. **Division and multiplication have equal rank.** Work from left to right. $8\div2\times4=16$, not 1.

%chk 12/(2*3) == 2 and 12/2*3 == 18 and 8/2*4 == 16

### Fractions and signs

- To divide by a fraction, multiply by its reciprocal.
- Turn a mixed number into an improper fraction before multiplying: $3\frac34=\frac{15}4$. For adding, keep whole parts and fraction parts separate.
- A minus sign before a bracket changes every sign inside: $-(a-b)=-a+b$.
- To place a decimal in a product, count the total decimal places: $0.45\times0.6$ has three, so $0.270$.

## Problem patterns

### [[simp-direct]]

**Method.** Rewrite the expression once, replacing every ÷ and × block by its value. Add and subtract only at the end.

::: pyq 1-20240913-S3-M04 = 0
Simplify the following. $16\div2-7\times15\div3+5\times5+4\times3-10$
--
Blocks: $16\div2=8$; $\ 7\times15\div3=35$; $\ 5\times5=25$; $\ 4\times3=12$.

$8-35+25+12-10=0$.
:::

::: pyq 2-20230303-M21 = 4
Find the value of given expression. $[76-90\div5\times(24-36\div3)\div3]$
--
Inner bracket: $24-12=12$. Then $90\div5\times12\div3=18\times12\div3=72$. Finally $76-72=4$.
:::

**Variation: decimals.** Convert friendly decimals to fractions: $0.125=\frac18$, $0.25=\frac14$, $0.375=\frac38$, $0.75=\frac34$. Then $0.75\div0.3=\frac{7.5}3=2.5$.

::: fast
**Digit-sum check.** A calculation with whole numbers can be checked by replacing each number with its remainder on division by 9. It catches most slips when options are close. It cannot detect two digits being swapped, and it does not work across a division that is not exact.
:::

### [[simp-bodmas-of]]

**Method.** Put a mental bracket around every "of" pair first. Then proceed as usual.

::: pyq 1-20240910-S1-M09 = 5
The value of $15\div3\text{ of }2\times2+9\div18\text{ of }2\times4-4\div8\times2$ is:
--
"Of" first: $3\text{ of }2=6$ and $18\text{ of }2=36$.

$15\div6\times2=5$; $\quad9\div36\times4=1$; $\quad4\div8\times2=1$.

$5+1-1=5$.
:::

::: pyq 1-20220412-S2-M03 = 8
The value of $40\div5\text{ of }2\times[18\div6\times(12-9)\text{ of }5-(3-8)]\div25$ is:
--
"Of" pairs: $5\text{ of }2=10$ and $(12-9)\text{ of }5=15$.

Square bracket: $18\div6\times15-(-5)=45+5=50$.

Outside: $40\div10\times50\div25=4\times2=8$.
:::

::: trap
Two questions in your bank have keys that this order does not give. $54\div16\text{ of }3\times[12\div4\text{ of }6\times3\div(11-2)]\div(12\div8\times2)$ (23 Aug 2021, Shift 3) works out to $\frac1{16}$, but the key is $\frac9{16}$. $16\div4\text{ of }4\times[3\div4\text{ of }4\times3\div(3+3)]\div(2\div4\text{ of }8)$ (6 Jun 2019, Shift 2) works out to $\frac32$, but the key is 6. Both keys come only if everything after the first $\div$ in the square bracket is worked out first. If your correct value is not among the options, try that reading.
:::

**Variation: solve for an unknown.** Simplify each side as far as possible, then treat it as a linear equation.

**Variation: symbols interchanged.** If "+ means −" and so on, rewrite the whole line with the real symbols first, then apply VBODMAS to the new line.

::: trap
$2\text{ of }3^2$ is $2\times9$. Powers and roots are evaluated before "of".
:::

### [[simp-percent-of]]

**Method.** Replace the percentage by a fraction when it is a friendly one: $37\frac12\%=\frac38$, $62\frac12\%=\frac58$, $16\frac23\%=\frac16$. Otherwise find 10% and 1% and build up.

::: pyq 1-20250915-S2-M07 = 275
Evaluate: $80\%$ of $350-37\frac12\%$ of $160+11\%$ of $500$
--
$80\%\text{ of }350=280$; $\quad\frac38\times160=60$; $\quad11\%\text{ of }500=55$.

$280-60+55=275$.
:::

::: fast
**Swap rule.** $a\%$ of $b=b\%$ of $a$. So $16\%$ of 25 is $25\%$ of 16, which is 4.
:::

The full table of fraction–percentage pairs is in the Prerequisites chapter.

### [[simp-fraction-word]]

**Method.** Fractions of the **same whole** add directly. When a fraction is taken "of the remainder", multiply.

::: pyq 1-20240926-S1-M05 = 45
A number whose fifth part increased by 5 is equal to its third part decreased by 7. Find half of the number.
--
$\frac x5+5=\frac x3-7$, so $\frac x3-\frac x5=12$, that is $\frac{2x}{15}=12$ and $x=90$. Half of it is 45.
:::

**Variation: two groups.** Assume a total that is the LCM of the denominators.

::: pyq 2-20201115-M85 = 300
In a school, $\frac38$ of the number of students are girls and the rest are boys. One-third of the number of boys are below 10 years and $\frac23$ of the number of girls are also below 10 years. If the number of students of age 10 or more years is 260, then the number of boys in the school is:
--
Let the total be 24 parts. Girls 9, boys 15. Aged 10 or more: boys $\frac23\times15=10$ and girls $\frac13\times9=3$, a total of 13 parts.

$13\text{ parts}=260$, so one part is 20. Boys $=15\times20=300$.
:::

**Variation: three fractions with a condition.** Read the condition into an equation and solve step by step.

::: pyq 2-20190911-M19 = $\frac12$
Let $a$, $b$ and $c$ be the fractions such that $a<b<c$. If $c$ is divided by $a$, the result is $\frac52$, which exceeds $b$ by $\frac74$. If $a+b+c=1\frac{11}{12}$, then $(c-a)$ will be equal to:
--
$b=\frac52-\frac74=\frac34$. So $a+c=\frac{23}{12}-\frac34=\frac{14}{12}=\frac76$.

$c=\frac52a$, so $\frac72a=\frac76$ and $a=\frac13$, $c=\frac56$. $c-a=\frac12$.
:::

### [[simp-continued-fraction]]

**Method.** Start from the **bottom** and work upwards, one layer at a time.

::: pyq 1-20250912-S2-M03 = $\frac{67}{29}$
Evaluate the continued fraction: $x=2+\dfrac1{3+\dfrac1{4+\dfrac12}}$
--
$4+\frac12=\frac92$. Its reciprocal is $\frac29$. $3+\frac29=\frac{29}9$. Its reciprocal is $\frac9{29}$. $2+\frac9{29}=\frac{67}{29}$.
:::

**Variation: find the hidden numbers.** Turn the fraction over and peel off the whole-number part each time.

::: pyq 2-20201116-M41 = 2
If $\dfrac1{x+\dfrac1{y+\dfrac2{z+\frac14}}}=\dfrac{29}{79}$, where $x$, $y$ and $z$ are natural numbers, then the value of $(2x+3y-z)$ is:
--
Turn over: $\frac{79}{29}=2+\frac{21}{29}$, so $x=2$. Turn over: $\frac{29}{21}=1+\frac8{21}$, so $y=1$.

Now $\frac2{z+\frac14}=\frac8{21}$, so $z+\frac14=\frac{21}4=5+\frac14$ and $z=5$.

$2x+3y-z=4+3-5=2$.
:::

**Variation: long sums that collapse (telescoping).** If a denominator is a product of two numbers, split the term into a difference.

::: f
$$\frac1{n(n+k)}=\frac1k\left(\frac1n-\frac1{n+k}\right)$$
:::

For example, $\frac1{2\times3}+\frac1{3\times4}+\cdots+\frac1{9\times10}=\frac12-\frac1{10}=\frac25$, because all the middle terms cancel.

%chk sum(F(1,n*(n+1)) for n in range(2,10)) == F(2,5)

## Common mistakes

- Doing multiplication before a division that stands to its left.
- Treating "of" as an ordinary ×. In $8\div4\text{ of }2$ the answer is 1, not 4.
- Dropping the sign when a negative bracket is opened.
- Adding mixed numbers with mismatched signs: $-3\frac12$ is $-3-\frac12$, not $-3+\frac12$.

## Revision sheet

| Point | Reminder |
|:------|:---------|
| Order | bar, brackets, of, ÷ and × (left to right), + and − (left to right) |
| ÷ fraction | multiply by the reciprocal |
| $a\%$ of $b$ | equals $b\%$ of $a$ |
| Continued fraction | work from the bottom |
| Telescoping | $\frac1{n(n+k)}=\frac1k\left(\frac1n-\frac1{n+k}\right)$ |
| Remainder fractions | "of the remaining" means multiply by what is left |

{{PRIORITY}}

::: recall
**Quick recall**

1. Evaluate $24\div4\text{ of }3$ and $24\div4\times3$.
2. What is 48% of 25 without long multiplication?
3. Where do you start in a continued fraction?

*Answers:* 1. 2 and 18. 2. 25% of 48 = 12. 3. At the lowest denominator.
:::
