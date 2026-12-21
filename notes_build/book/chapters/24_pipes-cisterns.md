# Pipes and Cisterns

{{HEAD}}

## What this chapter does

A filling pipe is a worker. An emptying pipe is a worker who undoes the job, so its rate is **negative**. Everything else is {{REF time-work}}.

{{CONCEPTS}}

## Foundations

Let the tank hold LCM units. Give filling pipes $+$ rates and emptying pipes $-$ rates, then add.

::: f
$$\text{Time to fill}=\frac{\text{Capacity}}{\text{sum of rates}}\qquad\text{(filling }+,\ \text{emptying }-)$$
If a pipe fills in $a$ hours and a leak makes it take $b$ hours, the leak alone empties the full tank in $\dfrac{ab}{b-a}$ hours.
:::

If the sum of rates is negative, a full tank empties and an empty tank never fills.

## Problem patterns

### [[pipe-sub-together]]

::: pyq 1-20240913-S3-M10 = 20 minutes
Two pipes P and Q can fill a tank in 36 minutes and 45 minutes, respectively. If both pipes are opened together, the time taken to fill the tank is:
--
Capacity $=180$. Rates 5 and 4. Time $=\frac{180}9=20$ minutes.
:::

**Variation: speeds are compared.** Build the rate ratio.

::: pyq 1-20210824-S3-M14 = 34
A tank is filled in 4 hours by three pipes A, B and C. The pipe C is $1\frac12$ times as fast as B and B is 3 times as fast as A. How many hours will pipe A alone take to fill the tank?
--
A 1, B 3, C 4.5 units an hour: total 8.5. Capacity $=8.5\times4=34$. A alone takes 34 hours.
:::

### [[pipe-sub-leak]]

::: pyq 1-20240911-S2-M03 = 24 hours
Pipe A usually fills a tank in 6 hours. But due to a leak at the bottom of the tank, it takes extra 2 hours to fill the tank. If the tank is full, then how much time will it take to get emptied due to the leak?
--
Capacity 24. A fills 4 an hour; with the leak, 3 an hour. The leak removes 1 an hour: 24 hours.
:::

**Variation: pipes opened at different clock times.**

::: pyq 1-20240910-S3-M13 = 3 p.m.
Pipes P and Q can completely fill a water tank in 10 hours and 15 hours, respectively. A pipe R can empty a tank filled completely with water in 12 hours. Initially, the tank is empty and only pipes P and Q are opened at 6 a.m. and pipe R is also opened at 9 a.m. By what time will the tank be completely filled?
--
Capacity 60. P 6, Q 4, R $-5$. By 9 a.m.: $3\times10=30$. After that, 5 an hour: 6 more hours. The tank is full at 3 p.m.
:::

**Variation: alternate opening with an emptying pipe.** Stop the cycles just before the end.

::: pyq 2-20250120-M02 = 47 hours
A tank when full can be emptied by an outlet pipe A in 5.6 hours, while an inlet pipe B can fill the same empty tank in 7 hours. If pipes A and B are turned on alternately for 1 hour each starting with pipe A when the tank is full, how long will it take to empty the tank?
--
Capacity 28. A $-5$, B $+4$. Each 2-hour cycle removes 1 unit. After 23 cycles (46 hours), 5 units remain. A removes all 5 in the next hour. Total 47 hours.
:::

::: trap
Do not write $28$ cycles $=56$ hours. Near the end, one pipe can finish the job before the other gets its turn. Leave out the last working hour, count cycles, then finish.
:::

### [[pipe-sub-sequence]]

::: pyq 1-20240919-S3-M10 = 15 hours
Two inlet pipes, P1 and P2, can fill a cistern in 20 hours and 30 hours, respectively. They were opened at the same time, but pipe P1 had to be closed 5 hours before the cistern was full. How many hours in total did it take for the two pipes to fill the cistern?
--
Capacity 60; rates 3 and 2. If P1 had stayed, it would have added 15 more: $\frac{60+15}5=15$ hours.
:::

**Variation: when should a pipe be closed?** The pipe that runs all the time does a known share; the other does the rest.

::: pyq 1-20240912-S2-M10 = 22
Two pipes A and B can fill a tank in 48 minutes and 66 minutes, respectively. If both the pipes are opened simultaneously, then after how many minutes should pipe B be closed so that the tank gets filled in 32 minutes?
--
A works 32 minutes and fills $\frac{32}{48}=\frac23$. B must fill $\frac13$, which takes $\frac{66}3=22$ minutes.
:::

**Variation: the rates change midway.**

::: pyq 1-20250917-S1-M05 = 4 min
Pipe A is capable of filling a tank in 16 minutes while Pipe B can fill the same tank in 24 minutes. Both pipes are opened together, but after 4 minutes, the rate of Pipe A doubles and the rate of Pipe B becomes half of its original. How many more minutes will it take to fill the tank completely?
--
Capacity 48; A 3, B 2. In 4 minutes: 20. Remaining 28. New rates $6+1=7$. Time $=4$ minutes.
:::

**Pipes of different diameter.** Water flow varies as the **square** of the diameter. Diameters 2, 3, 4 give rates $4:9:16$.

## Common mistakes

- Adding the rate of an emptying pipe.
- In alternate-hour questions, counting full cycles past the finish.
- Reading "extra 2 hours" as the total time with the leak.

## Revision sheet

| Situation | Tool |
|:----|:-------|
| All open | capacity ÷ sum of signed rates |
| Leak | $\frac{ab}{b-a}$ |
| Closed $x$ early | add rate × $x$ to the capacity |
| Runs throughout | find its share first |
| Diameters | rate $\propto d^2$ |

{{PRIORITY}}

::: recall
**Quick recall**

1. Fills in 6 h, empties in 9 h. Both open: time to fill?
2. A pipe fills in 8 h but takes 10 h with a leak. The leak empties the tank in?

*Answers:* 1. 18 hours. 2. 40 hours.
:::
