# Statistics

{{STATS}}

## 1. Core Concepts

- **Measures of central tendency:** mean (arithmetic average), median (middle value of ordered data), mode (most frequent value).
- **Measures of dispersion:** range, mean deviation, variance, standard deviation (SD), coefficient of variation.
- **Grouped data** uses class intervals with frequencies; formulas use the class boundary $L$, width $h$, frequency $f$ and cumulative frequency $cf$.
- Half of these questions are Tier-II (19 of 38 in your bank) — expect grouped median/mode and SD.

## 2. Formula & Identity Sheet

| Measure | Formula |
|---|---|
| Mean (raw / frequency) | $\bar x=\frac{\sum x}{n}$ / $\frac{\sum fx}{\sum f}$ |
| Assumed-mean method | $\bar x = A+\frac{\sum fd}{\sum f}$, $d=x-A$ |
| Step-deviation | $\bar x = A+\frac{\sum fu}{\sum f}\cdot h$, $u=\frac{x-A}{h}$ |
| Combined mean | $\frac{n_1\bar x_1+n_2\bar x_2}{n_1+n_2}$ |
| Median (ungrouped, $n$ odd / even) | $\left(\frac{n+1}2\right)$th value / mean of $\frac n2$th and $\left(\frac n2+1\right)$th |
| Median (grouped) | $L+\frac{\frac N2-cf}{f}\cdot h$ ($cf$ = cumulative frequency before the median class) |
| Mode (grouped) | $L+\frac{f_1-f_0}{2f_1-f_0-f_2}\cdot h$ |
| Empirical relation | Mode $=3\,$Median $-\,2\,$Mean |
| Range; coefficient of range | max − min; $\frac{\max-\min}{\max+\min}$ |
| Variance | $\sigma^2=\frac{\sum(x-\bar x)^2}{n}=\frac{\sum x^2}{n}-\bar x^2$ |
| Standard deviation | $\sigma=\sqrt{\text{variance}}$ |
| Coefficient of variation | $\frac{\sigma}{\bar x}\times100$ |
| SD of first $n$ natural numbers | $\sqrt{\frac{n^2-1}{12}}$ |
| Adding $k$ to every value | mean $+k$; median, mode $+k$; SD and variance unchanged |
| Multiplying every value by $k>0$ | mean, median, SD × $k$; variance × $k^2$ |
| Mean deviation about mean | $\frac{\sum f\,(\text{distance of } x \text{ from } \bar x)}{\sum f}$ |

## 3. SSC Shortcuts & Fast Methods

::: box
**Median class first.** Compute $\frac N2$, scan the cumulative-frequency column to the first class whose $cf\ge\frac N2$ — that is the median class; only then plug into the formula.
:::

- **Two-value SD:** for values $a$ and $b$, $\sigma=\frac{b-a}{2}$ (difference ÷ 2).
- **Missing frequency:** use the given mean or median to form one equation in the unknown.
- **Ogives:** the less-than and more-than ogives intersect at the median.
- **Histogram with unequal widths:** heights must be frequency densities ($\frac{f}{h}$), not raw frequencies.
- **Mean of an AP-like data set** = middle term; SD of $1,2,\dots,n$ from the formula above.

::: trap
**When the shortcut fails:** the empirical relation (Mode = 3 Median − 2 Mean) is approximate — use it only when the question says so or asks for "empirical". Grouped formulas need **continuous** classes: convert 10–19, 20–29 to 9.5–19.5, 19.5–29.5 first.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Mean, median, mode | "find the median of the following distribution" | grouped formulas |
| Missing frequency | "if the mean is 50, find p" | equation from $\sum fx$ |
| Empirical relation | "mean 26, median 27, find the mode" | $3(27)-2(26)=29$ |
| SD / variance | "standard deviation of 3, 5, 7, 9", "variance" | $\frac{\sum x^2}{n}-\bar x^2$ |
| Effect of shifting / scaling | "each value increased by 5", "multiplied by 3" | shift: SD same; scale: SD × k |
| Histograms / graphs with statistics | bar or frequency charts in the question | read frequencies, then formula |

::: trap
**Common traps:** (1) Median of even-count data is the mean of the two middle values after **sorting**. (2) Multimodal data: report every mode or "no unique mode". (3) Population vs sample SD (dividing by $n-1$) — SSC uses $n$ unless stated.
:::

{{NOTES}}
