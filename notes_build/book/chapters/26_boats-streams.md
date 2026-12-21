# Boats and Streams

{{HEAD}}

## What this chapter does

A river helps a boat going down and slows it going up. Find the two effective speeds and the rest is {{REF time-speed-distance}}. The same method works for swimmers, escalators and aeroplanes in wind.

{{CONCEPTS}}

## Foundations

Let $x$ be the speed of the boat in still water and $y$ the speed of the stream.

::: f
$$\text{Downstream } D=x+y,\qquad \text{Upstream } U=x-y$$
$$x=\frac{D+U}2,\qquad y=\frac{D-U}2$$
:::

{{FIG boats "Downstream the stream is added; upstream it is subtracted"}}

**Why the halves.** Adding $D$ and $U$ cancels the stream and leaves $2x$. Subtracting cancels the boat and leaves $2y$.

::: f
If the same distance takes $t_u$ upstream and $t_d$ downstream: $\dfrac xy=\dfrac{t_u+t_d}{t_u-t_d}$

Round trip of $d$ km each way: $T=\dfrac d{x+y}+\dfrac d{x-y}=\dfrac{2dx}{x^2-y^2}$
:::

## Problem patterns

### [[boat-sub-speeds]]

::: pyq 2-20230303-M01 = 11.25
A boat covers 35 km downstream in 2 h and covers the same distance upstream in 7 h. Find the speed (in km/h) of the boat in still water.
--
$D=17.5$, $U=5$. $x=\frac{22.5}2=11.25$ km/h.
:::

**Variation: two mixed journeys.** Let $\frac1U=p$ and $\frac1D=q$, or look for round speeds that fit.

::: pyq 1-20230724-S4-M14 = 6
Dharmendra can row 80 km upstream and 110 km downstream in 13 hours. Also, he can row 60 km upstream and 88 km downstream in 10 hours. What is the speed (in km/h) of the current?
--
$80p+110q=13$ and $60p+88q=10$. Multiply the first by 3 and the second by 4: $240p+330q=39$ and $240p+352q=40$. So $22q=1$, $D=22$. Then $80p=13-5=8$, $U=10$.

Current $=\frac{22-10}2=6$ km/h.
:::

### [[boat-sub-time-ratio]]

::: pyq 1-20230725-S3-M15 = 17 : 3
A boat running upstream takes 10 hours to cover a certain distance, while it takes 7 hours to cover the same distance running downstream. What is the ratio between the speed of the boat and that of the water current, respectively?
--
$\frac xy=\frac{10+7}{10-7}=\frac{17}3$.
:::

::: fast
"Takes thrice as long upstream" gives $x:y=(3+1):(3-1)=2:1$. "Takes twice as long" gives $3:1$.
:::

### [[boat-sub-round-trip]]

::: pyq 2-20190912-M03 = $11\frac14$
The speed of a boat in still water is 18 km/h and the speed of the current is 6 km/h. In how much time (in hours) will the boat travel a distance of 90 km upstream and the same distance downstream?
--
$\frac{90}{12}+\frac{90}{24}=7.5+3.75=11\frac14$ hours.
:::

**Variation: distances covered in equal times.** They give the ratio of speeds.

::: pyq 1-20221207-S2-M22 = 1 km/h
A man rows to a place 48 km distant and comes back in 14 hours. He finds that he can row 4 km with the stream in the same time as 3 km against the stream. The speed of the stream is:
--
$D:U=4:3$. Let $D=4k$, $U=3k$: $\frac{48}{4k}+\frac{48}{3k}=\frac{28}k=14$, so $k=2$. $D=8$, $U=6$. Stream $=1$ km/h.
:::

**Variation: find the stream from the total time.**

::: pyq 1-20210824-S3-M18 = 5
The speed of a motorboat in still water is 20 km/h. It travels 150 km downstream and then returns to the starting point. If the round trip takes a total of 16 hours, what is the speed (in km/h) of the flow of river?
--
$\frac{2\times150\times20}{400-y^2}=16$. $400-y^2=375$, $y=5$.
:::

## Common mistakes

- Taking the average of $D$ and $U$ as the average speed of the round trip. That average is the still-water speed; the average speed is $\frac{x^2-y^2}x$.
- Mixing up "speed of the current" with "speed downstream".
- Using $t_d-t_u$ with the wrong sign. Upstream always takes longer.

## Revision sheet

| Need | Use |
|:----|:-----|
| Still water, stream | $\frac{D+U}2$, $\ \frac{D-U}2$ |
| Time ratio | $\frac xy=\frac{t_u+t_d}{t_u-t_d}$ |
| Round trip | $\frac{2dx}{x^2-y^2}$ |
| Equal-time distances | $D:U$ directly |

{{PRIORITY}}

::: recall
**Quick recall**

1. Downstream 15 km/h, upstream 9 km/h. Boat and stream?
2. Upstream takes twice as long. $x:y$?

*Answers:* 1. 12 and 3 km/h. 2. $3:1$.
:::
