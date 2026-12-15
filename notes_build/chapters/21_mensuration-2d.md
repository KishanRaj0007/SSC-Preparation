# Mensuration 2D

{{STATS}}

::: trap
**Coverage note.** Your bank files many solid-figure questions here too (about 150 mention volume, 117 surface area and 83 spheres or hemispheres). Study Chapter 22 alongside this one — together they cover everything filed under either heading.
:::

## 1. Core Concepts

- **Perimeter** is the boundary length (units: m); **area** is the region enclosed (units: m²). $1\ \text{hectare} = 10^4\ \text{m}^2$.
- When a wire is bent into another shape, the **perimeter stays the same**; when a figure is cut and rearranged, the **area stays the same**.
- Scaling all lengths by $k$ scales perimeter by $k$ and area by $k^2$.

## 2. Formula & Identity Sheet

| Figure | Area | Perimeter / other |
|---|---|---|
| Rectangle $l\times b$ | $lb$ | $2(l+b)$; diagonal $\sqrt{l^2+b^2}$ |
| Square side $a$ | $a^2 = \frac{d^2}{2}$ | $4a$; diagonal $a\sqrt2$ |
| Triangle | $\frac12bh$; $\frac12ab\sin C$ | — |
| Heron | $\sqrt{s(s-a)(s-b)(s-c)}$, $s=\frac{a+b+c}2$ | — |
| Equilateral side $a$ | $\frac{\sqrt3}{4}a^2$ | height $\frac{\sqrt3}2a$ |
| Isosceles (equal sides $a$, base $b$) | $\frac b4\sqrt{4a^2-b^2}$ | — |
| Right triangle legs $a,b$ | $\frac12ab$ | inradius $\frac{a+b-c}2$ |
| Parallelogram | base × height | $2(a+b)$ |
| Rhombus | $\frac12d_1d_2$ | side $=\frac12\sqrt{d_1^2+d_2^2}$ |
| Trapezium | $\frac12(a+b)h$ | — |
| Quadrilateral with diagonal $d$, offsets $h_1, h_2$ | $\frac12d(h_1+h_2)$ | — |
| Regular hexagon side $a$ | $\frac{3\sqrt3}{2}a^2$ | $6a$ |
| Circle radius $r$ | $\pi r^2$ | $2\pi r$ |
| Semicircle | $\frac12\pi r^2$ | $\pi r+2r$ |
| Sector, angle $\theta$ | $\frac{\theta}{360}\pi r^2 = \frac12 lr$ | arc $l=\frac{\theta}{360}2\pi r$; perimeter $l+2r$ |
| Segment (minor) | $\frac{\theta}{360}\pi r^2-\frac12r^2\sin\theta$ | — |
| Ring (radii $R>r$) | $\pi(R^2-r^2)$ | — |
| Region between 3 touching equal circles | $\left(\sqrt3-\frac\pi2\right)r^2$ | — |
| Path of width $w$ outside an $l\times b$ plot | $2w(l+b)+4w^2$ | — |
| Path inside | $2w(l+b)-4w^2$ | — |
| Two cross roads of width $w$ through the middle | $w(l+b)-w^2$ | — |
| Wheel of radius $r$ | distance in $n$ revolutions $=2\pi rn$ | — |
| Incircle / circumcircle of a square of side $a$ | radius $\frac a2$ / $\frac{a}{\sqrt2}$ | — |
| Incircle / circumcircle of an equilateral triangle | radius $\frac{a}{2\sqrt3}$ / $\frac{a}{\sqrt3}$ | area ratio $1:4$ |
| Clock: minute hand of length $l$ | sweeps $\frac{\theta}{360}\pi l^2$ with $\theta=6^\circ$ per minute | — |

## 3. SSC Shortcuts & Fast Methods

::: box
**Percentage change in area.** Length and breadth change by $a\%$ and $b\%$ → area changes by $a+b+\frac{ab}{100}\%$. A circle's radius up by 10% → area up 21%; a square's side down by 20% → area down 36%.
:::

- **Wire rebent:** a wire forming a square of side 11 cm (perimeter 44) bent into a circle → $2\pi r=44$ → $r=7$, area 154 cm².
- **Equal perimeter, maximum area:** among shapes with the same perimeter, the circle has the largest area; among rectangles, the square.
- **Triangle with sides 13, 14, 15:** area 84; **5–12–13:** 30; **7–24–25:** 84; recall these to skip Heron.
- **Area of a triangle from medians:** $\frac43\times$ the area of the triangle with sides equal to the medians.
- **Shaded regions:** area = (outer figure) − (inner figures); use symmetry to count equal pieces.

::: trap
**When the shortcut fails:** the path formulas assume a uniform width all round. A sector's perimeter includes **both radii**. With $\pi=\frac{22}7$ choose radii that are multiples of 7; if the options use 3.14, keep that.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Area & perimeter (2D) | "area of the field", "perimeter of the rectangle" | table above |
| Circles, sectors, arcs | "sector of angle 60°", "length of arc", "wheel revolutions" | $\frac{\theta}{360}$ forms; $2\pi rn$ |
| Triangles (Heron, equilateral, isosceles) | "sides are 13, 14, 15", "equilateral triangle of side" | Heron / direct formula |
| Paths, roads and rings | "a path 2 m wide runs around" | outside / inside path formulas |
| Wire bent / equal perimeter | "a wire in the shape of a square is bent into a circle" | perimeter constant |
| Quadrilaterals and polygons | "rhombus with diagonals", "regular hexagon" | $\frac12d_1d_2$; $\frac{3\sqrt3}2a^2$ |
| % change in area | "length increased by 20%, breadth decreased by 10%" | $a+b+\frac{ab}{100}$ |
| Solid figures filed here | "volume", "curved surface area", "hemisphere" | Chapter 22 |

::: trap
**Common traps:** (1) Cost questions: area × rate, but fencing uses perimeter × rate. (2) "Diameter" vs "radius" in the question. (3) An inscribed circle's diameter equals the square's side, but a circumscribed circle's diameter equals the diagonal.
:::

## 5. Diagrams

::: figrow
![Sector](figs/sector){width=28%}

![Three touching circles](figs/three_circles){width=28%}
:::

{{NOTES}}
