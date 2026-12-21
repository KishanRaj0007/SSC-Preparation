# Number System

{{HEAD}}

## What this chapter does

Nearly every number question reduces to one of three ideas: how a number is **built from its digits**, how it is **built from primes**, or what is **left over** after division. Once you see which idea is being tested, the working is short. You need only the four operations to start. Later chapters lean on this one: HCF and LCM use prime factors, and Simplification and Data Interpretation use the divisibility tests to cancel quickly.

{{CONCEPTS}}

## Foundations

### Types of numbers

Each family below contains the one before it.

| Family | What it contains | Watch for |
|:------|:-------------|:-------------|
| Natural numbers | $1, 2, 3, \dots$ | 0 is not included |
| Whole numbers | $0, 1, 2, 3, \dots$ | the only addition is 0 |
| Integers | $\dots,-2,-1,0,1,2,\dots$ | no fractions |
| Rational numbers | any $\frac pq$ with integers $p,q$ and $q\neq0$ | terminating and recurring decimals are rational |
| Irrational numbers | cannot be written as $\frac pq$: $\sqrt2,\ \pi$ | the decimal never ends and never repeats |
| Real numbers | rational and irrational together | everything on the number line |

A **prime** has exactly two factors, 1 and itself. A **composite** number has more than two. The number 1 is neither, and 2 is the only even prime. Two numbers are **co-prime** when their only common factor is 1; they need not be prime themselves (8 and 15 are co-prime).

There are 25 primes below 100:

::: f
2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97
:::

To test whether a number is prime, try only the primes up to its square root. For 97, $\sqrt{97}<10$, so 2, 3, 5 and 7 are enough.

### Why divisibility tests work

Our numbers are sums of powers of ten: $4\,572 = 4(1000)+5(100)+7(10)+2$.

- $1000$ is divisible by 8, so everything beyond the last three digits is already a multiple of 8. Only the **last three digits** matter.
- $10, 100, 1000$ each leave remainder 1 when divided by 9. So the number leaves the same remainder as its **digit sum**.
- Powers of ten leave remainders $1, -1, 1, -1$ when divided by 11. So we take the **alternating sum** of the digits.

| Divisor | Test |
|:--|:----------------|
| 2, 4, 8 | last 1, 2 or 3 digits divisible by 2, 4 or 8 |
| 5, 25, 125 | last 1, 2 or 3 digits divisible by 5, 25 or 125 |
| 3, 9 | digit sum divisible by 3 or 9 |
| 11 | (sum of digits in odd places) − (sum in even places) is 0 or a multiple of 11 |
| 7, 13 | split into groups of three from the right; the alternating sum of the groups is divisible by 7 or 13 (this also tests 11, because $7\times11\times13=1001$) |
| 6, 12, 18, 72, 88, 99 | split into **co-prime** factors: $2\times3$, $3\times4$, $2\times9$, $8\times9$, $8\times11$, $9\times11$ |

::: trap
**Co-prime factors only.** A number divisible by 4 and by 6 need not be divisible by 24; 12 is a counter-example. For 24, use 3 and 8.
:::

### The division rule

Every division question starts from one line:

::: f
$$\text{Dividend}=\text{Divisor}\times\text{Quotient}+\text{Remainder},\qquad 0\le \text{Remainder}<\text{Divisor}$$
:::

Remainders can be added, subtracted and multiplied just like numbers. If $a$ leaves 3 and $b$ leaves 4 on division by 5, then $ab$ leaves the remainder of $12$, which is 2. It is often easier to use a **negative remainder**: 17 divided by 18 leaves 17, which is the same as $-1$.

## Problem patterns

### [[ns-number-sets]]

**Recognise it.** Options are single numbers or statements about "natural", "whole", "integer" or "rational". **Method:** simplify each option first, because $\sqrt9$ is just 3, then place it in the smallest family. A fraction in lowest terms **terminates** only when its denominator has no prime factor except 2 and 5.

::: pyq 1-20250922-S3-M02 = $\frac45$
Which of the following numbers is both a rational number and a terminating decimal?
--
A denominator made only of 2s and 5s gives a terminating decimal. $\frac45=0.8$ stops, and it is a ratio of integers, so it is rational as well. Fractions with 3, 7 or 9 in the denominator recur.
:::

::: trap
Do not judge by appearance. $\sqrt9$ is an integer; $0.\overline3$ is rational; $\frac{22}{7}$ is rational although $\pi$ is not.
:::

### [[ns-divisibility-test]]

**Recognise it.** You are asked which number is divisible, or the least number to add or subtract to make it divisible.

**Method.** Apply the tests above. To *subtract*, take away the remainder. To *add*, add (divisor − remainder).

::: pyq 1-20230717-S1-M04 = 6
Find the smallest number that can be subtracted from 148109326 so that it becomes divisible by 8.
--
Only the last three digits matter for 8. Now $326=8\times40+6$, so the remainder is 6. Subtract 6.
:::

**Variation: numbers built by a rule.** A six-digit number made by repeating three digits, $abcabc$, equals $abc\times1001$, so it is always divisible by 7, 11 and 13.

::: pyq 1-20221213-S2-M21 = 2, 3, 13
A four-digit pin, say *abcd*, of a lock has different non-zero digits. The digits satisfy $b=2a$, $c=2b$, $d=2c$. The pin is divisible by:
--
$b=2a$, $c=4a$, $d=8a$. Since $d$ is a single digit, $a=1$ and the pin is 1248. Factorise: $1248=2^5\times3\times13$. It is divisible by 2, 3 and 13.
:::

### [[ns-div-missing-digit]]

This is the most asked number-system pattern in your bank.

**Recognise it.** A number with letters or stars in place of digits is "divisible by 72", "88", "11" and so on.

**Method.**

1. Split the divisor into co-prime factors ($72=8\times9$, $88=8\times11$).
2. Use the **last-digits** test first. It fixes the final letter.
3. Then use the digit sum (for 9) or the alternating sum (for 11) to find the other letter.

::: pyq 1-20210823-S3-M23 = 28
If the 9-digit number $89x64287y$ is divisible by 72, then what is the value of $(3x+2y)$?
--
$72=8\times9$. For 8, the last three digits $87y$ must be a multiple of 8. Since $872=8\times109$, $y=2$.

For 9, the digit sum is $8+9+x+6+4+2+8+7+2=46+x$. The next multiple of 9 is 54, so $x=8$.

$3x+2y=24+4=28$.
:::

**Variation: 11 with two letters.** The alternating sum gives a relation such as $p-q=3$, not single values. Test the options or use the second condition.

::: pyq 1-20221205-S1-M02 = $p=5$ and $q=2$
Which of the following pairs of non-zero values of $p$ and $q$ make the 6-digit number $674pq0$ divisible by both 3 and 11?
--
Alternating sum from the right: $0-q+p-4+7-6=p-q-3$. This must be 0 or a multiple of 11, so $p-q=3$ (or $-8$).

Digit sum: $17+p+q$ must be a multiple of 3. With $p=5,\ q=2$ the sum is 24, and $p-q=3$. Both conditions hold.
:::

**Variation: maximum or minimum.** Several values may satisfy the test, and the question then asks for the greatest or least.

::: pyq 1-20240926-S2-M04 = 16
The five-digit number $45yz0$ is divisible by 40. What is the maximum possible value of $(y+z)$?
--
The final 0 takes care of the factor 10, so $45yz$ must be divisible by 4, which means the two-digit number $yz$ is a multiple of 4. The candidates with large digit sums are 88 (sum 16) and 96 (sum 15). The maximum is 16.
:::

::: trap
After finding a letter, check that you have not missed a second value. $46+x$ can be 54 only, but a digit sum of $36+x$ allows both $x=0$ and $x=9$.
:::

### [[ns-largest-smallest-n-digit]]

**Method.** Find the LCM $L$ of the divisors. For the **largest** $n$-digit number, divide $99\dots9$ by $L$ and subtract the remainder. For the **smallest**, divide $10\dots0$ by $L$ and add ($L$ − remainder). If each division must leave remainder $r$, add $r$ at the end.

::: pyq 1-20220419-S3-M03 = 962
Find the greatest 3-digit number which, when divided by 3, 4, 5 and 8, leaves remainder 2 in each case.
--
$\text{LCM}(3,4,5,8)=120$. The largest multiple of 120 below 1000 is $120\times8=960$. Add the common remainder: $960+2=962$, which still has three digits.
:::

### [[ns-count-multiples]]

**Idea.** The multiples of $k$ up to $n$ number $\left\lfloor\frac nk\right\rfloor$ (the whole-number part). For a range, subtract the count below it. For "neither $a$ nor $b$", first find how many are divisible by at least one:

::: f
$$n(a\text{ or }b)=n(a)+n(b)-n(\text{LCM of }a,b)$$
The numbers from $p$ to $q$, both included, are $q-p+1$ in number.
:::

::: pyq 1-20200304-S3-M07 = 411
How many numbers are there from 200 to 800 which are neither divisible by 5 nor by 7?
--
Total numbers: $800-200+1=601$.

Divisible by 5: $160-39=121$. Divisible by 7: $114-28=86$. Divisible by 35: $22-5=17$.

Divisible by 5 or 7: $121+86-17=190$. Neither: $601-190=411$.
:::

**Variation: sum or average.** Multiples of a number are equally spaced, so their average is $\frac{\text{first}+\text{last}}2$ and their sum is average × count. For multiples of 11 between 100 and 250, the first is 110 and the last 242, so the average is 176.

%chk (110+242)/2 == 176

### [[ns-count-digits]]

**Method.** Fill the places one at a time and multiply the choices. For typewriter questions, count numbers of each length separately.

::: pyq 2-20220808-M74 = 20
How many numbers are there from 400 to 700 in which the digit 6 occurs exactly twice?
--
In the 400s only 466 works, and in the 500s only 566. In the 600s the first digit is already a 6, so exactly one of the other two places is 6. That place can be chosen in 2 ways and the remaining place filled in 9 ways: $2\times9=18$. The number 700 does not qualify. Total $1+1+18=20$.
:::

**Two more forms seen in your bank.** Three-digit numbers with all digits odd: $5\times5\times5=125$. Key presses needed to type 121 to 1346: $879$ numbers of 3 digits and $347$ numbers of 4 digits give $879\times3+347\times4=4025$.

%chk 879*3+347*4 == 4025 and 999-121+1 == 879 and 1346-1000+1 == 347

### [[ns-remainder-chain]]

**Recognise it.** The question gives relations between divisor, quotient and remainder, or gives the remainder for one divisor and asks for another.

**Method.** Write dividend = divisor × quotient + remainder and substitute. If the **new divisor is a factor of the old one**, just divide the old remainder by the new divisor.

::: pyq 1-20240911-S1-M15 = 1056
In a division problem, the divisor is 4 times the quotient and 2 times the remainder. If the remainder is 32, then find the dividend.
--
Divisor $=2\times32=64$. Quotient $=64\div4=16$. Dividend $=64\times16+32=1056$.
:::

::: pyq 1-20230726-S3-M07 = 6
When a number is divided by 45, the remainder is 21. What will be the remainder when the number is divided by 15?
--
The number is $45q+21$. Since 45 is a multiple of 15, the first part leaves nothing. $21\div15$ leaves 6.
:::

**Variation: a mistake in the division.** Quotient changes in the ratio (dividend factor) ÷ (divisor factor).

::: pyq 1-20230719-S1-M09 = 27
Suhas mistakenly took as dividend a number which was 10% less than the original dividend. He also mistakenly took as divisor a number which was 20% less than the original divisor. If the correct quotient of the original question of division was 24 and the remainder was 0, then what quotient did Suhas obtain, assuming there was no error in his calculations?
--
New quotient $=24\times\frac{0.9}{0.8}=24\times\frac98=27$.
:::

::: trap
If the new divisor is **not** a factor of the old one, the remainder cannot be found from the first remainder alone.
:::

### [[ns-remainder-power]]

**Idea.** Replace the base by its remainder, choosing $+1$ or $-1$ whenever possible, because powers of 1 and $-1$ are trivial.

::: f
$(-1)^{\text{even}}=1$ and $(-1)^{\text{odd}}=-1$. A final negative remainder is corrected by adding the divisor.

$a^n+b^n$ is divisible by $a+b$ when $n$ is **odd**. $a^n-b^n$ is always divisible by $a-b$, and by $a+b$ when $n$ is **even**.
:::

::: pyq 1-20240910-S2-M21 = 76
If $(77^{77}+77)$ is divided by 78, then the remainder will be:
--
77 leaves $-1$ on division by 78. So $77^{77}+77$ leaves $(-1)^{77}+(-1)=-2$. Add 78: the remainder is 76.
:::

**Variation: sum of two powers.** Rewrite so that both have the same odd index.

::: pyq 1-20200307-S3-M02 = 0
What is the remainder when we divide $5^{70}+7^{70}$ by 74?
--
$5^{70}+7^{70}=(5^2)^{35}+(7^2)^{35}=25^{35}+49^{35}$. The index 35 is odd, so this is divisible by $25+49=74$. The remainder is 0.
:::

### [[ns-div-common-power]]

**Method.** Take out the smallest power. What is left in the bracket is a small number you can factorise.

::: pyq 1-20230714-S1-M06 = 259
$6^{25}+6^{26}+6^{27}+6^{28}$ is divisible by:
--
$6^{25}(1+6+36+216)=6^{25}\times259$. So the sum is divisible by 259.
:::

**Variation: different bases of the same family.** Convert all to one base. $3^{50}+9^{26}+27^{18}$ becomes $3^{50}+3^{52}+3^{54}=3^{50}(1+9+81)=3^{50}\times91$, which is divisible by 7 and 13.

%chk 1+9+81 == 7*13

### [[ns-unit-digit]]

**Idea.** The unit digit of a product depends only on the unit digits, and unit digits of powers repeat in short cycles.

| Unit digit of base | Cycle of unit digits | Length |
|:--|:--|--:|
| 0, 1, 5, 6 | always the same | 1 |
| 4 | 4, 6 | 2 |
| 9 | 9, 1 | 2 |
| 2 | 2, 4, 8, 6 | 4 |
| 3 | 3, 9, 7, 1 | 4 |
| 7 | 7, 9, 3, 1 | 4 |
| 8 | 8, 4, 2, 6 | 4 |

**Method.** Divide the index by 4. Use the remainder as the new index. If the remainder is 0, use index 4.

::: pyq 2-20190912-M66 = 8
If $x=(164)^{169}+(333)^{337}-(727)^{726}$, then what is the units digit of $x$?
--
$4^{169}$: odd index gives 4. $3^{337}$: $337=4\times84+1$ gives 3. $7^{726}$: $726=4\times181+2$ gives 9.

$4+3-9=-2$, and $10-2=8$. The units digit is 8.
:::

::: trap
A negative result such as $-2$ means you must borrow 10. The digit is 8, not 2.
:::

### [[ns-factors]]

::: f
If $N=p^a\times q^b\times r^c$ with $p,q,r$ prime:

- Number of factors $=(a+1)(b+1)(c+1)$
- Sum of factors $=\dfrac{p^{a+1}-1}{p-1}\times\dfrac{q^{b+1}-1}{q-1}\times\dfrac{r^{c+1}-1}{r-1}$
- Total number of prime factors, counted with repetition $=a+b+c$
:::

**Why.** Each factor uses 0 to $a$ copies of $p$, which is $(a+1)$ choices, and so on for the other primes.

::: pyq 2-20190912-M26 = 45
The number of factors of 3600 is:
--
$3600=60^2=2^4\times3^2\times5^2$. Number of factors $=5\times3\times3=45$.
:::

**Variation: "exactly 3 divisors".** Only squares of primes have exactly three factors.

::: pyq 2-20260119-M23 = 4
How many integers in the set $\{1, 2, 3, \dots, 100\}$ have exactly 3 divisors?
--
We need $p^2\le100$ with $p$ prime: $4, 9, 25, 49$. There are 4.
:::

**Variation: factors that are perfect squares.** Use only even powers.

::: pyq 1-20230720-S1-M10 = 610
What is the sum of the divisors of 484 that are perfect squares?
--
$484=2^2\times11^2$. Square divisors: $1,\ 4,\ 121,\ 484$. Their sum is 610.
:::

**Variation: primes with a given sum.** If three distinct primes add to an even number, one of them must be 2, because three odd numbers have an odd sum.

::: pyq 2-20220808-M72 = 37
$x$, $y$ and $z$ are distinct prime numbers where $x<y<z$. If $x+y+z=70$, then what is the value of $z$?
--
The sum is even, so $x=2$ and $y+z=68$. The prime pairs are $7+61$ and $31+37$. Among the options 29, 43, 31 and 37, only $z=37$ fits.
:::

::: trap
"Number of prime factors" of $2^{15}\times3^{10}$ counts repetitions (25). "Number of **distinct** prime factors" is 2. "Number of factors" is $16\times11=176$. Read the wording.
:::

**Trailing zeros.** Zeros at the end of $n!$ come from pairs of 2 and 5, and 5s are scarcer, so count the 5s: $\left\lfloor\frac n5\right\rfloor+\left\lfloor\frac n{25}\right\rfloor+\cdots$. For $100!$ that is $20+4=24$. This is a useful extension; it is not a regular question in your bank.

### [[ns-consecutive-sums]]

An **arithmetic progression** (AP) is a list with a fixed step $d$. Consecutive integers, even numbers and multiples are all APs.

::: f
For an AP with first term $a$, common difference $d$ and $n$ terms:
$$T_n=a+(n-1)d,\qquad S_n=\frac n2(\text{first}+\text{last})=\frac n2\{2a+(n-1)d\}$$
$$1+2+\cdots+n=\frac{n(n+1)}2,\quad 1^2+\cdots+n^2=\frac{n(n+1)(2n+1)}6,\quad 1^3+\cdots+n^3=\left(\frac{n(n+1)}2\right)^2$$
Sum of first $n$ odd numbers $=n^2$. Sum of first $n$ even numbers $=n(n+1)$.
:::

**Why the sum formula works.** Pair the first with the last, the second with the second last. Every pair has the same total, so the average term is $\frac{\text{first}+\text{last}}2$.

::: pyq 2-20201118-M26 = 414
Find the sum of $6+8+10+12+14+\cdots+40$.
--
Number of terms $=\frac{40-6}2+1=18$. Sum $=\frac{18}2(6+40)=414$.
:::

**Two terms given.** The difference of the terms divided by the difference of their positions gives $d$.

::: pyq 1-20170817-S1-M14 = 31
The $3^{\text{rd}}$ and $9^{\text{th}}$ term of an arithmetic progression are $-8$ and $10$ respectively. What is the $16^{\text{th}}$ term?
--
$d=\frac{10-(-8)}{9-3}=3$. From the 9th to the 16th term is 7 steps: $10+7\times3=31$.
:::

**Common terms of two series.** They form a new AP whose step is the LCM of the two steps.

::: pyq 2-20220808-M50 = 6974
What is the sum of all the common terms between the given series S1 and S2?
S1 = 2, 9, 16, ……, 632 and S2 = 7, 11, 15, ……, 743
--
S1 rises by 7 and S2 by 4, so common terms rise by 28. The first common term is 23 (both lists contain it). The last must not exceed 632: $23+28k\le632$ gives $k=21$, so the last is 611 and there are 22 terms.

Sum $=\frac{22}2(23+611)=6974$.
:::

::: fast
For **consecutive numbers**, name the middle one $x$. Three consecutive numbers then add to $3x$, five add to $5x$. The sum of two consecutive even numbers being 174 puts the middle at 87, so the numbers are 86 and 88.
:::

### [[ns-digits]]

**Method.** A two-digit number with tens digit $a$ and units digit $b$ is $10a+b$. Reversed, it is $10b+a$.

::: f
Number − reversed number $=9(a-b)$. Number + reversed number $=11(a+b)$.
:::

::: pyq 2-20190912-M16 = 8
When a two-digit number is multiplied by the sum of its digits, the product is 424. When the number obtained by interchanging its digits is multiplied by the sum of the digits, the result is 280. The sum of the digits of the given number is:
--
Let the digit sum be $s$. Then $s$ divides both 424 and 280. Their HCF is 8. With $s=8$ the numbers are 53 and 35, which are reverses of each other with digit sum 8.
:::

### [[ns-sum-diff]]

**Method.** Two facts about two numbers are enough. Connect them with identities instead of solving a quadratic.

::: f
$$(x+y)^2=(x-y)^2+4xy,\qquad x^2-y^2=(x+y)(x-y)$$
Larger number $=\dfrac{\text{sum}+\text{difference}}2$, smaller $=\dfrac{\text{sum}-\text{difference}}2$.
:::

::: pyq 1-20230718-S3-M06 = 540
The square of the difference between two given natural numbers is 324, while the product of these two given numbers is 144. Find the positive difference between the squares of these two given numbers.
--
Difference $=\sqrt{324}=18$. Sum $=\sqrt{324+4\times144}=\sqrt{900}=30$. Difference of squares $=30\times18=540$.
:::

### [[ns-squares-roots]]

**Facts to know.** Squares to 30, cubes to 15, and these limits: a perfect square never ends in 2, 3, 7, 8 or in an odd number of zeros. In prime form, a perfect square has all **even** powers and a perfect cube has all powers divisible by 3.

- To **subtract** the least number and reach a square, go down to the nearest square below.
- To **add**, go up to the nearest square above.
- To **multiply or divide**, factorise and look at the unpaired primes.

::: pyq 1-20250921-S1-M01 = 23
What is the smallest number that must be added to 2378 to make it a perfect square?
--
$48^2=2304$ and $49^2=2401$. So add $2401-2378=23$.
:::

::: pyq 2-20201116-M24 = 5
Let $x$ be the least number which when subtracted from 10424 gives a perfect square number. What is the least number by which $x$ should be multiplied to get a perfect square?
--
$102^2=10404$, so $x=20$. Now $20=2^2\times5$ has an unpaired 5. Multiply by 5 to get $100=10^2$.
:::

**Counting between roots.** If $\sqrt[3]N$ lies between 6 and 7, then $216<N<343$, so $N$ can take $343-216-1=126$ values.

%chk 343-216-1 == 126

### [[ns-recurring]]

**Idea.** If $x=0.\overline{12}$, then $100x=12.\overline{12}$. Subtracting removes the endless part: $99x=12$.

::: f
Pure recurring: put the repeating block over as many 9s as it has digits. $0.\overline{ab}=\dfrac{ab}{99}$

Mixed recurring: (all digits − non-repeating digits) over 9s for repeating digits, then 0s for non-repeating ones. $0.a\overline{bc}=\dfrac{abc-a}{990}$
:::

::: pyq 1-20250915-S2-M25 = $\frac4{33}$
Express $0.121212\ldots$ as a fraction.
--
$0.\overline{12}=\frac{12}{99}=\frac4{33}$.
:::

::: pyq 2-20220129-M06 = $0.\overline{87}$
The value of $0.4\overline6+0.7\overline{23}-0.3\overline9\times0.\overline7$ is:
--
$0.4\overline6=\frac{46-4}{90}=\frac7{15}$, $\quad0.7\overline{23}=\frac{723-7}{990}=\frac{358}{495}$, $\quad0.3\overline9=\frac{39-3}{90}=\frac25$, $\quad0.\overline7=\frac79$.

Product: $\frac25\times\frac79=\frac{14}{45}$. With denominator 495: $\frac{231+358-154}{495}=\frac{435}{495}=\frac{29}{33}=\frac{87}{99}=0.\overline{87}$.
:::

%chk F(231+358-154,495) == F(87,99)

::: fast
$0.3\overline9$ is exactly $0.4$, and $0.5\overline9$ is exactly $0.6$. Replace a recurring 9 at once.
:::

### [[ns-binary]]

Binary uses powers of 2 in place of powers of 10. **To decimal:** add the powers of 2 where there is a 1. **To binary:** divide by 2 repeatedly and read the remainders from last to first.

::: pyq 1-20170817-S1-M01 = 111
Convert binary 1101111 to decimal.
--
$64+32+0+8+4+2+1=111$.
:::

The reverse, 101 in binary: $101=64+32+4+1$, which is $1100101$. All four such questions in your bank come from August 2017.

## Common mistakes

- Taking 1 as a prime number, or forgetting that 2 is prime.
- Using non-co-prime factors for a divisibility test (4 and 6 for 24).
- Forgetting the "+1" when counting numbers from $p$ to $q$ inclusive.
- Leaving a remainder negative, or larger than the divisor.
- For unit digits, using index 0 when the index is a multiple of 4. Use the last digit of the cycle.
- Treating $0.\overline{36}$ as $\frac{36}{100}$. It is $\frac{36}{99}$.

## Revision sheet

| Need | Use |
|:-------|:------------------|
| 72, 88, 99 | $8\times9$, $8\times11$, $9\times11$; last-digits test first |
| Repeated block $abcabc$ | divisible by $1001=7\times11\times13$ |
| Largest $n$-digit multiple | $99\dots9$ − remainder |
| Neither $a$ nor $b$ | total − $n(a)$ − $n(b)$ + $n(\text{LCM})$ |
| Large power remainder | make the base $\pm1$ |
| $a^n+b^n$ | divisible by $a+b$ for odd $n$ |
| Unit digit | index mod 4, with 0 read as 4 |
| Number of factors | $(a+1)(b+1)(c+1)$ |
| AP | $T_n=a+(n-1)d$, $\ S_n=\frac n2(\text{first}+\text{last})$ |
| Two-digit reverse | difference $9(a-b)$, sum $11(a+b)$ |
| Recurring decimal | 9s for repeating digits, 0s for the rest |

{{PRIORITY}}

::: recall
**Quick recall**

1. Which two tests decide divisibility by 88, and which comes first?
2. A number leaves 21 on division by 45. What does it leave on division by 9?
3. When is $a^n+b^n$ divisible by $a+b$?
4. How many factors does $2^3\times5^2$ have?
5. Write $0.1\overline6$ as a fraction.

*Answers:* 1. 8 (last three digits) first, then 11. 2. 3. 3. When $n$ is odd. 4. 12. 5. $\frac{16-1}{90}=\frac16$.
:::
