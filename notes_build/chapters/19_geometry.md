# Geometry

{{STATS}}

## 1. Core Concepts

- **Lines & angles:** vertically opposite angles are equal; with a transversal across parallel lines, corresponding and alternate angles are equal, co-interior angles sum to $180^\circ$.
- **Triangle:** angles sum to $180^\circ$; an exterior angle equals the sum of the two opposite interior angles; any side is less than the sum and more than the difference of the other two.
- **Congruence** (SSS, SAS, ASA, AAS, RHS) gives equal sides and angles. **Similarity** (AA, SAS, SSS ratio) gives equal angles and proportional sides; areas go as the **square** of the side ratio.
- **Circle:** the perpendicular from the centre bisects a chord; equal chords are equidistant from the centre; a tangent is perpendicular to the radius at the point of contact.

## 2. Formula & Identity Sheet

### Triangle centres

| Centre | Meet of | Key result |
|---|---|---|
| Centroid G | medians | divides each median $2:1$; $\angle$ not special |
| Incentre I | angle bisectors | $\angle BIC = 90^\circ+\frac A2$; $r = \frac{\Delta}{s}$ |
| Circumcentre O | perpendicular bisectors | $\angle BOC = 2A$; $R = \frac{abc}{4\Delta}$ |
| Orthocentre H | altitudes | $\angle BHC = 180^\circ - A$ |
| Excentre (opposite A) | external bisectors | $\angle BI_1C = 90^\circ-\frac A2$ |
| Equilateral triangle | all four coincide | $h=\frac{\sqrt3}2a$, $r=\frac{a}{2\sqrt3}$, $R=\frac{a}{\sqrt3}$, $R=2r$ |
| Right triangle (hyp. $c$) | O at mid-hypotenuse, H at the right-angle vertex | $R=\frac c2$, $r = \frac{a+b-c}{2}$, $GH = \frac c3$ |

### Triangle theorems

| Theorem | Statement |
|---|---|
| Pythagoras | $c^2=a^2+b^2$; obtuse if $c^2>a^2+b^2$, acute if $c^2<a^2+b^2$ ($c$ longest) |
| Angle bisector | $\frac{BD}{DC} = \frac{AB}{AC}$; external bisector divides externally in the same ratio |
| Basic proportionality (BPT) | $DE\parallel BC \Rightarrow \frac{AD}{DB}=\frac{AE}{EC}$ |
| Midpoint theorem | segment joining midpoints is parallel to the third side and half of it |
| Apollonius (median $AD$) | $AB^2+AC^2 = 2(AD^2+BD^2)$ |
| Medians | $4(m_a^2+m_b^2+m_c^2) = 3(a^2+b^2+c^2)$ |
| Altitude on hypotenuse | $h = \frac{ab}{c}$; $AD^2 = BD\cdot DC$ (foot D) |
| Area ratio of similar triangles | $\left(\frac{\text{side}_1}{\text{side}_2}\right)^2$ (also of medians, altitudes, perimeters squared) |
| $30$–$60$–$90$ / $45$–$45$–$90$ | sides $1:\sqrt3:2$ / $1:1:\sqrt2$ |

### Circles

| Result | Statement |
|---|---|
| Angle at centre | twice the angle at the circumference on the same arc |
| Same segment / semicircle | angles in the same segment are equal; angle in a semicircle $=90^\circ$ |
| Cyclic quadrilateral | opposite angles sum to $180^\circ$; exterior angle = interior opposite angle |
| Tangents from an external point | equal in length; centre lies on the angle bisector |
| Tangent–secant | $PT^2 = PA\cdot PB$ |
| Intersecting chords (inside) | $PA\cdot PB = PC\cdot PD$ |
| Alternate segment | angle between tangent and chord = angle in the alternate segment |
| Direct common tangent | $\sqrt{d^2-(r_1-r_2)^2}$ |
| Transverse common tangent | $\sqrt{d^2-(r_1+r_2)^2}$ |
| Number of common tangents | separate 4, touching externally 3, intersecting 2, touching internally 1, one inside the other 0 |
| Chord length at distance $p$ from centre | $2\sqrt{r^2-p^2}$ |

### Polygons & quadrilaterals

| Item | Formula |
|---|---|
| Sum of interior angles ($n$ sides) | $(n-2)\times180^\circ$ |
| Each exterior / interior angle (regular) | $\frac{360^\circ}{n}$ / $180^\circ-\frac{360^\circ}n$ |
| Number of diagonals | $\frac{n(n-3)}2$ |
| Parallelogram | $d_1^2+d_2^2 = 2(a^2+b^2)$; diagonals bisect each other |
| Rhombus | diagonals perpendicular bisectors; $d_1^2+d_2^2 = 4a^2$ |
| Trapezium | line joining midpoints of legs $=\frac{a+b}2$, parallel to bases |

## 3. SSC Shortcuts & Fast Methods

::: box
**Draw, then mark equal things.** Mark radii, tangent lengths and equal angles on a quick sketch — most circle questions close with "isosceles triangle + angle at centre". For incentre/circumcentre angle questions, use the formula table directly.
:::

- **Ratio of exterior to interior angle** $= 1:k$ → $\frac{360}{n} = \frac{180}{k+1}$ → $n = 2(k+1)$.
- **Tangential quadrilateral:** $AB+CD = AD+BC$ (sums of opposite sides equal).
- **Triangle inscribed in a semicircle:** right angle at the third vertex — use Pythagoras with the diameter.
- **Centroid area split:** medians cut a triangle into 6 equal-area triangles; G with any side forms $\frac13$ of the area.
- **Side from area ratio:** areas $16:25$ → sides $4:5$.
- **Cyclic quadrilateral with angles in ratio** $2:3:4:x$ → opposite pairs sum to 180 → $2+4 = 3+x$ → $x=3$ parts.

::: trap
**When the shortcut fails:** $\angle BIC = 90^\circ+\frac A2$ is the **incentre** result — the orthocentre gives $180^\circ-A$ and the circumcentre $2A$ (only for acute A; reflex otherwise). The common-tangent formulas need $d>r_1+r_2$ for the transverse one. Angle at centre = 2 × angle at circumference only on the **same arc**.
:::

## 4. High-Frequency PYQ Patterns & Traps

| Pattern in your bank | How to spot | How to solve |
|---|---|---|
| Circles — chords, tangents, angles | "chord AB", "tangent at P", "∠AOB" | centre-angle, tangent ⟂ radius, $PT^2=PA\cdot PB$ |
| Triangles — centres, similarity, angles | "I is the incentre", "G is the centroid", "DE ∥ BC" | centre table; BPT; area ratio |
| Common tangents | "two circles of radii … distance between centres" | $\sqrt{d^2-(r_1\pm r_2)^2}$ |
| Polygons | "each interior angle 150°", "number of diagonals" | $\frac{360}n$; $\frac{n(n-3)}2$ |
| Angle bisector / medians | "AD bisects ∠A", "median AD" | bisector ratio; Apollonius |
| Parallel lines & transversals | "AB ∥ CD", "find x" | alternate/corresponding angles |
| Right-triangle special facts | "in right ΔABC, distance between centroid and orthocentre" | $GH = \frac c3$, $R=\frac c2$ |
| Lines / slopes inside geometry | "line $3x+4y=12$ meets axes" | see Ch. 20 |

::: trap
**Common traps:** (1) Diagram-based questions (your bank has 60 with figures): don't assume right angles or parallels unless marked. (2) "Angle subtended at the circumference" may be in the major or minor arc — the two differ by $180^\circ$ in a cyclic quadrilateral. (3) Similar-triangle area ratios use squares; perimeter ratios do not.
:::

## 5. Diagrams

::: figrow
![Angle at centre](figs/centre_angle){width=24%}

![Cyclic quadrilateral](figs/cyclic_quad){width=24%}

![Tangent–secant](figs/tangent_secant){width=30%}
:::

::: figrow
![Centroid](figs/triangle_centres){width=30%}

![Angle bisector](figs/angle_bisector){width=29%}

![BPT](figs/bpt){width=27%}
:::

{{FIG common_tangents "Direct and transverse common tangents"}}

{{NOTES}}
