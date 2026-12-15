# Mensuration 3D

{{STATS}}

## 1. Core Concepts

- **Volume** is the space a solid occupies (m³); **curved/lateral surface area (CSA/LSA)** excludes the bases; **total surface area (TSA)** includes them.
- $1\ \text{m}^3 = 1000$ litres; $1\ \text{litre} = 1000\ \text{cm}^3$.
- **Melting and recasting** keeps the **volume** constant (no wastage unless stated). **Cutting** keeps the volume and adds new surface.
- Scaling all lengths by $k$: surface area × $k^2$, volume × $k^3$.

## 2. Formula & Identity Sheet

| Solid | Volume | CSA / LSA | TSA |
|---|---|---|---|
| Cuboid $l, b, h$ | $lbh$ | walls $2h(l+b)$ | $2(lb+bh+hl)$ |
| Cube side $a$ | $a^3$ | $4a^2$ | $6a^2$ |
| Cylinder $r, h$ | $\pi r^2h$ | $2\pi rh$ | $2\pi r(r+h)$ |
| Hollow cylinder $R, r, h$ | $\pi(R^2-r^2)h$ | $2\pi(R+r)h$ | $2\pi(R+r)h+2\pi(R^2-r^2)$ |
| Cone $r, h$, slant $l=\sqrt{r^2+h^2}$ | $\frac13\pi r^2h$ | $\pi rl$ | $\pi r(l+r)$ |
| Frustum $R, r, h$, $l=\sqrt{h^2+(R-r)^2}$ | $\frac{\pi h}{3}(R^2+Rr+r^2)$ | $\pi l(R+r)$ | $\pi l(R+r)+\pi(R^2+r^2)$ |
| Sphere $r$ | $\frac43\pi r^3$ | $4\pi r^2$ | $4\pi r^2$ |
| Hemisphere $r$ | $\frac23\pi r^3$ | $2\pi r^2$ | $3\pi r^2$ |
| Spherical shell $R, r$ | $\frac43\pi(R^3-r^3)$ | — | outer $4\pi R^2$ |
| Right prism | base area × $h$ | base perimeter × $h$ | LSA + 2 × base |
| Pyramid | $\frac13$ × base area × $h$ | $\frac12$ × base perimeter × slant height | LSA + base |

| Useful result | Formula |
|---|---|
| Diagonal of cuboid / cube | $\sqrt{l^2+b^2+h^2}$ / $a\sqrt3$ |
| Cuboid with face areas $x, y, z$ | $V = \sqrt{xyz}$ |
| Cuboid with face diagonals $p, q, r$ | $l^2+b^2+h^2 = \frac{p^2+q^2+r^2}2$; get each edge, then $V$ |
| Largest sphere in a cube of side $a$ | $r=\frac a2$ |
| Cube inside a sphere (vertices on sphere) | $a\sqrt3 = 2r$ |
| Sphere in a cylinder (touching all sides) | $h=2r$; volumes sphere : cylinder $=2:3$ |
| Cone, hemisphere, cylinder on the same base and height $r$ | volumes $1:2:3$ |
| Sphere melted into $n$ equal spheres | each radius $\frac{r}{\sqrt[3]n}$; total surface area × $\sqrt[3]n$ |
| Rod/wire drawn out | $\pi r_1^2h_1 = \pi r_2^2h_2$ |
| Cone made from a sector of radius $R$, angle $\theta$ | slant $l=R$, $2\pi r = \frac{\theta}{360}2\pi R$ |
| Water rising in a vessel when a solid is dropped | rise × vessel base area = solid volume |
| Canvas / tent of cone shape | area $=\pi rl$; length of cloth $=\frac{\pi rl}{\text{width}}$ |

{{FIG solids "Cylinder, cone, frustum and sphere: r = radius, h = height, l = slant height"}}

## 3. SSC Shortcuts & Fast Methods

::: box
**Ratio thinking.** Two cylinders with radii $2:3$ and heights $5:3$ → volumes $4\cdot5 : 9\cdot3 = 20:27$. Square the radius ratio, multiply by the height ratio — no $\pi$ needed.
:::

- **Number of small solids from a large one** $=\frac{\text{big volume}}{\text{small volume}}$ (e.g. bullets from a sphere, coins from a cylinder).
- **Painting walls of a room:** $2h(l+b)$ minus doors and windows; add the ceiling $lb$ if stated.
- **% change in volume:** sphere radius up 10% → volume $\times1.331$ (up 33.1%); surface area up 21%.
- **Cube cut into small cubes of side $\frac an$:** $n^3$ cubes; painted-face counts: 3 faces = 8, 2 faces $=12(n-2)$, 1 face $=6(n-2)^2$, none $=(n-2)^3$.

::: trap
**When the shortcut fails:** a hemisphere's TSA is $3\pi r^2$ (curved + flat), but a hemispherical **bowl** open at the top uses only $2\pi r^2$ (inside or outside). A cone's CSA needs the slant height $l$, not $h$. Inner and outer measurements of a box/pipe differ by twice the thickness.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Volume & surface area (3D) | "volume of the cone", "total surface area" | table above |
| Melting & recasting | "melted and recast into", "number of balls" | equal volumes |
| Prism / pyramid | "right prism with a trapezium / triangular base" | base area × h; $\frac13$ for pyramid |
| Combined solids | "cone surmounted on a hemisphere", "toy" | add volumes; add only exposed surfaces |
| Shells & hollow pipes | "internal and external radii" | difference of volumes |
| Cuboid from face data | "areas of three adjacent faces" / face diagonals | $V=\sqrt{xyz}$ |
| Water / liquid problems | "rise in water level", "litres" | volume = base × rise; m³ → litres |

::: trap
**Common traps:** (1) Combined solids: the joined surfaces are hidden — don't count them. (2) Units: cm³ to litres divides by 1000; m³ to litres multiplies by 1000. (3) "Diameter of the base" vs radius.
:::

{{NOTES}}
