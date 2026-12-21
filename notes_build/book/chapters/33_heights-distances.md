# Heights and Distances

{{HEAD}}

## What this chapter does

These are right-triangle questions told as stories. If the figure is drawn correctly, the answer usually needs only $\tan30^\circ$, $\tan45^\circ$ or $\tan60^\circ$ from {{REF trig-sub-standard-values}}. Drawing is the skill.

{{CONCEPTS}}

## Foundations

**Angle of elevation:** you look up; the angle is between the horizontal and your line of sight. **Angle of depression:** you look down; the angle is again measured from the **horizontal**, not from the vertical tower. It equals the angle of elevation from the object below, because the horizontals are parallel.

{{FIG elevation_depression "The angle of depression from the top equals the angle of elevation from the ground"}}

::: f
| Angle | height : base : slant line |
|:--|:--|
| $30^\circ$ | $1:\sqrt3:2$ |
| $45^\circ$ | $1:1:\sqrt2$ |
| $60^\circ$ | $\sqrt3:1:2$ |
:::

Work with these ratios instead of writing $\tan$ each time.

## Problem patterns

### [[hd-sub-single-angle]]

::: pyq 2-20230303-M11 = $70\sqrt3$ m
The angle of elevation of the top of a building at a distance of 70 m from its foot on a horizontal plane is found to be $60^\circ$. Find the height of the building.
--
$h=70\tan60^\circ=70\sqrt3$ m.
:::

**Variation: raising an unfinished tower.** Same base, two heights.

::: pyq 1-20220411-S1-M03 = $52\sqrt3$
The angle of elevation of the top of an unfinished tower at a point distant 78 m from its base is $30^\circ$. How much higher must the tower be raised (in m) so that the angle of elevation of the top of the finished tower at the same point will be $60^\circ$?
--
$78\left(\sqrt3-\frac1{\sqrt3}\right)=78\times\frac2{\sqrt3}=\frac{156}{\sqrt3}=52\sqrt3$ m.
:::

If the eye of a person is $e$ metres above the ground, find the height above eye level and then **add** $e$.

### [[hd-sub-ladder-kite]]

The ladder, string or wire is the **hypotenuse**.

::: pyq 1-20220421-S2-M05 = 9
A ladder 18 m long rests against a wall so that the angle between the ladder and the wall is $30^\circ$. How far (in m) is the base of the ladder from the wall?
--
The angle is with the **wall**, so the distance on the ground is opposite to it: $18\sin30^\circ=9$ m.
:::

**Variation: a ladder turned to the other side of a street.** Two right triangles with the same hypotenuse.

::: pyq 1-20220411-S2-M01 = 39
A pole 23 m long reaches a window which is $3\sqrt5$ m above the ground on one side of a street. Keeping its foot at the same point, the pole is turned to the other side of the street to reach a window $4\sqrt{15}$ m high. What is the width (in m) of the street?
--
$\sqrt{529-45}=22$ and $\sqrt{529-240}=17$. Width $=22+17=39$ m.
:::

A tree broken by the wind is the same figure: the broken part is the hypotenuse, and the original height is standing part + broken part.

### [[hd-sub-shadow]]

At the same time of day, height ÷ shadow is the same for every object.

::: pyq 1-20230720-S4-M16 = 36 m
A vertical pole of 28 m height casts a 19.2 m long shadow. At the same time, find the length of the shadow cast by another pole of 52.5 m height.
--
$\frac{52.5}{28}\times19.2=1.875\times19.2=36$ m.
:::

::: pyq 1-20220413-S3-M06 = $60^\circ$
The length of the shadow on the ground of a tall tree of height 45 m is $15\sqrt3$ m. What is the angle (in degrees) of elevation of the sun?
--
$\tan\theta=\frac{45}{15\sqrt3}=\sqrt3$, so $\theta=60^\circ$.
:::

### [[hd-sub-two-angles-move]]

{{FIG heights_two_angles "Two points on the same side: d is the distance between them"}}

::: f
$$h=\frac d{\cot\alpha-\cot\beta}\quad(\alpha<\beta)$$
For $30^\circ$ and $60^\circ$: $h=\dfrac{\sqrt3}2d$. $\quad$ For $45^\circ$ and $60^\circ$: $h=\dfrac{(3+\sqrt3)}2d$. $\quad$ For $30^\circ$ and $45^\circ$: $h=\dfrac{(\sqrt3+1)}2d$.

If the two angles are **complementary** and the points are at distances $a$ and $b$ from the foot: $h=\sqrt{ab}$.
:::

**Why.** The two horizontal distances are $h\cot\alpha$ and $h\cot\beta$, and their difference is $d$.

::: pyq 1-20250924-S1-M04 = $\frac{15(3+\sqrt3)}2$ m
A man observes the top of a pole with an angle of elevation of $45^\circ$. He walks 15 m towards the pole, and the angle of elevation becomes $60^\circ$. What is the height of the pole?
--
$h-\frac h{\sqrt3}=15$, so $h=\frac{15\sqrt3}{\sqrt3-1}=\frac{15\sqrt3(\sqrt3+1)}2=\frac{15(3+\sqrt3)}2$ m.
:::

::: pyq 1-20220412-S2-M09 = 96
The angle of elevation of the top of a tall building from the points M and N at the distances of 72 m and 128 m, respectively, from the base of the building and in the same straight line with it, are complementary. The height of the building (in m) is:
--
$h=\sqrt{72\times128}=\sqrt{9216}=96$ m.
:::

**Variation: a moving object.** A car or boat takes $t$ seconds between the two angles. Distances behave like $h\cot\theta$, so the remaining time follows by ratio. From $30^\circ$ to $60^\circ$ the distances are $3:1$; the car covers 2 parts in $t$, so the last part takes $\frac t2$.

### [[hd-sub-depression-ships]]

::: pyq 1-20250918-S1-M10 = $120(\sqrt3+1)$
A man standing on the top of a 120 m high tower observes the angles of depression of two cars on opposite sides of the tower to be $30^\circ$ and $45^\circ$. What is the distance between the two cars?
--
Distances from the foot: $120\sqrt3$ and $120$. On **opposite** sides, add: $120(\sqrt3+1)$ m.
:::

::: trap
Same side: subtract the distances. Opposite sides: add them.
:::

**Variation: looking at the top and bottom of another building.**

::: pyq 1-20220412-S1-M10 = 96
A vertical pole and a vertical tower are on the same level ground in such a way that, from the top of the pole, the angle of elevation of the top of the tower is $60^\circ$ and the angle of depression of the bottom of the tower is $30^\circ$. If the height of the pole is 24 m, then find the height of the tower (in m).
--
Depression $30^\circ$: ground distance $=24\sqrt3$. Above pole level: $24\sqrt3\times\sqrt3=72$. Tower $=72+24=96$ m.
:::

### [[hd-sub-two-towers]]

**Distance between tops:** a right triangle with the ground distance and the **difference** of heights.

::: pyq 1-20220418-S1-M22 = 25
Two poles of heights 10 m and 17 m are fixed to a level ground. The distance between the bottom of the poles is 24 m. What is the distance (in m) between their tops?
--
$\sqrt{24^2+7^2}=25$ m.
:::

**Flag or statue on a building:** both angles share the same ground distance.

::: pyq 1-20250918-S3-M11 = $0.8(\sqrt3+1)$ m
A statue that is 1.6 meters in height is positioned on top of a pedestal. From a location on the ground, the angle of elevation to the top of the statue measures 60 degrees, while the angle of elevation to the top of the pedestal from the same point is 45 degrees. Determine the height of the pedestal.
--
At $45^\circ$, distance = pedestal height $h$. $h+1.6=\sqrt3h$, so $h=\frac{1.6}{\sqrt3-1}=0.8(\sqrt3+1)$ m.
:::

**A point between two towers:**

::: pyq 2-20231026-M19 = 36 m
Two pillars of equal height stand on either side of a roadway which is 150 m wide. At a point in the road between pillars, the elevations of the pillars are $x^\circ$ and $y^\circ$ so that $\tan x^\circ=\frac25$, $\tan y^\circ=\frac35$, then the height of each pillar is:
--
Distances are $\frac52h$ and $\frac53h$. $\frac{25}6h=150$, so $h=36$ m.
:::

If lines join the top of each pole (heights $a$, $b$) to the foot of the other, they cross at height $\dfrac{ab}{a+b}$, whatever the distance between the poles.

## Common mistakes

- Measuring the angle of depression from the vertical.
- Writing $30^\circ$ at the nearer point. The **nearer** point always has the **larger** angle.
- Forgetting to add the observer's height.
- Using $\sin$ where the ground distance, not the slant length, is given.

## Revision sheet

| Situation | Result |
|:-----|:--------|
| $30^\circ$, $60^\circ$ same side, gap $d$ | $h=\frac{\sqrt3}2d$ |
| Complementary angles | $h=\sqrt{ab}$ |
| Opposite sides | add $h\cot\alpha$ and $h\cot\beta$ |
| Statue $s$ on pedestal | $\frac{h+s}h=\frac{\tan\beta}{\tan\alpha}$ |
| Shadows at the same time | height : shadow is fixed |
| Crossing wires | $\frac{ab}{a+b}$ |

{{PRIORITY}}

::: recall
**Quick recall**

1. Shadow equal to the height. Sun's elevation?
2. A 10 m ladder makes $60^\circ$ with the ground. How high does it reach?
3. From 40 m and 90 m the angles are complementary. Height?

*Answers:* 1. $45^\circ$. 2. $5\sqrt3$ m. 3. 60 m.
:::
