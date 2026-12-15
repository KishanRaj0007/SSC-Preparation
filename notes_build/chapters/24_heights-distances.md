# Heights & Distances

{{STATS}}

## 1. Core Concepts

- **Angle of elevation:** the angle between the horizontal and the line of sight to an object **above** the eye. **Angle of depression:** to an object **below**. The angle of depression from A to B equals the angle of elevation from B to A (alternate angles).
- Every question is a right triangle (or two sharing a side): $\tan\theta=\frac{\text{height}}{\text{horizontal distance}}$.
- Treat the observer as a point unless a height of the observer is given (then subtract it).

## 2. Formula & Identity Sheet

| Situation | Formula |
|---|---|
| Height from distance $d$ and elevation $\theta$ | $h = d\tan\theta$ |
| Distance from height | $d = h\cot\theta$ |
| Two observation points on the same side, $d$ apart, angles $\alpha<\beta$ | $h=\frac{d}{\cot\alpha-\cot\beta} = \frac{d\tan\alpha\tan\beta}{\tan\beta-\tan\alpha}$ |
| Observers on opposite sides | $h=\frac{d}{\cot\alpha+\cot\beta}$ |
| Elevations $\theta$ and $90^\circ-\theta$ from distances $a$, $b$ | $h=\sqrt{ab}$ |
| Tower of height $h$ seen from top of a building of height $H$ (elevation $\alpha$, depression $\beta$ of the foot) | distance $= H\cot\beta$; $h = H + H\cot\beta\tan\alpha$ |
| Flagstaff of height $f$ on a tower $h$; elevations $\alpha$ (tower top), $\beta$ (flag top) | $\frac{h+f}{h} = \frac{\tan\beta}{\tan\alpha}$ |
| Shadow of a pole of height $h$, sun elevation $\theta$ | shadow $=h\cot\theta$ |
| Speed of a moving object (angles change $\alpha\to\beta$ in time $t$) | speed $=\frac{h(\cot\alpha-\cot\beta)}{t}$ |

## 3. SSC Shortcuts & Fast Methods

::: box
**Use the 30–60–90 ratio, not trig.** At $30^\circ$ the height : distance is $1:\sqrt3$; at $60^\circ$ it is $\sqrt3:1$; at $45^\circ$ it is $1:1$. If the angles change from $30^\circ$ to $60^\circ$, the observer has covered $\frac23$ of the original distance.
:::

- **$30^\circ\to60^\circ$ walk:** distance walked $= \frac{2h}{\sqrt3}$; remaining distance $=\frac{h}{\sqrt3}$, i.e. half of the walk.
- **$45^\circ\to60^\circ$:** $h = \frac{d\sqrt3}{\sqrt3-1} = \frac{d(3+\sqrt3)}{2}$.
- **Given $\tan\theta$ as a fraction** (e.g. $\frac{5}{12}$): use the triplet, no tables needed.
- **Two towers:** draw the horizontal from the shorter top; the difference of heights becomes the opposite side.

::: trap
**When the shortcut fails:** "$h=\sqrt{ab}$" needs complementary angles from two points on the **same** line through the foot. The two-angle formula with $\cot\alpha-\cot\beta$ is for points on the same side; use $+$ for opposite sides. Include the observer's eye height if given.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern | How to spot | How to solve |
|---|---|---|
| Single right triangle | "angle of elevation of the top is 60° from a point 20 m away" | $h=d\tan\theta$ |
| Two points / walking towards | "on walking 20 m towards the tower the angle changes to 60°" | $\frac{d}{\cot\alpha-\cot\beta}$ |
| Two towers / building and tower | "from the top of a 12 m building the elevation is 60° and depression 45°" | split into two triangles |
| Complementary angles | "elevations are complementary from 4 m and 9 m" | $h=\sqrt{ab}=6$ |
| Moving object (boat, car, train) | "angle of depression changes from 30° to 45° in 2 minutes" | distance ÷ time |
| Shadows | "the shadow is $\sqrt3$ times the height" | $\cot\theta = \sqrt3$ → $30^\circ$ |

::: trap
**Common traps:** (1) Depression is measured from the horizontal at the observer, not from the vertical. (2) Answers with $\sqrt3$ — rationalise only if the options are rationalised. (3) Your bank tags none of these 51 questions with a pattern yet; they are all covered by the six rows above.
:::

## 5. Diagrams

{{FIG heights_two_angles "Two observation points A and B on the same side of tower FT"}}

{{NOTES}}
