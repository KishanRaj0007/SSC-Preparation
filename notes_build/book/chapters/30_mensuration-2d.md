# Mensuration of Plane Figures

{{HEAD}}

## What this chapter does

This chapter measures boundary (perimeter) and surface (area) of flat figures. Most questions give one measurement and ask for another, so the skill is to move from what is given to a side or a radius, and then to the answer. The figures themselves are in {{REF geometry}}.

{{CONCEPTS}}

## Foundations

Area counts unit squares. A rectangle of 5 by 3 holds 15 squares, so area = length × breadth. The rest follow:

- A **parallelogram** can be cut and moved into a rectangle: base × height.
- A **triangle** is half a parallelogram: $\frac12$ × base × height.
- A **trapezium** and its copy make a parallelogram with base $a+b$: $\frac12(a+b)h$.
- A **circle** cut into thin slices opens into a rectangle of length $\pi r$ and height $r$: $\pi r^2$.

Units: $1\text{ m}^2=10\,000\text{ cm}^2$; 1 hectare $=10\,000\text{ m}^2$. If lengths are scaled by $k$, areas are scaled by $k^2$.

::: f
| Figure | Area | Perimeter and other facts |
|:--|:--|:--|
| Triangle | $\frac12bh$; $\ \sqrt{s(s-a)(s-b)(s-c)}$; $\ \frac12ab\sin C$ | $s=\frac{a+b+c}2$ |
| Equilateral | $\frac{\sqrt3}4a^2$ | height $\frac{\sqrt3}2a$ |
| Rectangle | $lb$ | $2(l+b)$, diagonal $\sqrt{l^2+b^2}$ |
| Square | $a^2=\frac{d^2}2$ | $4a$, diagonal $a\sqrt2$ |
| Parallelogram | $bh$ | $d_1^2+d_2^2=2(a^2+b^2)$ |
| Rhombus | $\frac12d_1d_2$ | $4a$, $\ d_1^2+d_2^2=4a^2$ |
| Trapezium | $\frac12(a+b)h$ | $a,b$ are the parallel sides |
| Regular hexagon | $\frac{3\sqrt3}2a^2$ | $6a$; six equilateral triangles |
| Circle | $\pi r^2$ | $2\pi r$ |
| Sector ($\theta$) | $\frac\theta{360}\pi r^2=\frac12lr$ | arc $l=\frac\theta{360}2\pi r$ |
:::

## Problem patterns

### [[m2-sub-triangle-area]]

**Choose the formula from the data.** Right angle: half the product of the legs. Base and height: $\frac12bh$. Three sides: Heron. Two sides and the angle between: $\frac12ab\sin C$.

::: pyq 1-20250920-S1-M11 = 150 m²
In an urban project, triangular plots with side ratios 3:4:5 are allocated. If the perimeter is 60 m, find the area.
--
12 parts $=60$, so the sides are 15, 20, 25. It is right-angled: $\frac12\times15\times20=150$ m².
:::

::: pyq 1-20200306-S1-M09 = 36 cm
If the area of an equilateral triangle is $36\sqrt3$ cm², then the perimeter of the triangle is:
--
$\frac{\sqrt3}4a^2=36\sqrt3$, $a^2=144$, $a=12$. Perimeter 36 cm.
:::

**Heron example.** Sides 13, 14, 15: $s=21$, area $=\sqrt{21\times8\times7\times6}=84$. The altitude on 14 is $\frac{2\times84}{14}=12$.

%chk sqrt(21*8*7*6) == 84

**Variation: split by an altitude.**

::: pyq 2-20180217-M33 = 6
$ABC$ is a triangle. $AB=5$ cm, $AC=\sqrt{41}$ cm and $BC=8$ cm. $AD$ is perpendicular to $BC$. What is the area (in cm²) of triangle $ABD$?
--
Let $BD=x$. $25-x^2=41-(8-x)^2$ gives $16x=48$, $x=3$. $AD=4$. Area $=\frac12\times3\times4=6$ cm².
:::

**Variation: a point on a side of an equilateral triangle.** $AP^2=a^2-BP\cdot PC$.

::: pyq 1-20210820-S3-M12 = 7
The side of an equilateral $\triangle ABC$ is $3\sqrt7$ cm. $P$ is a point on side $BC$ such that $BP:PC=1:2$. The length (in cm) of $AP$ is:
--
$BP=\sqrt7$, $PC=2\sqrt7$. $AP^2=63-14=49$, $AP=7$ cm.
:::

### [[m2-sub-quadrilateral]]

::: pyq 1-20210813-S1-M11 = 120
Length of each side of a rhombus is 13 cm and one of the diagonals is 24 cm. What is the area (in cm²) of the rhombus?
--
Diagonals bisect at right angles: half of the other $=\sqrt{169-144}=5$. Diagonals 24 and 10. Area $=\frac12\times24\times10=120$ cm².
:::

::: pyq 1-20250922-S2-M08 = Length = 50 m, Width = 12 m
A rectangular field has an area of 600 square meters. If its length were increased by 10 meters and its width decreased by 2 meters, the area of the field would remain the same. Find the original dimensions (length and width) of the field.
--
$(l+10)(w-2)=lw$ gives $10w-2l=20$, so $l=5w-10$. $w(5w-10)=600$, $w^2-2w-120=0$, $w=12$, $l=50$.
:::

**Variation: joining the midpoints.** The midpoints of the sides of any quadrilateral form a parallelogram of **half** the area. From a rectangle you get a rhombus; from a rhombus, a rectangle; from a square, a square.

::: pyq 2-20260119-M04 = 24 cm²
A rectangle is such that its area is 48 cm² and its perimeter is 28 cm. If a rhombus is formed by joining the midpoints of the sides of this rectangle, what is the area of the rhombus?
--
Half of 48 is 24 cm². The perimeter is not needed.
:::

**Area inside a parallelogram.** For any point $P$ inside, the triangles on two opposite sides add to half the parallelogram.

### [[m2-sub-path-border]]

::: f
Path of width $w$ **outside** a rectangle $l\times b$: $2w(l+b+2w)$. $\quad$ **Inside**: $2w(l+b-2w)$.

Two crossing roads of width $w$: $w(l+b-w)$. $\quad$ Circular path: $\pi(R^2-r^2)=\pi(R-r)(R+r)$.
:::

::: pyq 1-20210813-S3-M08 = 1424.5
The area of a circular park is 12474 m². There is 3.5 m wide path around the park. What is the area (in m²) of the path? (Take $\pi=\frac{22}7$)
--
$r^2=12474\times\frac7{22}=3969$, $r=63$. $R=66.5$. Area $=\frac{22}7\times3.5\times129.5=1424.5$ m².
:::

::: pyq 1-20220411-S2-M07 = Rs. 550
The width of the path around a square field is 4.5 m and its area is 105.75 m². Find the cost of fencing the field at the rate of Rs. 100 per meter.
--
$(a+9)^2-a^2=18a+81=105.75$, $a=1.375$. Perimeter $=5.5$ m. Cost ₹550.
:::

::: trap
A path of width $w$ adds $2w$ to each dimension, one $w$ at each end.
:::

**Tiles:** number = floor area ÷ tile area, in the same units. **Fencing** uses perimeter; **levelling, carpeting and turfing** use area.

### [[m2-sub-circle-wheel]]

One turn of a wheel covers one **circumference**.

::: pyq 1-20200306-S1-M08 = 280
A circular disc of area $0.64\pi$ m² rolls down a length of 1.408 km. The number of revolutions it makes is: (take $\pi=22/7$)
--
$r=0.8$ m. Circumference $=2\times\frac{22}7\times0.8=\frac{35.2}7$ m. Turns $=\frac{1408\times7}{35.2}=280$.
:::

::: fast
With $\pi=\frac{22}7$, use multiples of 7. Circumference − diameter $=2r\left(\frac{22}7-1\right)=\frac{30}7r$, which often gives $r$ at once.
:::

A wire bent into different shapes keeps its **length**. A square and a circle of the same perimeter: the circle has the larger area, in the ratio $14:11$ with $\pi=\frac{22}7$.

%chk F(1,4)*F(7,22)*1/(F(1,16)) == F(14,11)

### [[m2-sub-sector-arc]]

{{FIG sector_segment "A sector is a slice; a segment is the part cut off by a chord"}}

::: f
$$\text{Segment}=\text{Sector}-\text{Triangle}=\frac\theta{360}\pi r^2-\frac12r^2\sin\theta$$
Perimeter of a sector $=2r+l$. $\quad$ Perimeter of a semicircle $=\pi r+2r$.
:::

::: pyq 1-20240912-S2-M06 = 1848 cm²
Find the area of a sector with an arc length of 44 cm, which subtends a central angle of $30^\circ$.
--
$\frac{30}{360}\times2\times\frac{22}7r=44$ gives $r=84$. Area $=\frac12lr=\frac12\times44\times84=1848$ cm².
:::

::: pyq 1-20240917-S3-M20 = 31.66 cm
A circular arc makes an angle of $15^\circ$ at the centre. If the radius of the circular arc is 14 cm, what is the perimeter (correct up to two decimal places) of the sector so formed? ($\pi=3.14$)
--
Arc $=\frac{15}{360}\times2\times3.14\times14=3.66$. Perimeter $=28+3.66=31.66$ cm.
:::

**Segment example.** $r=14$, $\theta=90^\circ$: sector $=154$, triangle $=98$, segment $=56$ cm².

**Clock hands.** The minute hand turns $6^\circ$ a minute, the hour hand $\frac12{}^\circ$ a minute.

::: trap
The perimeter of a sector includes the two radii. The arc alone is not the perimeter.
:::

### [[m2-sub-inscribed]]

::: f
| Fit | Relation |
|:--|:--|
| Square in a circle | diagonal $=2r$, side $r\sqrt2$, area $2r^2$ |
| Circle in a square | $2r=$ side |
| Rectangle in a circle | diagonal $=2r$ |
| Equilateral triangle in a circle | side $r\sqrt3$ |
| Circle in an equilateral triangle | $r=\frac a{2\sqrt3}$ |
| Largest triangle in a semicircle | area $r^2$ |
| Largest square in a semicircle | area $\frac45r^2$ |
| Square on the hypotenuse of a right triangle; at the right angle | $\frac{abc}{c^2+ab}$; $\ \frac{ab}{a+b}$ |
:::

::: pyq 2-20230306-M04 = $20\sqrt2$ cm
What is the perimeter of a square inscribed in a circle of radius 5 cm?
--
Side $=5\sqrt2$. Perimeter $=20\sqrt2$ cm.
:::

::: pyq 2-20180309-M38 = 1540
A rectangular sheet of length 42 cm and breadth 14 cm is cut from a circular sheet. What is the minimum area (in cm²) of circular sheet?
--
Diagonal$^2=1764+196=1960=4r^2$, $r^2=490$. Area $=\frac{22}7\times490=1540$ cm².
:::

**Variation: a circle inside a triangle.** Tangents from a corner are equal.

::: pyq 1-20190606-S1-M06 = 36 cm
A circle is inscribed in $\triangle ABC$, touching $AB$ at $P$, $BC$ at $Q$ and $AC$ at $R$. If $AR=5$ cm, $RC=6$ cm and $AB=12$ cm, then the perimeter of $\triangle ABC$ is:
--
$AP=5$, so $PB=7=BQ$. $CQ=6$. Perimeter $=2(5+7+6)=36$ cm.
:::

### [[m2-sub-polygon-other]]

::: pyq 1-20250924-S3-M11 = 147 cm²
Two similar hexagons have their perimeters in the ratio 5:7. If the smaller hexagon has an area of 75 cm², what is the area of the larger hexagon?
--
Areas are in the ratio $25:49$. $75\times\frac{49}{25}=147$ cm².
:::

**A regular hexagon in a circle** has side = radius. The regular octagon has area $2(1+\sqrt2)a^2$.

**Composite figures:** add or subtract simple shapes. For a quadrilateral with its corners on the sides of a triangle, subtract the corner triangles, using $\frac12ab\sin\theta$ or area ratios: a corner triangle that uses fractions $p$ and $q$ of the two sides at a vertex has area $pq$ of the whole.

::: pyq 2-20180217-M37 = $3\sqrt{11}-7$
Length and breadth of a rectangle are 8 cm and 6 cm respectively. The rectangle is cut on its four vertices such that the resulting figure is an octagon with equal sides. What is the side (in cm) of the octagon?
--
Let the side be $s$. The cut-off corners have legs $\frac{8-s}2$ and $\frac{6-s}2$, and hypotenuse $s$. $(8-s)^2+(6-s)^2=4s^2$ gives $s^2+14s-50=0$. $s=-7+\sqrt{99}=3\sqrt{11}-7$ cm.
:::

The original wording says "regular octagon". Only the sides come out equal, so it is printed here as "octagon with equal sides".

### [[m2-sub-change-percent]]

::: f
Area changes by $a+b+\dfrac{ab}{100}$ percent when its two dimensions change by $a\%$ and $b\%$. If all lengths change by $x\%$: $2x+\dfrac{x^2}{100}$.
:::

::: pyq 1-20200303-S1-M14 = 12
If the length of a rectangle is increased by 40%, and the breadth is decreased by 20%, then the area of the rectangle increases by $x\%$. Then the value of $x$ is:
--
$40-20-8=12$.
:::

::: pyq 1-20220413-S3-M07 = 14.29%
The base of a triangle is increased by 40%. By what percentage (correct to two decimal places) should its height be increased so that the area increases by 60%?
--
Height factor $=\frac{1.6}{1.4}=1.1429$. Increase 14.29%.
:::

## Common mistakes

- Using diameter for radius.
- Mixing m and cm. $1\text{ m}^2$ is $10\,000\text{ cm}^2$, not 100.
- Heron's formula with the full perimeter instead of half.
- Taking the slant side of a parallelogram or trapezium as the height.

## Revision sheet

| Given | First step |
|:-----|:------|
| Three sides | look for a right triangle, else Heron |
| Equilateral area | $a^2=\frac{4A}{\sqrt3}$ |
| Rhombus side and diagonal | half-diagonals and Pythagoras |
| Circle area or circumference | find $r$ |
| Arc and angle | find $r$, then $\frac12lr$ |
| Path | outer − inner |
| Midpoints joined | half the area |
| Inscribed figures | the diagonal or the diameter links them |

{{PRIORITY}}

::: recall
**Quick recall**

1. Area of an equilateral triangle of side 8?
2. Area of a square with diagonal 10?
3. Side of a square changed by −10%: change in area?
4. Radius of a circle whose sector of $60^\circ$ has arc $\frac{44}3$ cm ($\pi=\frac{22}7$)?

*Answers:* 1. $16\sqrt3$. 2. 50. 3. $-19\%$. 4. 14 cm.
:::

%chk near(60/360*2*22/7*14, 44/3, 1e-9)
