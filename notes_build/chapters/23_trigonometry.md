# Trigonometry

{{STATS}}

## 1. Core Concepts

- In a right triangle with angle $\theta$: $\sin\theta=\frac PH$, $\cos\theta=\frac BH$, $\tan\theta=\frac PB$ (P = perpendicular, B = base, H = hypotenuse). $\text{cosec}$, $\sec$, $\cot$ are the reciprocals.
- **Complementary angles:** $\sin(90^\circ-\theta)=\cos\theta$, $\tan(90^\circ-\theta)=\cot\theta$, $\sec(90^\circ-\theta)=\text{cosec}\,\theta$.
- **Ranges:** $-1\le\sin\theta,\cos\theta\le1$; $\sec\theta,\text{cosec}\,\theta$ are $\ge1$ or $\le-1$; $\tan$ and $\cot$ take all real values.
- **Radian measure:** $\pi$ rad $=180^\circ$, so $1^\circ = \frac{\pi}{180}$ rad; arc length $= r\theta$ ($\theta$ in radians).

{{FIG right_triangle "Sides used to define the ratios"}}

## 2. Formula & Identity Sheet

| Identity | Formula |
|---|---|
| Pythagorean | $\sin^2\theta+\cos^2\theta=1$; $1+\tan^2\theta=\sec^2\theta$; $1+\cot^2\theta=\text{cosec}^2\theta$ |
| Factor forms | $(\sec\theta-\tan\theta)(\sec\theta+\tan\theta)=1$; $(\text{cosec}\,\theta-\cot\theta)(\text{cosec}\,\theta+\cot\theta)=1$ |
| If $\sec\theta+\tan\theta=k$ | $\sec\theta-\tan\theta=\frac1k$ → $\sec\theta=\frac{k^2+1}{2k}$, $\tan\theta=\frac{k^2-1}{2k}$ |
| $\sin^4\theta+\cos^4\theta$ | $1-2\sin^2\theta\cos^2\theta$ |
| $\sin^6\theta+\cos^6\theta$ | $1-3\sin^2\theta\cos^2\theta$ |
| $\tan\theta+\cot\theta$ | $\sec\theta\,\text{cosec}\,\theta = \frac{1}{\sin\theta\cos\theta}$ |
| $\tan^2\theta-\sin^2\theta$ | $\tan^2\theta\sin^2\theta$ |
| Compound angle | $\sin(A\pm B)=\sin A\cos B\pm\cos A\sin B$; $\cos(A\pm B)=\cos A\cos B\mp\sin A\sin B$ |
| | $\tan(A\pm B)=\frac{\tan A\pm\tan B}{1\mp\tan A\tan B}$ |
| Double angle | $\sin2A=2\sin A\cos A$; $\cos2A=\cos^2A-\sin^2A=1-2\sin^2A=2\cos^2A-1$ |
| | $\tan2A=\frac{2\tan A}{1-\tan^2A}$ |
| Triple angle | $\sin3A=3\sin A-4\sin^3A$; $\cos3A=4\cos^3A-3\cos A$ |
| Max/min of $a\sin\theta+b\cos\theta$ | $\pm\sqrt{a^2+b^2}$ |
| Min of $a^2\tan^2\theta+b^2\cot^2\theta$ | $2ab$ (AM–GM) |
| Min of $\sin^2\theta+\text{cosec}^2\theta$ | 2 |
| If $A+B=45^\circ$ | $(1+\tan A)(1+\tan B)=2$ |
| If $A+B=90^\circ$ | $\tan A\tan B=1$, $\sin^2A+\sin^2B=1$ |

Standard values ($0^\circ$–$90^\circ$, $15^\circ$, $18^\circ$, $22.5^\circ$) are in the Master Quick-Revision Sheet.

## 3. SSC Shortcuts & Fast Methods

::: box
**Put a convenient angle.** If an identity-type question has one answer for every $\theta$, put $\theta=45^\circ$ (or $30^\circ$/$60^\circ$ when $45^\circ$ makes a denominator zero) and evaluate the options. Check a second angle if two options tie.
:::

- **Triangle from a ratio:** $\tan\theta=\frac{5}{12}$ → sides 5, 12, 13 → read every other ratio directly ($\sin\theta=\frac5{13}$, $\cos\theta=\frac{12}{13}$).
- **Complementary pairs in long products:** $\tan1^\circ\tan2^\circ\cdots\tan89^\circ = 1$; $\cos1^\circ\cos2^\circ\cdots\cos90^\circ = 0$ (contains $\cos90^\circ$).
- **Sum of squares across complements:** $\sin^25^\circ+\sin^210^\circ+\dots+\sin^285^\circ$: pair $\theta$ with $90^\circ-\theta$ → 8 pairs of 1 plus $\sin^245^\circ=\frac12$ → $8.5$.
- **Equations like $\sin\theta+\cos\theta=\sqrt2$** → square: $1+2\sin\theta\cos\theta = 2$ → $\theta = 45^\circ$.
- **Degree ↔ radian:** $\frac{\pi}{180}$; $1$ rad $\approx57.3^\circ$; clock hands sweep $30^\circ$ per hour mark.

::: trap
**When the shortcut fails:** value putting fails when the expression is undefined at your chosen angle ($\tan90^\circ$, $\text{cosec}\,0^\circ$) or when the condition fixes $\theta$ to a specific value. Signs: in Tier-II "$0<\theta<90^\circ$" is usually stated — outside the first quadrant some ratios are negative.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Trigonometric identities & values | "simplify", "the value of", squares of sec/tan/cosec/cot | Pythagorean identities; value putting |
| $\sec\theta\pm\tan\theta$, $\text{cosec}\,\theta\pm\cot\theta$ | "if $\sec\theta+\tan\theta = 3$" | factor form, reciprocal |
| Complementary angles | "$\frac{\sin 37^\circ}{\cos 53^\circ}$", "tan 1° tan 2° … tan 89°" | $90^\circ-\theta$ pairs |
| Standard-angle evaluation | "value of $\sin^260^\circ+\cos^230^\circ$" | table |
| Find θ | "if $2\sin\theta = \sqrt3$, $0<\theta<90^\circ$" | invert the standard value |
| Max/min | "maximum value of $5\sin\theta+12\cos\theta$" | $\sqrt{a^2+b^2}$; AM–GM |
| Ratio → other ratios | "if $\cot\theta = \frac{7}{24}$" | Pythagorean triplet |
| Radian/degree and triangle angles | "angles of a triangle in ratio", "in radians" | sum $=\pi$ |

::: trap
**Common traps:** (1) $\sin^2\theta$ means $(\sin\theta)^2$, but $\sin\theta^2$ is $\sin(\theta^2)$. (2) $\sin(A+B)\ne\sin A+\sin B$. (3) Long expressions with $\sec^2-\tan^2$ terms collapse to 1 — look for them before expanding.
:::

{{NOTES}}
