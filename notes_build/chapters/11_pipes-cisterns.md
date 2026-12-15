# Pipes & Cisterns

{{STATS}}

## 1. Core Concepts

- Same logic as Time & Work: an **inlet** pipe does positive work, an **outlet** (or leak) does negative work.
- Rate of a pipe = part of tank filled per hour; with several pipes open, add rates with signs.
- **Flow through a pipe is proportional to its cross-sectional area**, i.e. to the square of its diameter (same speed of water).

## 2. Formula & Identity Sheet

| Situation | Formula |
|---|---|
| Pipe A fills in $a$ h, B fills in $b$ h | together $\frac{ab}{a+b}$ h |
| A fills in $a$, B empties in $b$ ($b>a$) | net fill $\frac{ab}{b-a}$ h |
| Pipe fills in $a$ h; with a leak it takes $b$ h | leak alone empties a full tank in $\frac{ab}{b-a}$ h |
| Three pipes (two fill, one empties) | $\frac{1}{a}+\frac1b-\frac1c$ per hour |
| Pipes of diameters $d_1, d_2$ | flow ratio $d_1^2:d_2^2$ |
| Tank capacity from a leak of $x$ L/min | capacity $=$ leak rate × emptying time |

## 3. SSC Shortcuts & Fast Methods

::: box
**Capacity units.** Take the tank as LCM of all times: A 12 h, B 15 h, leak 20 h → tank 60 units; A = +5, B = +4, leak = −3 → net 6 units/h → 10 hours.
:::

- **Opened alternately for an hour each:** use 2-hour cycles; stop the cycle count early if the tank would fill **during** a filling hour.
- **"Turned off after $t$ hours":** work done by all for $t$ h + work done by the remaining pipe afterwards = tank.
- **Leak discovered:** filling took $\Delta$ hours longer than normal → leak rate = normal rate − actual rate.
- **Equivalent pipes:** a pipe of diameter 2 cm replaces four pipes of 1 cm (area ∝ $d^2$).

::: trap
**When the shortcut fails:** in alternate filling–emptying, a tank can fill before a full cycle ends — the last hour must be checked against the remaining capacity, not the net cycle rate. The leak formula $\frac{ab}{b-a}$ gives time to empty a **full** tank.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Pipes & cisterns | "pipe A can fill a tank in", "outlet / leak" | LCM units with signs |
| Leak problems | "due to a leak it takes 1 hour more" | leak $=\frac{ab}{b-a}$ |
| Alternate hours | "opened alternately", "for one hour each" | cycles + final-hour check |
| Pipes closed midway | "closed after 2 hours", "opened after" | stage-wise units |
| Diameter / capacity in litres | "diameters 2 cm and 3 cm", "litres per minute" | flow ∝ $d^2$; litres = rate × time |

::: trap
**Common traps:** (1) An outlet at the bottom works only while there is water; an outlet "at a height of $\frac13$ of the tank" works only above that level. (2) When both pipes are opened and one is closed "when the tank is half full", the second half has a new rate. (3) Express answers in hours and minutes carefully: $7\frac{3}{4}$ h = 7 h 45 min.
:::

{{NOTES}}
