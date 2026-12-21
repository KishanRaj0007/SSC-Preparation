# Time, Speed and Distance

{{HEAD}}

## What this chapter does

One relation, distance = speed × time, covers cars, trains, thieves and runners. Two extra ideas do most of the work: when distance is fixed, **speed and time are inverse**; when two things move, use their **relative speed**. {{REF boats-streams}} adds a river.

{{CONCEPTS}}

## Foundations

::: f
$$D=S\times T,\qquad 1\text{ km/h}=\frac5{18}\text{ m/s},\qquad 1\text{ m/s}=\frac{18}5\text{ km/h}$$
Same distance: $\dfrac{S_1}{S_2}=\dfrac{T_2}{T_1}$. $\quad$ Same time: $\dfrac{S_1}{S_2}=\dfrac{D_1}{D_2}$.
:::

**Why $\frac5{18}$.** $1$ km/h $=\frac{1000\text{ m}}{3600\text{ s}}=\frac5{18}$ m/s. Useful pairs: 18 km/h = 5 m/s, 36 = 10, 54 = 15, 72 = 20, 90 = 25, 108 = 30.

### Relative speed

::: f
Opposite directions: add the speeds. $\quad$ Same direction: subtract the speeds.
$$\text{Time to meet or catch}=\frac{\text{gap}}{\text{relative speed}}$$
:::

### Average speed

Average speed is **total distance ÷ total time**. It is not the average of the speeds.

::: f
Equal distances at $x$ and $y$: $\dfrac{2xy}{x+y}$. $\quad$ Equal distances at $x,y,z$: $\dfrac3{\frac1x+\frac1y+\frac1z}$. $\quad$ Equal times: $\dfrac{x+y}2$.
:::

## Problem patterns

### [[tsd-sub-basic]]

::: pyq 1-20250921-S3-M05 = 6 km/h
Manoj crosses a 500 m long street in 5 minutes. What is his speed in km per hour?
--
$0.5$ km in $\frac1{12}$ hour: $0.5\times12=6$ km/h.
:::

**Variation: two vehicles, times differ.** Difference of times over the same distance.

::: pyq 1-20221203-S1-M01 = 240 km
A car starts from point A towards point B, travelling at the speed of 20 km/h. $1\frac12$ hours later, another car starts from point A travelling at the speed of 30 km/h and reaches $2\frac12$ hours before the first car. Find the distance between A and B.
--
The second car takes $1\frac12+2\frac12=4$ hours less. $\frac d{20}-\frac d{30}=\frac d{60}=4$, so $d=240$ km.
:::

### [[tsd-sub-average-speed]]

::: pyq 1-20221209-S3-M13 = 57.6 km/h
A person covers a certain distance by bus at 45 km/h and immediately returns to the starting point by car at a speed of 80 km/h. What is his average speed during the whole journey?
--
$\frac{2\times45\times80}{125}=57.6$ km/h.
:::

::: pyq 1-20250926-S3-M09 = 45 km/h
A car covers three equal distances at speeds of 30 km/h, 45 km/h, and 90 km/h, respectively. What is the average speed of the car for the entire journey?
--
Take each part as 90 km: times 3, 2, 1 hours. $\frac{270}6=45$ km/h.
:::

**Variation: unequal parts.** Use total distance and total time.

::: pyq 1-20230714-S1-M04 = 63.46 km/h
As part of his journey, a person travels 120 km at 80 km/h, the next 100 km at 40 km/h, and comes back to the starting point at 75 km/h. The average speed of the person throughout the journey (approximately) is:
--
Return distance $=220$ km. Times: $1.5+2.5+2.933=6.933$ h. Total distance $=440$ km. Average $\approx63.46$ km/h.
:::

::: fast
For equal distances, take the distance as the LCM of the speeds. The average is always nearer to the **slower** speed.
:::

### [[tsd-sub-ratio-parts]]

**Method.** For two speeds and a known total distance and time, assume the whole journey at one speed and correct the difference, or use alligation (which gives the ratio of **times**).

::: pyq 1-20200309-S2-M17 = 10 km
Amit travelled a distance of 50 km in 9 hours. He travelled partly on foot at 5 km/h and partly by bicycle at 10 km/h. The distance travelled on the bicycle is:
--
All on foot: 45 km. Extra 5 km comes from cycling, which adds 5 km each hour. So 1 hour of cycling, 10 km.
:::

### [[tsd-sub-late-early]]

**Type 1: a fraction of the usual speed.** At $\frac ab$ of the usual speed, the time is $\frac ba$ of the usual time.

::: pyq 1-20190612-S3-M19 = 30
Walking at $\frac35$ of his usual speed, a person reaches his office 20 minutes later than the usual time. His usual time in minutes is:
--
Time becomes $\frac53$, which is $\frac23$ extra. $\frac23$ of the usual time is 20 minutes, so the usual time is 30 minutes.
:::

**Type 2: two speeds, late and early.** Add the two margins to get the difference of times.

::: f
$$d=\frac{S_1S_2}{S_2-S_1}\times(\text{difference of times})$$
:::

::: pyq 1-20250915-S3-M19 = 4 km
A student walks from his home to school at a speed of 4 km/h and reaches 15 minutes late. If he increases his speed to 6 km/h, he reaches 5 minutes early. What is the distance (in km) from his home to school?
--
Difference $=20$ minutes $=\frac13$ hour. $d=\frac{4\times6}2\times\frac13=4$ km.
:::

::: trap
Late and early: **add** the minutes. Late and less late: subtract them.
:::

### [[tsd-sub-stoppage]]

::: f
Minutes of stoppage per hour $=\dfrac{\text{speed without stops}-\text{speed with stops}}{\text{speed without stops}}\times60$
:::

**Why.** In one hour the train loses $(u-v)$ km, and it would have taken $\frac{u-v}u$ hour to cover it.

::: pyq 1-20190610-S3-M11 = 12
A train without stoppage travels with an average speed of 70 km/h, and with stoppage, it travels with the average speed of 56 km/h. How many minutes does the train stop on an average per hour?
--
$\frac{14}{70}\times60=12$ minutes.
:::

**Variation: fixed rests.** There is no rest after the last stretch.

::: pyq 1-20230720-S4-M08 = 180 minutes
Ram rides at the rate of 36 km/h but stops for five minutes to take a drink at the end of every 10 km. Find the time that Ram will take to cover a distance of 84 km.
--
Riding: $\frac{84}{36}$ h $=140$ minutes. Stops at 10, 20, …, 80 km: 8 stops, 40 minutes. Total 180 minutes.
:::

### [[tsd-sub-meet-chase]]

**Chase.**

::: pyq 1-20230718-S2-M10 = 18
A policeman follows a thief who is 600 m ahead of the policeman. If the policeman and the thief run at speeds of 10 km/h and 8 km/h, respectively, in how much time (in minutes), will the policeman catch the thief?
--
Relative speed 2 km/h; gap 0.6 km. Time $=0.3$ h $=18$ minutes.
:::

**Meeting, with different start times.** Move the first one alone until the second starts.

::: pyq 1-20200309-S1-M07 = 4 hours
X and Y are two stations that are 280 km apart. A train starts at a certain time from X and travels towards Y at 60 km/h. After 2 hours, another train starts from Y and travels towards X at 20 km/h. After how many hours does the train leaving from X meet the train which left from Y?
--
First 2 hours: 120 km. Gap 160 km, relative speed 80 km/h: 2 hours. Total for the train from X: 4 hours.
:::

**Two conditions, same and opposite directions.**

::: pyq 1-20240910-S2-M09 = 60, 40
Places A and B are 20 km apart on the highway. A car starts from A and another from B at the same time. If the cars travel in the same direction at different speeds, they meet in one hour. If they travelled towards each other, they met in 12 minutes. What are the speeds (in km/h) of two cars?
--
Difference $=\frac{20}1=20$. Sum $=\frac{20}{1/5}=100$. Speeds 60 and 40.
:::

**After crossing each other.** If they take $t_1$ and $t_2$ to finish after meeting:

::: f
$$\frac{S_1}{S_2}=\sqrt{\frac{t_2}{t_1}},\qquad \text{time until they meet}=\sqrt{t_1t_2}$$
:::

::: pyq 1-20190606-S1-M05 = 19.2
A and B are travelling towards each other from the points P and Q respectively. After crossing each other, A and B take $6\frac18$ hours and 8 hours, respectively, to reach their destinations Q and P, respectively. If the speed of B is 16.8 km/h, then the speed (in km/hr) of A is:
--
$\frac{S_A}{S_B}=\sqrt{\frac8{49/8}}=\sqrt{\frac{64}{49}}=\frac87$. $S_A=16.8\times\frac87=19.2$ km/h.
:::

### [[tsd-sub-train-object]]

::: f
Passing a pole or a person standing: distance = length of train. $\quad$ Passing a platform, bridge or tunnel: distance = train + platform.

Passing a moving person: use relative speed; distance = length of train.
:::

::: pyq 2-20230307-M12 = 72 km/h
A goods train 350 m long passes through a tunnel of length 1250 m in 80 seconds. What is the speed of the train?
--
$\frac{350+1250}{80}=20$ m/s $=72$ km/h.
:::

**Variation: pole and platform times.** The extra time is spent on the platform length.

::: pyq 1-20200303-S1-M11 = 25.5 km/h
A train crosses a pole in 12 sec, and a bridge of length 170 m in 36 sec. Then the speed of the train is:
--
170 m takes the extra $36-12=24$ s. Speed $=\frac{170}{24}\times\frac{18}5=25.5$ km/h.
:::

**Variation: two people, two directions.**

::: pyq 1-20210823-S3-M25 = 6
A train running at 48 km/h crosses a man going with the speed of 12 km/h, in the same direction in 18 seconds and passes a woman coming from the opposite direction in 12 seconds. The speed (in km/h) of the woman is:
--
With the man: relative speed 36 km/h $=10$ m/s, so the train is 180 m long. With the woman: $\frac{180}{12}=15$ m/s $=54$ km/h. Her speed is $54-48=6$ km/h.
:::

### [[tsd-sub-train-train]]

Distance = sum of both lengths, whichever way they run. If a **person sitting** in one train is being passed, use only the other train's length.

::: pyq 1-20230718-S1-M13 = 86 s
Two trains P and Q of lengths 320 m and 540 m, respectively, are running in the same direction on parallel tracks at 108 km/h and 144 km/h, respectively. How much time will the trains take to cross each other completely?
--
Relative speed 36 km/h $=10$ m/s. Time $=\frac{860}{10}=86$ s.
:::

::: pyq 1-20200309-S2-M21 = 255 and 36
A train X travelling at 60 km/h overtakes another train Y, 225 m long, and completely passes it in 72 seconds. If the trains had been going in opposite directions, they would have passed each other in 18 seconds. The length (in m) of X and the speed (in km/h) of Y are, respectively:
--
Same total length, so $(60-y)\times72=(60+y)\times18$. $240-4y=60+y$, $y=36$. Total length $=24\times\frac5{18}\times72=480$ m. X $=480-225=255$ m.
:::

### [[tsd-sub-race]]

**Language of races.** "A beats B by 20 m": when A finishes, B is 20 m behind. "A gives B a start of 20 m": B begins 20 m ahead. "Dead heat": they finish together.

::: pyq 1-20221202-S3-M03 = 36 m
In a 100-m race, A beats B by 20 m and B beats C by 20 m. By how much distance does A beat C?
--
$A:B=100:80$, $B:C=100:80$. When A runs 100, C runs $100\times0.8\times0.8=64$. A beats C by 36 m.
:::

::: pyq 1-20230726-S4-M01 = 220 sec
In 1 km linear race, P beats Q by 120 metres or 30 sec. What is the time taken by P to cover the race?
--
Q takes 30 s for the last 120 m: 4 m/s. Q's full time is 250 s. P's time is $250-30=220$ s.
:::

**Circular track.** First meeting anywhere: $\dfrac{\text{length}}{\text{relative speed}}$. Meeting at the **starting point**: LCM of the times for one round.

::: pyq 1-20240909-S1-M18 = 140 s
In a circular race of 840 m, A and B start running in the same direction at the same time from the same point at the speeds of 6 m/s and 12 m/s, respectively. After how much time will they meet next?
--
Relative speed $=6$ m/s. $\frac{840}6=140$ s.
:::

::: pyq 1-20230714-S2-M01 = 15
In a race around a circular cycling track of 75 km, two cyclists are riding at a speed of 30 km/h and 25 km/h. After what time (in hours) will they meet at the point from where they started their journey?
--
Round times: 2.5 h and 3 h. $\text{LCM}(2.5,3)=15$ hours.
:::

## Common mistakes

- Averaging speeds for equal distances.
- Mixing km/h with metres and seconds.
- Forgetting the platform length, or adding a length for a pole.
- In races, subtracting distances directly: 20 m and 20 m do not make 40 m.

## Revision sheet

| Situation | Tool |
|:-----|:-------|
| km/h ↔ m/s | $\times\frac5{18}$, $\ \times\frac{18}5$ |
| Equal distances | $\frac{2xy}{x+y}$ |
| $\frac ab$ of usual speed | extra time $=\left(\frac ba-1\right)\times$ usual |
| Late and early | $d=\frac{S_1S_2}{S_2-S_1}\times\Delta t$ |
| Stops per hour | $\frac{u-v}u\times60$ |
| After crossing | $S_1:S_2=\sqrt{t_2}:\sqrt{t_1}$ |
| Train and platform | sum of lengths ÷ speed |
| Circular, at start | LCM of round times |

{{PRIORITY}}

::: recall
**Quick recall**

1. Convert 63 km/h to m/s.
2. Goes at 60 km/h, returns at 40 km/h. Average speed?
3. A 150 m train at 54 km/h crosses a pole in how many seconds?
4. At $\frac34$ of the usual speed he is 10 minutes late. Usual time?

*Answers:* 1. 17.5 m/s. 2. 48 km/h. 3. 10 s. 4. 30 minutes.
:::
