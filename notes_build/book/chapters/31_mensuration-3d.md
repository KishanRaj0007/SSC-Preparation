# Mensuration of Solids

{{HEAD}}

## What this chapter does

Solids need two measures: **volume** (how much fits inside) and **surface area** (how much paint covers it). Nearly every formula comes from one of three ideas below, so learn the ideas and the formulas will stay. You need {{REF mensuration-2d}}.

{{CONCEPTS}}

## Foundations

### Three ideas

1. **Straight solids** (cube, cuboid, cylinder, prism): the same slice repeated. Volume = base area × height. Side surface = base perimeter × height.
2. **Pointed solids** (cone, pyramid): exactly **one third** of the straight solid with the same base and height. Side surface = $\frac12$ × base perimeter × slant height.
3. **Sphere:** surface is four of its own circles, $4\pi r^2$; volume is $\frac13\times$ surface $\times r=\frac43\pi r^3$.

{{FIG solids_all "The main solids and their measurements"}}

::: f
| Solid | Volume | Curved or side surface | Total surface |
|:--|:--|:--|:--|
| Cube, edge $a$ | $a^3$ | $4a^2$ | $6a^2$; diagonal $a\sqrt3$ |
| Cuboid | $lbh$ | $2h(l+b)$ | $2(lb+bh+hl)$; diagonal $\sqrt{l^2+b^2+h^2}$ |
| Cylinder | $\pi r^2h$ | $2\pi rh$ | $2\pi r(r+h)$ |
| Cone | $\frac13\pi r^2h$ | $\pi rl$ | $\pi r(r+l)$; $\ l^2=r^2+h^2$ |
| Sphere | $\frac43\pi r^3$ | $4\pi r^2$ | $4\pi r^2$ |
| Hemisphere | $\frac23\pi r^3$ | $2\pi r^2$ | $3\pi r^2$ |
| Frustum | $\frac13\pi h(R^2+r^2+Rr)$ | $\pi(R+r)l$ | add $\pi(R^2+r^2)$ |
| Prism | base area × $h$ | base perimeter × $h$ | side + 2 bases |
| Pyramid | $\frac13$ base area × $h$ | $\frac12$ perimeter × slant height | side + base |
| Regular tetrahedron, edge $a$ | $\frac{a^3}{6\sqrt2}$ | $\frac{3\sqrt3}4a^2$ | $\sqrt3a^2$; height $\sqrt{\frac23}a$ |
:::

Units: $1\text{ m}^3=1000$ litres; $1\text{ litre}=1000\text{ cm}^3$; $1\text{ m}^3=10^6\text{ cm}^3$.

**Scaling.** If all lengths are multiplied by $k$, surfaces are multiplied by $k^2$ and volumes by $k^3$.

## Problem patterns

### [[m3-sub-cube-cuboid]]

::: pyq 1-20210824-S3-M09 = $1.5\sqrt3$
The surface area of a cube is 13.5 m². What is the length (in m) of its diagonal?
--
$6a^2=13.5$, $a=1.5$. Diagonal $=1.5\sqrt3$ m.
:::

**Variation: areas or diagonals of three faces.** If the face areas are $x,y,z$, the volume is $\sqrt{xyz}$. For face diagonals, find $l^2,b^2,h^2$.

::: pyq 2-20260119-M26 = 6 cm³
The diagonals of three faces of a rectangular parallelepiped that meet at a single corner measure $\sqrt5$ cm, $\sqrt{10}$ cm, and $\sqrt{13}$ cm. What is the volume of this parallelepiped?
--
$l^2+b^2=5$, $l^2+h^2=10$, $b^2+h^2=13$. Sum: $l^2+b^2+h^2=14$. So the squares are $9,4,1$ and the edges 3, 2, 1. Volume 6 cm³.
:::

**Variation: a room.** Four walls $=2h(l+b)$. Add the ceiling only if asked.

::: pyq 1-20230725-S2-M14 = Rs. 11,220
The length, breadth and height of a hall are 10 m, 20 m and 15 m respectively. Find the cost of whitewashing the walls of the inside of the hall and ceiling at the rate of Rs. 10.20/m².
--
Walls $=2\times15\times30=900$. Ceiling $=200$. Cost $=1100\times10.20=11220$.
:::

**Variation: cubes joined or cut.** Two cubes joined end to end lose 2 faces. A cube of edge $n$ cut into unit cubes has total surface $n$ times as large.

### [[m3-sub-cylinder]]

::: pyq 1-20210817-S1-M05 = 2425.5
The curved surface area of a cylinder is 462 cm² and its base area is 346.5 cm². What is the volume (in cm³) of the cylinder? (use $\pi=22/7$)
--
$r^2=346.5\times\frac7{22}=110.25$, $r=10.5$. $h=\frac{462}{66}=7$. Volume $=346.5\times7=2425.5$ cm³.
:::

**Variation: rolling a sheet.** The side along which it is rolled becomes the circumference; the other becomes the height.

::: pyq 1-20240910-S3-M08 = 1,925 cm³
A rectangular piece of paper is 50 cm long and 22 cm wide. If a cylinder is formed by rolling the paper along its breadth, then the volume of the cylinder is:
--
$2\pi r=22$, $r=3.5$; $h=50$. $\frac{22}7\times12.25\times50=1925$ cm³.
:::

::: fast
$\dfrac{\text{Volume}}{\text{CSA}}=\dfrac r2$ for a cylinder. Use it whenever both are given.
:::

### [[m3-sub-cone]]

::: pyq 1-20230718-S1-M06 = $624\pi$
A conical tent of height 10 m and base diameter 48 m was erected by a company in a park. Find the curved surface area of the tent (in m²).
--
$r=24$, $l=\sqrt{576+100}=26$. CSA $=\pi\times24\times26=624\pi$.
:::

::: pyq 1-20230720-S2-M01 = 9 cm
A solid cone with curved surface area twice its base area has slant height of $6\sqrt3$ cm. Its height is:
--
$\pi rl=2\pi r^2$, so $l=2r$, $r=3\sqrt3$. $h=\sqrt{108-27}=9$ cm.
:::

**Variation: a cone from a turning triangle.** The side it turns about is the height.

::: pyq 1-20240910-S2-M11 = $16\pi$ cm³
A right triangle with sides 3 cm, 4 cm and 5 cm is rotated about the side of 3 cm to form a cone. The volume of the cone so formed is:
--
$h=3$, $r=4$. $\frac13\pi\times16\times3=16\pi$ cm³.
:::

**A sector rolled into a cone:** sector radius = slant height; arc = base circumference.

### [[m3-sub-sphere-hemisphere]]

::: pyq 1-20250923-S1-M04 = $144\pi$ cm²
A sphere is inscribed inside a cube. The volume of the cube is 1728 cm³. What is the total surface area of the sphere?
--
Edge 12, so $r=6$. $4\pi\times36=144\pi$ cm².
:::

::: pyq 1-20250916-S1-M15 = $2R$
A hemisphere and a cone share the same base and have equal volumes. Given that their common radius is $R$, determine the height of the cone.
--
$\frac23\pi R^3=\frac13\pi R^2h$, so $h=2R$.
:::

::: f
Cone : hemisphere : cylinder with the same radius $r$ and height $r$: volumes $1:2:3$.
:::

::: trap
A **solid** hemisphere has total surface $3\pi r^2$, because the flat face counts. A thin bowl has only the curved parts.
:::

### [[m3-sub-hollow-shell]]

Volume of material = outer − inner. Thickness = difference of radii.

::: pyq 1-20190606-S1-M20 = 1 cm
The volume of a metallic cylindrical pipe is 7480 cm³. If its length is 1.4 m and its external radius is 9 cm, then its thickness (given $\pi=22/7$) is:
--
$\frac{22}7\times140(81-r^2)=440(81-r^2)=7480$. $81-r^2=17$, $r=8$. Thickness 1 cm.
:::

::: pyq 2-20190911-M77 = $183\pi$
The internal and external radii of a hollow hemispherical vessel are 6 cm and 7 cm respectively. What is the total surface area (in cm²) of the vessel?
--
Outer $2\pi(49)=98\pi$, inner $2\pi(36)=72\pi$, rim $\pi(49-36)=13\pi$. Total $183\pi$.
:::

::: trap
Do not forget the ring-shaped rim. A hollow pipe has two such rims.
:::

### [[m3-sub-prism-pyramid]]

**Method.** Find the base area and perimeter first. For a pyramid, separate the **height** $h$, the **slant height** $l$ (middle of a side face) and the **slant edge** $e$ (along a corner).

{{FIG pyramid "Height, slant height and slant edge of a square pyramid"}}

::: f
Square base of side $a$: $l^2=h^2+\left(\frac a2\right)^2$, $\ e^2=h^2+\frac{a^2}2$, $\ e^2=l^2+\left(\frac a2\right)^2$

Equilateral base of side $a$: $l^2=h^2+\left(\frac a{2\sqrt3}\right)^2$, $\ e^2=h^2+\left(\frac a{\sqrt3}\right)^2$
:::

::: pyq 2-20190911-M21 = 14.8
The base of a right prism is a trapezium whose parallel sides are 11 cm and 15 cm and the distance between them is 9 cm. If the volume of the prism is 1731.6 cm³, then the height (in cm) of the prism will be:
--
Base area $=\frac12\times26\times9=117$. Height $=\frac{1731.6}{117}=14.8$ cm.
:::

::: pyq 2-20201115-M17 = $100\sqrt5$
The base of a right pyramid is a square of side 10 cm. If its height is 10 cm, then the area (in cm²) of its lateral surface is:
--
$l=\sqrt{100+25}=5\sqrt5$. Lateral surface $=\frac12\times40\times5\sqrt5=100\sqrt5$ cm².
:::

::: pyq 1-20250916-S3-M16 = 384 cm³
A regular right pyramid has a square base with a side length of 12 cm. Its slant height is 10 cm. What is its volume?
--
$h=\sqrt{100-36}=8$. $\frac13\times144\times8=384$ cm³.
:::

### [[m3-sub-frustum-cut]]

::: pyq 1-20190611-S1-M13 = 418
The radii of two circular faces of the frustum of a cone of height 21 cm are 3 cm and 2 cm respectively. What is the volume of the frustum of the cone in cm³ ($\pi=22/7$)?
--
$\frac13\times\frac{22}7\times21\times(9+4+6)=22\times19=418$ cm³.
:::

**Idea for cut cones.** The small cone on top is similar to the whole cone, so its volume is the **cube** of the height ratio.

::: pyq 1-20250919-S1-M13 = 1 : 26
A conical bucket is cut at one-third its height from the top. What is the ratio of the volumes of the two parts (top part to bottom part)?
--
Top : whole $=1^3:3^3=1:27$. Top : bottom $=1:26$.
:::

::: pyq 2-20180219-M41 = 62370
The height of a cone is 45 cm. It is cut at a height of 15 cm from its base by a plane parallel to its base. If the volume of the smaller cone is 18480 cm³, then what is the volume (in cm³) of the original cone?
--
The small cone has height 30, ratio $2:3$. Volumes $8:27$. $18480\times\frac{27}8=62370$ cm³.
:::

**Variation: holes cut out of a solid.** A hemispherical hollow removes a flat circle $\pi r^2$ and adds a curved surface $2\pi r^2$. So the total surface **increases** by $\pi r^2$ for each hollow.

### [[m3-sub-melt-recast]]

**Rule.** Volume does not change when metal is melted.

::: f
$$\text{Number of small solids}=\frac{\text{volume of the big solid}}{\text{volume of one small solid}}$$
Same shape: number $=\left(\dfrac Rr\right)^3$.
:::

::: pyq 1-20220412-S3-M18 = 26460
How many small solid spheres each of 5 mm radius can be made out of a metallic solid cone whose base has radius 21 cm and height 30 cm?
--
$\dfrac{\frac13\pi\times441\times30}{\frac43\pi\times(0.5)^3}=\dfrac{4410}{\frac16}=26460$.
:::

::: pyq 1-20230717-S4-M16 = 2.5 cm
A spherical ball of lead, 3 cm in diameter, is melted and recast into three spherical balls. The diameters of two of these balls are $\frac32$ cm and 2 cm, respectively. Find the diameter of the third ball.
--
Cubes of diameters add: $27=3.375+8+d^3$, $d^3=15.625$, $d=2.5$ cm.
:::

::: pyq 1-20221208-S4-M22 = 19 : 18
A cuboid of sides 12 cm, 18 cm and 27 cm is melted to form a cube. What is the ratio of the total surface area of the cuboid to that of the cube?
--
Volume $=5832=18^3$. Cuboid surface $=2(216+486+324)=2052$. Cube surface $=6\times324=1944$. Ratio $19:18$.
:::

::: trap
Convert units first. A radius of 5 mm is 0.5 cm.
:::

### [[m3-sub-water-level]]

**Sinking a solid:** volume of the solid = base area of the vessel × rise in level.

::: pyq 1-20220413-S1-M03 = 9
A cylindrical vessel of diameter 32 cm is partially filled with water. A solid metallic sphere of radius 12 cm is dropped into it. What will be the increase in the level of water in the vessel (in cm)?
--
$\frac43\pi\times1728=\pi\times256\times h$. $h=\frac{2304}{256}=9$ cm.
:::

**Pouring:** equal volumes in both vessels.

::: pyq 1-20221212-S4-M03 = 16 cm
A conical vessel, whose internal radius is 20 cm and height is 27 cm, is full of water. If this water is poured into a cylindrical vessel with internal radius 15 cm, what will be the height to which the water rises in it?
--
$\frac13\times400\times27=225h$. $h=16$ cm.
:::

**Flow:** water passing in a time = cross-section × distance moved in that time.

::: pyq 1-20220418-S2-M17 = 8750 m³
A river 6 m deep and 35 m wide is flowing at the rate of 2.5 km/h, the amount of water that runs into the sea per minute is:
--
Distance per minute $=\frac{2500}{60}$ m. Volume $=6\times35\times\frac{2500}{60}=8750$ m³.
:::

**Rain:** volume = area × depth of rain. **Digging:** earth taken out = spread area × rise in level.

### [[m3-sub-percent-change]]

::: pyq 2-20190911-M20 = 10.4% decrease
If the radius of a right circular cylinder is decreased by 20% while its height is increased by 40%, then the percentage change in its volume will be:
--
$0.8^2\times1.4=0.896$. A decrease of 10.4%.
:::

::: pyq 1-20200309-S2-M11 = $1600\pi$
The volumes of spheres A and B are in the ratio 125 : 64. If the sum of radii of A and B is 36 cm, then the surface area (in cm²) of A is:
--
Radii $5:4$, so 20 and 16. Surface of A $=4\pi\times400=1600\pi$ cm².
:::

::: pyq 1-20220419-S2-M16 = 270
Two similar jugs have heights of 8 cm and 12 cm, respectively. If the capacity of the smaller jug is 80 cm³, what is the capacity of the bigger jug (in cm³)?
--
Height ratio $2:3$, volume ratio $8:27$. $80\times\frac{27}8=270$ cm³.
:::

## Common mistakes

- Using height in place of slant height for the curved surface of a cone.
- Forgetting the $\frac13$ in cones and pyramids.
- Counting open tops or missing bases. Read "open box", "solid", "hollow".
- Treating litres as $\text{m}^3$.
- Using the ratio of lengths directly for volumes.

## Revision sheet

| Situation | Key line |
|:-----|:--------|
| Volume ÷ curved surface | cylinder $\frac r2$; sphere $\frac r3$ |
| Cone | $l^2=r^2+h^2$ first |
| Largest sphere in a cube | $r=\frac a2$ |
| Largest cube in a sphere | $a\sqrt3=2r$ |
| Cut cone | volumes as cubes of heights from the tip |
| Melting | equate volumes |
| Water rise | solid volume ÷ base area |
| Scaling by $k$ | area $k^2$, volume $k^3$ |

{{PRIORITY}}

::: recall
**Quick recall**

1. Volume of a cone with $r=7$, $h=12$ ($\pi=\frac{22}7$)?
2. A sphere's radius is doubled. Volume becomes?
3. How many spheres of radius 1 cm come from one of radius 4 cm?
4. Total surface of a solid hemisphere of radius 7 cm?

*Answers:* 1. 616. 2. 8 times. 3. 64. 4. $147\pi=462$ cm².
:::
