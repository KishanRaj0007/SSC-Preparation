# Coordinate Geometry

{{HEAD}}

## What this chapter does

Coordinates turn a picture into numbers. SSC asks only a small set of direct questions: distance, division of a segment, slope, equation of a line and reflection. The formulas are few and the marks are quick. Solving two lines is in {{REF alg-sub-graph-lines}}.

{{CONCEPTS}}

## Foundations

A point $(x,y)$ is $x$ units along the horizontal axis and $y$ units along the vertical axis. On the $x$-axis, $y=0$. On the $y$-axis, $x=0$. The quadrants, going anticlockwise from the top right, have signs $(+,+),(-,+),(-,-),(+,-)$.

{{FIG slope_line "Slope is rise divided by run"}}

**Slope** measures steepness: how much $y$ changes for each unit of $x$. A line rising to the right has a positive slope. A horizontal line has slope 0; a vertical line has no defined slope.

## Problem patterns

### [[coord-distance]]

::: f
$$d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$$
$$\text{Area of triangle}=\frac12\left|x_1(y_2-y_3)+x_2(y_3-y_1)+x_3(y_1-y_2)\right|$$
Distance of $(x_1,y_1)$ from $ax+by+c=0$: $\dfrac{|ax_1+by_1+c|}{\sqrt{a^2+b^2}}$
:::

**Why.** The distance formula is Pythagoras on the horizontal and vertical gaps. If the area is 0, the three points lie on one line.

::: pyq 1-20250922-S3-M10 = 9.5 square units
A triangle has vertices at A(2,3), B(7,1), and C(4,6). What is its area?
--
$\frac12|2(1-6)+7(6-3)+4(3-1)|=\frac12|-10+21+8|=9.5$.
:::

::: pyq 1-20250920-S2-M23 = (4, 3)
A right triangle has vertices at P(0, 0), Q(8, 0), and R(0, 6). What are the coordinates of its Circumcenter?
--
The circumcentre of a right triangle is the midpoint of the hypotenuse $QR$: $(4,3)$.
:::

### [[coord-section]]

::: f
Point dividing $(x_1,y_1)$ and $(x_2,y_2)$ in the ratio $m:n$:
$$\left(\frac{mx_2+nx_1}{m+n},\ \frac{my_2+ny_1}{m+n}\right)\qquad\text{(external: change }n\text{ to }-n)$$
Midpoint: $\left(\dfrac{x_1+x_2}2,\dfrac{y_1+y_2}2\right)$. $\quad$ Centroid: $\left(\dfrac{x_1+x_2+x_3}3,\dfrac{y_1+y_2+y_3}3\right)$
:::

::: trap
$m$ multiplies the **far** point $(x_2,y_2)$, not the near one.
:::

::: pyq 1-20250919-S2-M18 = (2, 3)
In a triangle PQR, the centroid is at G(1, 2). If the vertices P and Q are at (3, -1) and (-2, 4) respectively, what are the coordinates of vertex R?
--
Sum of $x$: $3\times1=3$, so $x_R=3-3+2=2$. Sum of $y$: $6$, so $y_R=6+1-4=3$.
:::

::: pyq 1-20170820-S1-M16 = (8, 2)
Point P is the midpoint of segment AB. Co-ordinates of P are (5, -1) and A are (2, -4). What are the co-ordinates of point B?
--
$B=2P-A=(10-2,\ -2+4)=(8,2)$.
:::

### [[coord-slope]]

::: f
$$m=\frac{y_2-y_1}{x_2-x_1},\qquad ax+by+c=0\ \Rightarrow\ m=-\frac ab,\qquad m=\tan\theta$$
Parallel lines: $m_1=m_2$. $\quad$ Perpendicular lines: $m_1m_2=-1$.
:::

::: pyq 1-20250914-S3-M17 = $-4$
Find the slope of the line perpendicular to $y=\frac14x+7$.
--
The slope is $\frac14$. The perpendicular slope is the negative reciprocal: $-4$.
:::

::: pyq 1-20170806-S1-M17 = 20/3
$ax+5y=8$ has slope of $-4/3$. What is the value of $a$?
--
$-\frac a5=-\frac43$, so $a=\frac{20}3$.
:::

### [[coord-line]]

::: f
Slope–intercept: $y=mx+c$ ($c$ = $y$-intercept). $\quad$ Point–slope: $y-y_1=m(x-x_1)$. $\quad$ Intercept form: $\dfrac xa+\dfrac yb=1$.

To find where a line cuts the $x$-axis put $y=0$; for the $y$-axis put $x=0$. The triangle made with the axes has area $\frac12|ab|$.
:::

::: pyq 1-20250917-S3-M19 = $y=x+2$
What is the equation of the perpendicular bisector of the line segment connecting the points (2, 8) and (6, 4)?
--
Midpoint $(4,6)$. Slope of the segment $=\frac{4-8}{6-2}=-1$, so the bisector has slope 1. $y-6=1(x-4)$, that is $y=x+2$.
:::

::: pyq 2-20190913-M09 = 3
What is the area (in square units) of the triangular region enclosed by the graphs of the equations $x+y=3$, $2x+5y=12$ and the $x$-axis?
--
They cut the $x$-axis at 3 and 6: base 3. Crossing point: $2(3-y)+5y=12$, $y=2$. Area $=\frac12\times3\times2=3$.
:::

### [[coord-reflection]]

::: f
| Mirror | $(x,y)$ becomes |
|:--|:--|
| $x$-axis | $(x,-y)$ |
| $y$-axis | $(-x,y)$ |
| origin | $(-x,-y)$ |
| line $x=a$ | $(2a-x,\ y)$ |
| line $y=b$ | $(x,\ 2b-y)$ |
| line $y=x$ | $(y,x)$ |
:::

**Why $2a-x$.** The mirror is halfway, so $a$ is the average of the old and new $x$.

::: pyq 2-20201118-M68 = (5, 9)
What is the reflection of the point (5, –3) in the line $y=3$?
--
$x$ stays 5. New $y=2\times3-(-3)=9$.
:::

22 of the 23 reflection questions in your bank come from August 2017, and the last is from 2020.

## Common mistakes

- Swapping $m$ and $n$ in the section formula.
- Reading the slope of $3x+2y=5$ as 3. It is $-\frac32$.
- Losing signs in $x_1-(-x_2)$.
- Reflecting in $x=a$ but changing $y$.

## Revision sheet

| Need | Formula |
|:----|:------|
| Distance | $\sqrt{(\Delta x)^2+(\Delta y)^2}$ |
| Slope of $ax+by+c=0$ | $-\frac ab$ |
| Perpendicular | product of slopes $-1$ |
| Fourth vertex of a parallelogram | $D=A+C-B$ |
| Reflection in $x=a$, $y=b$ | $2a-x$, $\ 2b-y$ |

{{PRIORITY}}

::: recall
**Quick recall**

1. Distance between $(1,2)$ and $(4,6)$?
2. Slope of a line parallel to $4x-2y=7$?
3. Reflection of $(-1,3)$ in $x=-4$?
4. Area of the triangle made by $\frac x4+\frac y6=1$ with the axes?

*Answers:* 1. 5. 2. 2. 3. $(-7,3)$. 4. 12.
:::
