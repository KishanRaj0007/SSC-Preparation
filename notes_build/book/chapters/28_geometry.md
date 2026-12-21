# Geometry

{{HEAD}}

## What this chapter does

Geometry is the largest chapter of your bank. It has many facts, but they belong to a few families: angles on parallel lines, angles in a triangle, equal ratios in similar triangles, the four centres, and angles and lengths in a circle. Learn each family with its picture. Always redraw the figure and mark what is given before you calculate. {{REF mensuration-2d}} uses the same figures for areas.

{{CONCEPTS}}

## Foundations

### Angles and parallel lines

{{FIG parallel_lines "A transversal across parallel lines makes only two sizes of angle"}}

- **Complementary** angles add to $90^\circ$; **supplementary** angles add to $180^\circ$.
- Vertically opposite angles are equal.
- With parallel lines: corresponding angles are equal, alternate angles are equal, and co-interior angles add to $180^\circ$.

### Triangle facts

::: f
- Angles add to $180^\circ$. An exterior angle equals the sum of the two opposite interior angles.
- The larger side is opposite the larger angle.
- Any side is **less than the sum** and **more than the difference** of the other two.
- With longest side $c$: $c^2=a^2+b^2$ right; $c^2<a^2+b^2$ acute; $c^2>a^2+b^2$ obtuse.
:::

**Why the exterior angle rule.** The exterior angle and the interior angle beside it add to $180^\circ$. The other two interior angles also need exactly that much with the same angle.

### Congruent and similar

**Congruent** triangles have the same shape and size. Tests: SSS, SAS, ASA, AAS, RHS. **Similar** triangles have the same shape only. Tests: AA, SAS (sides in proportion), SSS (sides in proportion).

::: f
In similar triangles with side ratio $k$: perimeters, medians, altitudes, bisectors, inradii and circumradii are all in the ratio $k$. **Areas** are in the ratio $k^2$.
:::

### Circle facts

::: f
- The perpendicular from the centre **bisects** a chord.
- Equal chords are at equal distances from the centre.
- The angle at the centre is **twice** the angle at the circumference on the same arc.
- Angles in the same segment are equal. The angle in a semicircle is $90^\circ$.
- Opposite angles of a cyclic quadrilateral add to $180^\circ$.
- A tangent is perpendicular to the radius at the point of contact. Two tangents from a point are equal.
:::

## Problem patterns

### [[geo-sub-lines-angles]]

::: pyq 1-20250922-S2-M22 = $20^\circ$
Two angles are complementary. The measure of one angle is 10 degrees more than three times the measure of the other angle. What is the measure of the smaller angle?
--
$x+(3x+10)=90$, so $4x=80$ and $x=20^\circ$.
:::

If a bend lies between two parallel lines, draw a third parallel line through the bend. The bent angle is the sum of two alternate angles.

::: pyq 1-20250920-S3-M19 = $130^\circ$
Two parallel lines are intersected by a transversal. If a pair of corresponding angles is formed, and one of the angles measures $130^\circ$, what is the measure of the other angle?
--
Corresponding angles are equal: $130^\circ$. The co-interior angle would be $50^\circ$.
:::

### [[geo-sub-triangle-angles]]

::: pyq 1-20240923-S3-M18 = $72^\circ$
In $\triangle PQR$, if $4\angle P=5\angle Q=20\angle R$, then the value of $\angle Q$ is:
--
Divide the LCM 20 by each: $P:Q:R=5:4:1$. Total 10 parts $=180^\circ$. $Q=4\times18=72^\circ$.
:::

**Variation: isosceles triangles hidden in the figure.** Equal sides give equal angles. Look for perpendicular bisectors and equal radii.

::: pyq 2-20260119-M07 = $40^\circ$
In a triangle $PQR$, angle $R=62^\circ$. The perpendicular bisector of $PQ$ at $S$ meets $QR$ at $T$. If angle $TPR=38^\circ$, what is the measure of angle $PQR$?
--
$T$ is on the perpendicular bisector of $PQ$, so $TP=TQ$ and $\angle TPQ=\angle Q=x$. Then $\angle P=38+x$. $x+(38+x)+62=180$, so $x=40^\circ$.
:::

### [[geo-sub-pythagoras-sides]]

::: pyq 1-20221213-S3-M18 = 50 km
An airplane goes 14 km due east and then 48 km due north. How far is it from its initial position?
--
$14,48,50$ is twice $7,24,25$. Distance 50 km.
:::

::: pyq 1-20230726-S1-M13 = 15, 62, 64
Which of the following sets of lengths (in cm) will give three sides of an obtuse-angled triangle?
--
$15^2+62^2=225+3844=4069<64^2=4096$, so it is obtuse. Also $15+62>64$, so the triangle exists.
:::

**Variation: how many integer values can the third side take?** For sides 7 and 10, the third side is between 3 and 17: 13 values.

**Altitude on the hypotenuse.** In a triangle right-angled at $A$ with $AD\perp BC$:

::: f
$$AD=\frac{AB\cdot AC}{BC},\qquad AD^2=BD\cdot DC,\qquad AB^2=BD\cdot BC$$
:::

**Midpoint theorem.** The line joining the midpoints of two sides is parallel to the third side and half as long.

### [[geo-sub-congruence]]

**Method.** Write the vertices in matching order. In $\triangle ABC\cong\triangle PQR$: $A\leftrightarrow P$, $B\leftrightarrow Q$, $C\leftrightarrow R$.

::: pyq 1-20221213-S3-M19 = 65
If $\triangle ABC\cong\triangle PQR$ and $\angle ABC=(x+60)^\circ$, $\angle PQR=(85-4x)^\circ$, and $\angle RPQ=(3x+65)^\circ$, then the value of $\angle ABC$ in degrees is:
--
$B$ matches $Q$: $x+60=85-4x$, $x=5$. $\angle ABC=65^\circ$.
:::

::: trap
AAA proves similarity, not congruence. SSA proves nothing, unless the angle is a right angle (RHS).
:::

**Variation: which condition is missing?** For SAS the angle must lie **between** the two sides.

::: pyq 1-20221208-S2-M01 = $BC=QR$
In $\triangle ABC$ and $\triangle PQR$, $AB=PQ$ and $\angle B=\angle Q$. The two triangles are congruent by SAS criteria if:
--
$\angle B$ lies between $AB$ and $BC$. The matching side of $BC$ is $QR$.
:::

**Variation: find a length.** Matching parts of congruent triangles are equal.

::: pyq 1-20230714-S2-M18 = 12 cm
Let $ABC$, $PQR$ be two congruent triangles such that angle $A$ = angle $P=90^\circ$. If $BC=13$ cm, $PR=5$ cm, find $AB$.
--
$AC=PR=5$. $AB=\sqrt{169-25}=12$ cm.
:::

### [[geo-sub-similarity-bpt]]

The most asked geometry pattern in your bank.

{{FIG bpt "DE parallel to BC makes triangle ADE similar to triangle ABC"}}

::: f
**Basic proportionality theorem.** If $DE\parallel BC$: $\ \dfrac{AD}{DB}=\dfrac{AE}{EC}$ $\ $ but $\ \dfrac{DE}{BC}=\dfrac{AD}{AB}$ (whole side, not $DB$)
:::

::: pyq 1-20230726-S1-M03 = 27 cm
In $\triangle ABC$, $DE\parallel BC$ and $\dfrac{AD}{DB}=\dfrac45$. If $DE=12$ cm, find the length of $BC$.
--
$AD:AB=4:9$. $\frac{12}{BC}=\frac49$, $BC=27$ cm.
:::

::: trap
Using $\frac{DE}{BC}=\frac{AD}{DB}$ is the favourite wrong option here. It would give 15 cm.
:::

**Variation: ratio of areas.** Take the square root first.

::: pyq 1-20220419-S1-M21 = 19.8 cm
Let $\triangle ABC\sim\triangle QPR$ and (Area of $\triangle ABC$) : (Area of $\triangle PQR$) = 121 : 64. If $QP=14.4$ cm, $PR=12$ cm and $AC=18$ cm, then what is the length of $AB$?
--
Side ratio $11:8$. $AB$ matches $QP$: $AB=14.4\times\frac{11}8=19.8$ cm.
:::

**Variation: area of a strip.** If $AD:AB=2:5$, area $ADE$ : area $ABC=4:25$, so area $ADE$ : area $DBCE=4:21$.

**Trapezium diagonals.** With $AB\parallel DC$, the triangles formed at the crossing point $O$ on the parallel sides are similar: $\frac{AO}{OC}=\frac{BO}{OD}=\frac{AB}{DC}$.

### [[geo-sub-angle-bisector]]

{{FIG angle_bisector "The bisector divides the opposite side in the ratio of the other two sides"}}

::: pyq 1-20210823-S3-M24 = 10 cm
The bisector of $\angle A$ in $\triangle ABC$ meets side $BC$ at $D$. If $AB=12$ cm, $AC=15$ cm and $BC=18$ cm, then the length of $DC$ is:
--
$BD:DC=12:15=4:5$. $DC=\frac59\times18=10$ cm.
:::

**Variation: angle between a bisector and an altitude** from the same vertex $=\frac12|B-C|$.

::: pyq 1-20220420-S2-M06 = $16^\circ$
In $\triangle PQR$, $\angle Q=66^\circ$ and $\angle R=34^\circ$. $T$ is a point on $QR$, and $S$ is a point between $Q$ and $T$ such that $PS\perp QR$ and $PT$ is the bisector of $\angle QPR$. What is the measure of $\angle SPT$?
--
$\frac{66-34}2=16^\circ$.
:::

### [[geo-sub-centres]]

{{FIG four_centres "The four centres and the lines that meet there"}}

::: f
| Centre | Made by | Angle at the centre | Remember |
|:--|:--|:--|:--|
| Centroid $G$ | medians | – | divides each median $2:1$; makes 6 equal areas |
| Incentre $I$ | angle bisectors | $\angle BIC=90^\circ+\frac A2$ | equal distance $r$ from the sides |
| Circumcentre $O$ | perpendicular bisectors | $\angle BOC=2A$ | equal distance $R$ from the vertices |
| Orthocentre $H$ | altitudes | $\angle BHC=180^\circ-A$ | outside if obtuse |
| Excentre | external bisectors | $90^\circ-\frac A2$ | – |

$$r=\frac{\text{Area}}s,\qquad R=\frac{abc}{4\times\text{Area}},\qquad\text{equilateral: } r=\frac a{2\sqrt3},\ R=\frac a{\sqrt3}=2r$$
Right triangle with hypotenuse $c$: $R=\dfrac c2$, $\ r=\dfrac{a+b-c}2$. $O$ is the midpoint of the hypotenuse and $H$ is the right-angled corner.
:::

**Why $\angle BIC=90^\circ+\frac A2$.** In triangle $BIC$ the other angles are $\frac B2$ and $\frac C2$. So $\angle BIC=180^\circ-\frac{B+C}2=180^\circ-\frac{180^\circ-A}2$.

::: pyq 1-20220420-S3-M11 = $124^\circ$
In $\triangle ABC$, $\angle A=68^\circ$. If $I$ is the incentre of the triangle, then the measure of $\angle BIC$ is:
--
$90+34=124^\circ$.
:::

::: pyq 1-20190604-S3-M09 = $48^\circ$
In $\triangle ABC$, the sides $AB$ and $AC$ are extended to $P$ and $Q$, respectively. The bisectors of $\angle PBC$ and $\angle QCB$ intersect at a point $R$. If $\angle R=66^\circ$, then the measure of $\angle A$ is:
--
External bisectors: $90-\frac A2=66$, so $A=48^\circ$.
:::

**Medians and centroid.**

::: pyq 1-20190606-S1-M17 = $8\frac13$ cm
$G$ is the centroid of the triangle $ABC$, where $AB$, $BC$ and $CA$ are 7 cm, 24 cm and 25 cm respectively, then $BG$ is:
--
$7,24,25$ is right-angled at $B$. The median to the hypotenuse is half of it: $12.5$. $BG=\frac23\times12.5=8\frac13$ cm.
:::

::: f
Apollonius: $AB^2+AC^2=2(AD^2+BD^2)$ for median $AD$. $\quad$ All medians: $4(m_a^2+m_b^2+m_c^2)=3(a^2+b^2+c^2)$

Right triangle, medians from the two acute corners: $4(m_1^2+m_2^2)=5c^2$
:::

::: pyq 1-20220419-S3-M04 = $2\sqrt{29}$
In a right-angled triangle, the lengths of the medians from the vertices of acute angles are 7 cm and $4\sqrt6$ cm. What is the length of the hypotenuse of the triangle (in cm)?
--
$4(49+96)=5c^2$, $c^2=116$, $c=2\sqrt{29}$ cm.
:::

**Variation: areas on a median.** A median halves the area. Triangles with the same height have areas in the ratio of their bases.

::: pyq 1-20190611-S2-M10 = 2 : 7
In $\triangle ABC$, $AD$ is a median and $P$ is a point on $AD$ such that $AP:PD=3:4$. Then $ar(\triangle BPD):ar(\triangle ABC)$ is equal to:
--
$ar(ABD)=\frac12ar(ABC)$. $ar(BPD)=\frac47ar(ABD)=\frac27ar(ABC)$.
:::

### [[geo-sub-polygons]]

::: f
For $n$ sides: sum of interior angles $=(n-2)180^\circ$; sum of exterior angles $=360^\circ$ always.

Regular polygon: exterior angle $=\dfrac{360^\circ}n$, interior $=180^\circ-\dfrac{360^\circ}n$. $\quad$ Diagonals $=\dfrac{n(n-3)}2$.
:::

::: pyq 2-20190911-M23 = 21
If each interior angle of a regular polygon is $\left(128\frac47\right)^\circ$, then what is the sum of the number of its diagonals and the number of its sides?
--
Exterior angle $=51\frac37=\frac{360}7$, so $n=7$. Diagonals $=\frac{7\times4}2=14$. Sum $=21$.
:::

::: pyq 2-20230306-M12 = 119
Find the number of diagonals of a regular polygon, sum of whose interior angles is $2700^\circ$.
--
$n-2=15$, $n=17$. Diagonals $=\frac{17\times14}2=119$.
:::

In a quadrilateral, the bisectors of $\angle A$ and $\angle B$ meet at an angle of $\frac12(C+D)$.

::: fast
Always go through the **exterior** angle. It turns the question into $\frac{360}n$.
:::

### [[geo-sub-chord-distance]]

{{FIG chord_distance "Half the chord, the distance and the radius form a right triangle"}}

::: f
$$\left(\frac{\text{chord}}2\right)^2+d^2=r^2$$
Two chords crossing at $P$ (inside or outside the circle): $PA\cdot PB=PC\cdot PD$
:::

::: pyq 1-20190606-S3-M05 = 16
In a circle with center $O$ and radius 10 cm, $PQ$ and $RS$ are two parallel chords of lengths $x$ cm and 12 cm, respectively, and both the chords are on the opposite side of $O$. If the distance between $PQ$ and $RS$ is 14 cm, the value of $x$ is:
--
$RS$: distance $\sqrt{100-36}=8$. So $PQ$ is at $14-8=6$. Half of it is $\sqrt{100-36}=8$. $x=16$.
:::

::: trap
Opposite sides of the centre: **add** the distances. Same side: **subtract** them.
:::

::: pyq 1-20230721-S3-M03 = 22 cm
Two chords $AB$ and $CD$ of a circle meet inside the circle at point $P$. If $AP=12$ cm, $AB=20$ cm and $CP=16$ cm, then $CD=$ ?
--
$PB=8$. $12\times8=16\times PD$, $PD=6$. $CD=22$ cm.
:::

::: pyq 1-20200304-S2-M03 = 14 cm
Two chords $AB$ and $CD$ of a circle are produced to intersect each other at a point $P$ outside the circle. If $AB=7$ cm, $BP=4.2$ cm and $PD=2.8$ cm, then the length of $CD$ is:
--
$PA=11.2$. $PC=\frac{11.2\times4.2}{2.8}=16.8$. $CD=16.8-2.8=14$ cm.
:::

### [[geo-sub-circle-angles]]

{{FIG centre_angle,cyclic_quad "Angle at the centre is double; opposite angles of a cyclic quadrilateral add to 180°"}}

::: pyq 2-20230307-M16 = $189^\circ$
$PQRS$ is a cyclic quadrilateral. If $\angle P$ is three times of $\angle R$ and $\angle S$ is four times of $\angle Q$, then the sum of $\angle S+\angle R$ will be:
--
$P+R=180$: $4R=180$, $R=45$. $S+Q=180$: $5Q=180$, $Q=36$, $S=144$. $S+R=189^\circ$.
:::

**Variation: a diameter is hidden.** It gives a $90^\circ$ angle.

::: pyq 1-20220420-S3-M16 = $113^\circ$
$PQRS$ is a cyclic quadrilateral and $PQ$ is a diameter of the circle. If $\angle RPQ=23^\circ$, then what is the measure of $\angle PSR$?
--
$\angle PRQ=90^\circ$, so $\angle PQR=67^\circ$. $\angle PSR=180-67=113^\circ$.
:::

**Variation: chords crossing inside.** The angle between them is **half the sum** of the two arcs' central angles. Outside, it is half the difference.

::: pyq 1-20200305-S1-M07 = $60^\circ$
Two chords $AB$ and $CD$ of a circle with centre $O$ intersect each other at $P$. If $\angle APC=95^\circ$ and $\angle AOD=110^\circ$, then $\angle BOC$ is:
--
$\angle APD=180-95=85^\circ=\frac12(\angle AOD+\angle BOC)$. $\angle BOC=170-110=60^\circ$.
:::

An exterior angle of a cyclic quadrilateral equals the interior opposite angle.

### [[geo-sub-tangent-secant]]

{{FIG tangent_secant "Tangent and secant from the same point"}}

::: f
$PT^2=PA\cdot PB$ (whole secant × outside part). $\quad$ Length of tangent $=\sqrt{d^2-r^2}$.

$\angle APB+\angle AOB=180^\circ$ for tangents $PA,PB$. $\quad$ $\angle OAB=\frac12\angle APB$.

Alternate segment: the angle between a tangent and a chord equals the angle in the opposite segment.

Quadrilateral around a circle: $AB+CD=BC+AD$.
:::

::: pyq 1-20190610-S2-M08 = 2.25 cm
From a point $P$ outside a circle, $PAB$ is a secant and $PT$ is a tangent to the circle, where $A$, $B$ and $T$ are points on the circle. If $PT=5$ cm, $PA=4$ cm and $AB=x$ cm, then $x$ is equal to:
--
$25=4\times PB$, $PB=6.25$. $x=6.25-4=2.25$ cm.
:::

::: pyq 1-20240917-S1-M21 = $140^\circ$
$AP$ and $AQ$ are two tangents drawn to a circle with center $O$ from an external point $A$. If $\angle PAQ=40^\circ$, then $\angle POQ$ is:
--
$180-40=140^\circ$.
:::

**Variation: a circle touching one side and two extended sides.** Each long tangent equals the semi-perimeter.

::: pyq 1-20210817-S1-M08 = 9
A $\triangle ABC$ has sides 5 cm, 6 cm and 7 cm. Side $BC$ of the triangle touches the circle, $AB$ when extended touches the circle at $P$ and $AC$ when extended touches the same circle at $Q$. Find the length (in cm) of $AQ$.
--
$AP=AQ$ and $AP+AQ=$ perimeter $=18$. $AQ=9$ cm.
:::

::: pyq 1-20200303-S2-M01 = 7 cm
Quadrilateral $ABCD$ circumscribed a circle. If $AB=8$ cm, $BC=7$ cm and $CD=6$ cm, then the length of $AD$ is:
--
$8+6=7+AD$, $AD=7$ cm.
:::

### [[geo-common-tangents]]

{{FIG common_tangents "Direct and transverse common tangents"}}

::: f
With radii $r_1,r_2$ and distance $d$ between centres:
$$\text{Direct}=\sqrt{d^2-(r_1-r_2)^2},\qquad \text{Transverse}=\sqrt{d^2-(r_1+r_2)^2}$$
Touching externally ($d=r_1+r_2$): direct $=2\sqrt{r_1r_2}$

| Position | Common tangents |
|:--|--:|
| apart, $d>r_1+r_2$ | 4 |
| touch externally | 3 |
| cross at two points | 2 |
| touch internally, $d=r_1-r_2$ | 1 |
| one inside the other | 0 |
:::

::: pyq 1-20221212-S3-M02 = 24 cm
If two circles of radii 18 cm and 8 cm touch externally, then the length of a direct common tangent is:
--
$2\sqrt{18\times8}=2\times12=24$ cm.
:::

::: pyq 1-20240910-S3-M15 = 8 cm
The radii of two circles are 5 cm and 10 cm and the distance between their centres is 17 cm. Find the length of the transverse common tangent.
--
$\sqrt{17^2-15^2}=8$ cm.
:::

**Variation: common chord.** The line of centres bisects it at right angles. When the common chord $AB$ is extended to meet a common tangent $PQ$ at $X$ (and the other tangent at $Y$), $X$ is the midpoint of $PQ$ and $PQ^2=XY^2-AB^2$.

::: pyq 1-20240919-S2-M09 = 4 cm
$PQ$ and $RS$ are common tangents to two circles intersecting at $A$ and $B$. $A$ and $B$, when produced on both the sides, meet the tangents $PQ$ and $RS$ at $X$ and $Y$, respectively. If $AB=3$ cm and $XY=5$ cm, then $PQ$ is:
--
$XA=1$, $XB=4$. $XP^2=XA\cdot XB=4$, so $XP=2$ and $PQ=4$ cm.
:::

**Variation: three equal circles touching each other.** Gap $=\left(\sqrt3-\frac\pi2\right)r^2$: an equilateral triangle of side $2r$ minus three $60^\circ$ sectors. For $r=10.5$ cm it is about $17.70$ cm².

%chk near((1.732-22/14)*10.5**2, 17.70, 0.01)

## Common mistakes

- Mixing $\frac{AD}{DB}$ with $\frac{AD}{AB}$.
- Forgetting to square the side ratio for areas, or to take the root when areas are given.
- Using $\angle BOC=2A$ when $O$ is the incentre.
- Taking a chord's full length instead of half in the right triangle.
- In $PA\cdot PB$, using the inside part $AB$ instead of the whole length $PB$.

## Revision sheet

| Fact | Result |
|:-----|:-------|
| Incentre, circumcentre, orthocentre | $90^\circ+\frac A2,\ 2A,\ 180^\circ-A$ |
| Centroid | $2:1$; $GD=\frac13$ median |
| Right triangle | $R=\frac c2,\ r=\frac{a+b-c}2$ |
| Similar triangles | area ratio $=k^2$ |
| Bisector | $BD:DC=AB:AC$ |
| Polygon | exterior $\frac{360}n$, diagonals $\frac{n(n-3)}2$ |
| Chord | $\left(\frac c2\right)^2+d^2=r^2$ |
| Crossing chords, secants | $PA\cdot PB=PC\cdot PD=PT^2$ |
| Tangents | direct $\sqrt{d^2-(r_1-r_2)^2}$, transverse $\sqrt{d^2-(r_1+r_2)^2}$ |

{{PRIORITY}}

::: recall
**Quick recall**

1. $\angle A=50^\circ$. Give the angle $BC$ makes at the incentre, circumcentre and orthocentre.
2. Sides 6, 8, 10. Find $R$ and $r$.
3. Two similar triangles have areas 49 and 81. Ratio of medians?
4. A chord 24 cm long is 5 cm from the centre. Radius?
5. How many common tangents have two circles that touch internally?

*Answers:* 1. $115^\circ,100^\circ,130^\circ$. 2. 5 and 2. 3. $7:9$. 4. 13 cm. 5. 1.
:::
