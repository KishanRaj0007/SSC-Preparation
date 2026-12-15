# Boats & Streams

{{STATS}}

## 1. Core Concepts

- **Downstream** (with the current): speed $D = B + S$. **Upstream** (against it): $U = B - S$, where $B$ = speed in still water, $S$ = speed of the stream.
- Hence $B = \frac{D+U}{2}$, $S = \frac{D-U}{2}$.
- Escalators, moving walkways and wind (aircraft) follow the same logic.

{{FIG boats "Downstream and upstream speeds"}}

## 2. Formula & Identity Sheet

| Situation | Formula |
|---|---|
| Still-water speed and stream speed | $B=\frac{D+U}{2}$, $S=\frac{D-U}{2}$ |
| Time to go $d$ downstream and back (round trip) | $T = \frac{d}{B+S}+\frac{d}{B-S} = \frac{2dB}{B^2-S^2}$ |
| Distance from a round-trip time $T$ | $d = \frac{T(B^2-S^2)}{2B}$ |
| Upstream takes $k$ times as long as downstream | $\frac BS = \frac{k+1}{k-1}$ |
| Average speed for the round trip | $\frac{(B+S)(B-S)}{B} = \frac{B^2-S^2}{B}$ |
| Downstream $d_1$ in $t_1$, upstream $d_2$ in $t_2$ | $D = \frac{d_1}{t_1}$, $U = \frac{d_2}{t_2}$ |

## 3. SSC Shortcuts & Fast Methods

::: box
**Two-equation trick.** "Goes 30 km downstream and 20 km upstream in 7 h; 45 km downstream and 40 km upstream in 12 h" → let $p=\frac1D$, $q=\frac1U$: $30p+20q = 7$, $45p+40q = 12$ → $p = \frac{2}{15}$, $q = \frac{3}{20}$ → $D = 7.5$, $U = \frac{20}{3}$.
:::

- **Time ratio → speed ratio:** upstream time : downstream time $= 2:1$ → $B:S = 3:1$.
- **Floating objects** move at the stream speed $S$; a boat and a log separate at speed $B$ in either direction.
- **Still-water speed check:** $B$ must exceed $S$ or the boat can't go upstream — eliminate such options.

::: trap
**When the shortcut fails:** the average speed of a round trip is **not** $B$ — it is $\frac{B^2-S^2}{B}$, always less than $B$. If the man "rows to a point and back" but the distances differ (e.g. he drifts), write the two legs separately.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Boats & streams | "downstream", "upstream", "speed of the current" | $D=B+S$, $U=B-S$ |
| Round trips | "goes to a place and comes back in x hours" | $\frac{2dB}{B^2-S^2}$ |
| Time ratio | "takes twice as long to row upstream" | $\frac BS = \frac{k+1}{k-1}$ |
| Two trips (two equations) | two sets of distances and times | substitute $p=\frac1D$, $q=\frac1U$ |
| Mixed with ratio / % | "speed of stream is 20% of boat speed" | units: $B=5u$, $S=u$ |

{{NOTES}}
