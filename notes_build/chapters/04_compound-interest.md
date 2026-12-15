# Compound Interest

{{STATS}}

## 1. Core Concepts

- **Compound interest (CI):** interest is added to the principal at the end of each conversion period, so each period earns on a larger base: $A = P\left(1+\frac{R}{100}\right)^n$, $\text{CI} = A - P$.
- **Compounding more often** (half-yearly, quarterly): divide the rate, multiply the periods.
- The first-year CI equals the first-year SI. The gap starts in year 2 (interest on interest).
- Growth problems (population, bacteria, value of a machine) use the same formula; depreciation uses $(1-\frac{R}{100})^n$.

## 2. Formula & Identity Sheet

| Quantity | Formula |
|---|---|
| Amount, yearly | $P\left(1+\frac{R}{100}\right)^n$ |
| Half-yearly | $P\left(1+\frac{R}{200}\right)^{2n}$ |
| Quarterly | $P\left(1+\frac{R}{400}\right)^{4n}$ |
| Fractional time $n+\frac{a}{b}$ years (yearly compounding) | $P\left(1+\frac{R}{100}\right)^n\left(1+\frac{aR/b}{100}\right)$ |
| Different rates each year | $P\left(1+\frac{R_1}{100}\right)\left(1+\frac{R_2}{100}\right)\cdots$ |
| CI − SI for 2 years | $P\left(\frac{R}{100}\right)^2$ |
| CI − SI for 3 years | $P\left(\frac{R}{100}\right)^2\left(3+\frac{R}{100}\right)$ |
| CI for 2 years as % of $P$ | $2R + \frac{R^2}{100}$ |
| Effective annual rate, half-yearly at $R$ | $R + \frac{R^2}{400}$ |
| Becomes $x$ times in $n$ years → $x^k$ times in | $kn$ years |
| Amounts $A_1$ (year $n$) and $A_2$ (year $n+1$) | $R = \frac{A_2-A_1}{A_1}\times100$ |
| Equal annual instalment $x$ for loan $P$, 2 years | $P = \frac{x}{1+r} + \frac{x}{(1+r)^2}$, $r=\frac{R}{100}$ |
| Equal instalment, 3 years | $P = \frac{x}{1+r}+\frac{x}{(1+r)^2}+\frac{x}{(1+r)^3}$ |

## 3. SSC Shortcuts & Fast Methods

::: box
**Fraction rate method.** 10% = $\frac{1}{10}$ → amount : principal per year $= 11:10$. For 3 years: $P:A = 10^3:11^3 = 1000:1331$. Then any one value (₹331 CI) gives everything: $P = 1000$ units.
:::

- **Rate table to memorise:** 5% ($\frac{1}{20}$), $6\frac14\%$ ($\frac{1}{16}$), 8% ($\frac{2}{25}$), 10% ($\frac{1}{10}$), $12\frac12\%$ ($\frac18$), 15% ($\frac{3}{20}$), 20% ($\frac15$), 25% ($\frac14$).
- **Successive % view:** CI for 2 years at 10% = $10+10+\frac{100}{100} = 21\%$; 3 years $= 33.1\%$.
- **Powers trick:** sum doubles in 4 years → 4 times in 8, 8 times in 12; "5 times in 10 years → 25 times in 20 years".
- **Half-yearly at 10% for 1 year** = yearly at 5% for 2 periods → 10.25%.
- **CI − SI given:** for 2 years $P = \text{diff}\times\left(\frac{100}{R}\right)^2$; at 5% the factor is 400, at 10% it is 100.
- **Instalments with fraction rate:** at 10% for 2 years, principal parts are $\frac{10}{11}x$ and $\frac{100}{121}x$; make denominators equal (121): parts $110:100$ → $P = \frac{210}{121}x$.

::: trap
**When the shortcut fails:** the fractional-time formula uses simple interest for the fraction of the year — only when compounding is **yearly**. With half-yearly compounding, convert the whole time into half-years. "$x$ times in $n$ years → $x^k$ in $kn$" works only for compound growth, never for SI.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Compound interest / amount | "compounded annually", "amount after 3 years" | $(1+r)^n$ with fraction rate |
| CI − SI difference | "difference between CI and SI is ₹x" | $P r^2$ (2 years), $P r^2(3+r)$ (3 years) |
| Half-yearly / quarterly | "compounded half-yearly / every 6 months" | $R/2$ and $2n$ periods |
| Fractional years | "2 years 4 months", "$2\frac58$ years" | whole years compound × fraction at SI |
| Growth multiple | "becomes 5 times in 10 years" | exponents: $x^k$ in $kn$ |
| Amounts in consecutive years | "₹x after 2 years, ₹y after 3 years" | $R=\frac{y-x}{x}$ |
| Instalments | "equal annual instalments" | present value of each instalment |
| Population / depreciation | "increases by 10% every year", "machine depreciates" | $P(1\pm r)^n$; reverse with division |

::: trap
**Common traps:** (1) "Compounded annually at 10% for 1.5 years" ≠ half-yearly. (2) Rate change mid-term → multiply year by year. (3) A question that gives CI for year 2 and year 3 separately: their ratio gives $1+r$ directly. (4) Rounding: keep $(1.1)^3 = 1.331$, $(1.05)^2 = 1.1025$, $(1.2)^3 = 1.728$ exact.
:::

{{NOTES}}
