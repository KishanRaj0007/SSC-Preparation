# Statistics

{{HEAD}}

## What this chapter does

Statistics describes a set of numbers with a few measures: where the middle is (mean, median, mode) and how spread out the numbers are (range, standard deviation). The computing is light. Marks are lost by not arranging the data, or by using the wrong class in a grouped table. The mean itself is taught in {{REF average}}.

{{CONCEPTS}}

## Foundations

- **Mean:** total ÷ number of values. It uses every value, so one extreme value can pull it.
- **Median:** the middle value after arranging in order. Extreme values do not disturb it.
- **Mode:** the value that occurs most often. There may be more than one.
- **Range:** largest − smallest.
- **Standard deviation (SD):** a typical distance of the values from their mean. **Variance** is its square.

::: f
Median position: for odd $n$, the $\dfrac{n+1}2$th value; for even $n$, the average of the $\dfrac n2$th and the next value.
$$\text{Mode}=3\,\text{Median}-2\,\text{Mean}\quad\text{(empirical, approximate)}$$
:::

**Effect of changing every value.**

| Change to every value | Mean, median, mode | Range, SD | Variance |
|:---|:---|:---|:---|
| add $k$ | increase by $k$ | no change | no change |
| multiply by $k$ | multiply by $k$ | multiply by $\lvert k\rvert$ | multiply by $k^2$ |

Adding a constant slides the whole set. The distances between the values do not change, so the spread does not change.

## Problem patterns

### [[stat-sub-ungrouped]]

::: pyq 2-20230303-M19 = 30
The median of the following data will be ____. 32, 25, 33, 27, 35, 29 and 30
--
In order: 25, 27, 29, **30**, 32, 33, 35. The 4th of 7 is 30.
:::

::: pyq 2-20230306-M16 = 24
For a sample data, mean = 60 and median = 48. For this distribution, the mode is:
--
$3\times48-2\times60=24$.
:::

::: pyq 2-20260119-M27 = Mode = 7, Number of students scoring above average = 4
The marks obtained by 9 students in a test are: 5, 8, 7, 9, 6, 7, 8, 7, 10. Determine: (i) Mode of the marks, (ii) Number of students scoring above average.
--
7 occurs three times. Sum $=67$, average $=7.44$. Above it: 8, 9, 8, 10, so 4 students.
:::

**Variation: only the large values change.**

::: pyq 2-20230307-M05 = remains the same as that of the original set
The median of a set of 11 distinct observations is 73.2. If each of the largest five observations of the set is increased by 3, then the median of the new set:
--
The median is the 6th value. The largest five are the 7th to the 11th, so the 6th value is untouched.
:::

If a question says "using the empirical formula", do not simply pick the most frequent value.

::: pyq 2-20250118-M18 = 25
Using empirical formula, calculate the mode for the following data. 17, 20, 21, 18, 25, 28, 24, 22, 16, 24, 25, 24
--
Sum $=264$, mean 22. In order, the 6th and 7th values are 22 and 24, so the median is 23. Mode $=69-44=25$. (The most frequent value is 24.)
:::

### [[stat-sub-grouped]]

In grouped data we do not know the exact values, so we use the **class mark** (middle of the class) for the mean, and assume an even spread inside the class for the median and mode.

::: f
$$\text{Mean}=\frac{\sum f x}{\sum f}=A+\frac{\sum f d}{\sum f},\quad d=x-A$$
$$\text{Median}=l+\frac{\frac N2-c}{f}\times h,\qquad\text{Mode}=l+\frac{f_1-f_0}{2f_1-f_0-f_2}\times h$$
$l$ lower limit of the class, $h$ class width, $N$ total frequency, $c$ cumulative frequency **before** the median class, $f$ its frequency, $f_1$ highest frequency, $f_0,f_2$ the ones before and after.
:::

::: pyq 2-20260119-M17 = 23.3
The marks scored by the students in a class test out of 50 are given. Find the median of the following data:

| Marks | 0-10 | 10-20 | 20-30 | 30-40 | 40-50 |
|:--|--:|--:|--:|--:|--:|
| Frequency | 5 | 8 | 6 | 6 | 5 |
--
$N=30$, $\frac N2=15$. Cumulative: 5, 13, 19. The median class is 20–30, $c=13$, $f=6$. Median $=20+\frac{15-13}6\times10=23.3$.
:::

::: pyq 2-20230302-M07 = 28.33
Find the mode for the given distribution (rounded off to two decimal places).

| Class interval | 5-10 | 10-15 | 15-20 | 20-25 | 25-30 | 30-35 |
|:--|--:|--:|--:|--:|--:|--:|
| Frequency | 8 | 7 | 6 | 9 | 11 | 10 |
--
Modal class 25–30: $f_1=11,f_0=9,f_2=10$. Mode $=25+\frac{2}{22-19}\times5=28.33$.
:::

**Mean of grouped data: worked example.** Classes 0–10, 10–20, 20–30 with frequencies 2, 5, 3. Class marks are 5, 15, 25. Mean $=\frac{10+75+75}{10}=16$.

::: trap
If classes look like 25–29, 30–34, they have gaps. First close them: 24.5–29.5, 29.5–34.5. The class marks do not change.
:::

### [[stat-sub-dispersion]]

::: f
$$\text{SD}=\sqrt{\frac{\sum(x-\bar x)^2}n}=\sqrt{\frac{\sum x^2}n-\bar x^2}$$
Coefficient of variation $=\dfrac{\text{SD}}{\text{Mean}}\times100\%$. $\quad$ First $n$ natural numbers: variance $=\dfrac{n^2-1}{12}$.
:::

::: pyq 2-20230303-M07 = 1.48
Find the standard deviation of the following data (rounded off to two decimal places). 5, 3, 4, 7
--
Mean $=4.75$. Mean of squares $=\frac{25+9+16+49}4=24.75$. Variance $=24.75-22.5625=2.1875$. SD $=1.48$.
:::

::: pyq 2-20260119-M01 = 5
A set of $n$ values $X_1,X_2,\ldots,X_n$ has a standard deviation of 5. The standard deviation of $n$ values $X_1-7,X_2-7,\ldots,X_n-7$ will be:
--
Subtracting 7 from every value slides the set. The spread stays 5.
:::

### [[stat-sub-histogram]]

A **histogram** shows grouped data with touching bars. The height of a bar is the frequency of its class. Joining the midpoints of the tops gives a **frequency polygon**. It begins and ends on the axis, at the class marks of one empty class on each side.

{{FIG hist_marks30,hist_marks200 "Histograms redrawn from the two questions below"}}

::: pyq 1-20220412-S3-M17 = 37.5%
The following histogram (left) shows the marks scored by 40 students in a test of 30 marks. A student has to score a minimum of 10 marks to pass the test. What is the percentage of students who scored 20 or more marks? (correct to one decimal place)
--
$10+5=15$ students. $\frac{15}{40}=37.5\%$. The pass mark is extra information.
:::

::: pyq 1-20220419-S3-M10 = 43.2%
The given histogram (right) represents the marks of students in Mathematics test of a certain class. The total number of students is 350 and the maximum marks of the test are 200. The total number of students whose marks are less than 100 is what percentage (correct up to one place of decimal) less than the total number of students whose marks are 120 and above?
--
Below 100: $10+18+32+45=105$. 120 and above: $75+55+40+15=185$. $\frac{80}{185}=43.2\%$ less.
:::

**Variation: the mean from a histogram.** Multiply each class mark by its bar height.

::: pyq 1-20220412-S2-M01 = 119.3
The given histogram (right, same data) represents the marks of students in Mathematics test of a certain class. The total number of students is 350 and the maximum marks of the test are 200. What is the class average (correct up to one place of the decimal) of mathematics test?
--
Take $A=130$ and steps of 20: $\sum fd=10(-5)+18(-4)+32(-3)+45(-2)+60(-1)+0+55(1)+40(2)+15(3)=-188$. Mean $=130-\frac{188\times20}{350}=119.3$.
:::

%chk 10*-5+18*-4+32*-3+45*-2+60*-1+55+80+45 == -188
%chk near(130-188*20/350, 119.257, 0.01)

**Variation: ends of the polygon.**

::: pyq 1-20220420-S2-M10 = (117.5,0) and (172.5,0)
The given histogram shows the heights of 232 students of an athletic club and their numbers (classes 120-125, 125-130, …, 165-170). If the histogram is to be presented by a line diagram, what would be the starting point and the end point of the line diagram?
--
The empty classes beside the data are 115–120 and 170–175. Their class marks are 117.5 and 172.5.
:::

## Common mistakes

- Finding the median without arranging the data.
- Using the cumulative frequency **of** the median class instead of the one before it.
- Dividing by $n-1$. SSC uses $n$.
- Thinking SD changes when a constant is added.

## Revision sheet

| Measure | Quick rule |
|:----|:-------|
| Median | arrange, then take the middle |
| Empirical | mode = 3 median − 2 mean |
| Grouped median | $l+\frac{N/2-c}fh$ |
| Grouped mode | $l+\frac{f_1-f_0}{2f_1-f_0-f_2}h$ |
| SD | $\sqrt{\text{mean of squares}-\text{square of mean}}$ |
| Add $k$ | centre moves, spread stays |

{{PRIORITY}}

::: recall
**Quick recall**

1. Median of 4, 9, 1, 7?
2. SD is 3. Every value is multiplied by 4. New SD and variance?
3. Mean 20, mode 14. Median by the empirical formula?
4. Variance of the first 5 natural numbers?

*Answers:* 1. 5.5. 2. 12 and 144. 3. 18. 4. 2.
:::
