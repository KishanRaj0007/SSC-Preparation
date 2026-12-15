# Simple Interest

{{STATS}}

## 1. Core Concepts

- **Simple interest (SI)** is charged on the original principal only, so it grows by the same amount every year: $\text{SI} = \frac{P\,R\,T}{100}$.
- **Amount** $A = P + \text{SI} = P\left(1+\frac{RT}{100}\right)$.
- $R$ is per annum; $T$ is in **years**. Convert months ($\frac{m}{12}$) and days ($\frac{d}{365}$; the day of deposit is not counted, the day of withdrawal is).
- Interest for each year is identical, so "interest for 3 years = ₹x" means ₹$\frac{x}{3}$ per year.

## 2. Formula & Identity Sheet

| Quantity | Formula |
|---|---|
| SI | $\frac{PRT}{100}$ |
| Principal, rate, time | $P=\frac{100\,\text{SI}}{RT}$, $R=\frac{100\,\text{SI}}{PT}$, $T=\frac{100\,\text{SI}}{PR}$ |
| Amount after $T$ years | $P\left(1+\frac{RT}{100}\right)$ |
| Sum becomes $n$ times in $T$ years | $R = \frac{(n-1)\times100}{T}$ |
| Becomes $n_1$ times in $T_1$ years → $n_2$ times in | $T_2 = T_1\cdot\frac{n_2-1}{n_1-1}$ |
| Amount $A_1$ after $T_1$ years, $A_2$ after $T_2$ years | yearly SI $=\frac{A_2-A_1}{T_2-T_1}$, $P = A_1 - T_1\cdot$(yearly SI) |
| Rate changes over time ($R_1$ for $T_1$, $R_2$ for $T_2$, …) | $\text{SI} = \frac{P}{100}(R_1T_1+R_2T_2+\dots)$ |
| Sum split into parts lent at $R_1, R_2$ for total interest $I$ | alligation on rates: mean rate $=\frac{100I}{PT}$ |
| Equal annual instalment $x$ clearing debt $A$ (SI) in $n$ years | $A = nx + \frac{xR}{100}\cdot\frac{n(n-1)}{2}$ |
| Interest for the same time and rate is proportional to principal | $\text{SI}_1 : \text{SI}_2 = P_1 : P_2$ |

## 3. SSC Shortcuts & Fast Methods

::: box
**Percent-per-year view.** At 8% p.a. for 5 years the sum earns 40% of itself: amount $= 1.4P$. "₹x becomes ₹y" → $\frac{y-x}{x}$ is the total % → divide by years to get $R$.
:::

- **$R\times T$ trick:** only the product $RT$ matters. If rate and time are numerically equal, $\text{SI} = \frac{PR^2}{100}$ → $R = \sqrt{\frac{100\,\text{SI}}{P}}$.
- **Doubling/tripling:** doubles in 8 years → $R = 12.5\%$; then it triples (gain of $2P$) in 16 years, becomes 5 times in 32 years.
- **Two amounts:** ₹7000 after 2 years and ₹8000 after 4 years → ₹500 per year → $P = 7000-1000 = 6000$, $R = \frac{500}{6000}\times100 = 8\frac13\%$.
- **Interest between calendar dates:** count days excluding the start date (e.g. 15 Jan → 10 Apr = 16+28+31+10 = 85 days in a non-leap year), divide by 365.
- **Divide a sum so that amounts are equal** (parts lent for different times at the same rate): parts are in ratio $\frac{1}{100+RT_1}:\frac{1}{100+RT_2}$.

::: trap
**When the shortcut fails:** the "$n$ times in $T$ years" rule uses $(n-1)$, not $n$ — doubling means the interest equals $P$, once. For instalments, each instalment earns interest for the years remaining after it is paid, not for the full term.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Simple interest — rate/time/principal | "at x% p.a. simple interest" | $\frac{PRT}{100}$; RT product |
| Doubles / triples | "becomes double in", "thrice itself" | $R = \frac{(n-1)100}{T}$ |
| Two amounts at two times | "amounts to ₹x in 3 years and ₹y in 5 years" | difference ÷ years = yearly SI |
| Changing rates | "first 2 years … next 3 years …" | $\frac{P}{100}\sum R_iT_i$ |
| Parts at different rates | "part at 8%, rest at 10%, total interest" | alligation on rates |
| Instalments | "equal annual instalments" | $A = nx + \frac{xR}{100}\cdot\frac{n(n-1)}{2}$ |
| Days / months | "from 5 March to 29 May" | days ÷ 365; months ÷ 12 |

::: trap
**Common traps:** (1) "Interest of 3 years and 4 months" = $\frac{10}{3}$ years. (2) Some questions mix SI on one sum and CI on another — read each clause. (3) When both principal and rate are unknown, the answer often needs the ratio of interests, not their values.
:::

{{NOTES}}
