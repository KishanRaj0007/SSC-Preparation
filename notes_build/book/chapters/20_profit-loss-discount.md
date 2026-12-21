# Profit, Loss and Discount

{{HEAD}}

## What this chapter does

This is one of the largest chapters in your bank. Every question moves between three prices: what the seller **paid** (CP), what he **wrote** on the label (MP) and what he **received** (SP). Learn to travel between them with multiplying factors from {{REF percentage}} and the long formulas become unnecessary.

{{CONCEPTS}}

## Foundations

### The three prices

{{FIG price_ladder "Moving between cost, marked and selling price"}}

::: f
$$\text{Profit}=SP-CP,\qquad \text{Profit \%}=\frac{SP-CP}{CP}\times100,\qquad \text{Discount \%}=\frac{MP-SP}{MP}\times100$$
$$SP=CP\left(1+\frac{p}{100}\right)=MP\left(1-\frac d{100}\right)$$
:::

- Profit and loss percentages are taken on **cost price**, unless the question says otherwise.
- Discount percentages are always taken on **marked price**.
- Extra costs such as repairs and transport are added to the cost price.

### The bridge between MP and CP

Both expressions for SP are equal, so

::: f
$$\frac{MP}{CP}=\frac{100+p}{100-d}$$
Here $p$ is the profit % (negative for a loss) and $d$ is the discount %.
:::

This one line solves most of {{REF pl-sub-mp-discount-profit}}, the most asked pattern in the chapter.

## Problem patterns

### [[pl-sub-basic]]

**Method.** Find two of CP, SP and profit; get the third.

::: pyq 1-20221208-S3-M07 = 5%
Mohit purchased a table for Rs. 1,260 and due to some scratches on its top, he sold it for Rs. 1,197. What is his loss percent?
--
Loss $=63$. Loss % $=\frac{63}{1260}\times100=5\%$.
:::

**Variation: gain on one price compared with loss on another.** Let CP be $c$ and equate.

::: pyq 1-20230727-S1-M25 = Rs. 1,735
On selling a painting at Rs. 1,498, the gain is 25% more than the loss incurred on selling it at Rs.1,300. In order to gain 25%, the selling price will be:
--
$1498-c=1.25(c-1300)$. So $2.25c=1498+1625=3123$ and $c=1388$. SP for 25% gain $=1.25\times1388=1735$.
:::

::: fast
If the gain at one price **equals** the loss at another, CP is the average of the two prices.
:::

### [[pl-sub-cp-sp-count]]

**Idea.** "CP of $x$ articles = SP of $y$ articles" gives $\frac{SP}{CP}=\frac xy$ for one article.

::: pyq 1-20230727-S3-M13 = $16\frac23\%$
If the cost price of 28 oranges is equal to selling price of 24 oranges, then the profit percentage is:
--
$\frac{SP}{CP}=\frac{28}{24}=\frac76$. Profit $=\frac16=16\frac23\%$.
:::

**Variation: "gains the SP of 5 articles by selling 20".** Then SP of 20 − CP of 20 = SP of 5, so CP of 20 = SP of 15.

**Variation: buying and selling at so many per rupee.** Compare the price of one article, or keep money constant.

::: pyq 1-20200305-S2-M05 = 36
Reema sold 48 articles for Rs. 2,160 and suffered a loss of 10%. How many articles should she sell for Rs. 2,016 to earn a profit of 12%?
--
SP of one $=45$, which is 90% of CP, so CP $=50$. New SP $=56$. Number $=\frac{2016}{56}=36$.
:::

::: trap
Selling **fewer** articles for the same money is a profit. For toffees bought at 3 per rupee, a 50% gain means selling 2 per rupee, not 4.5.
:::

### [[pl-sub-sp-change]]

**Recognise it.** "Had he sold it for ₹… more, he would have gained …". **Method:** the difference of percentages of CP equals the difference in rupees.

::: f
$$CP=\frac{\text{Difference in SP}}{\text{Difference in profit \%}}\times100\qquad(\text{loss counts as negative})$$
:::

::: pyq 1-20190604-S1-M17 = Rs. 140.25
A person sold an article at a loss of 15%. Had he sold it for Rs. 30.60 more, he would have gained 9%. To gain 10%, he should have sold it for:
--
From $-15\%$ to $+9\%$ is 24% of CP $=30.60$. CP $=127.50$. For 10% gain: $1.1\times127.50=140.25$.
:::

**Variation: profit on selling price.** Take SP as 100 or use fractions. A profit of 30% on CP is $\frac{30}{130}=23.1\%$ of SP.

**Variation: CP and SP both change.** Let CP be 100, write both transactions, and compare. For example, if he had bought at 10% less and sold for ₹$x$ more, the new CP is 90.

### [[pl-sub-two-articles]]

**Equal selling prices, profit $x\%$ on one and loss $x\%$ on the other** always gives a **loss** of $\frac{x^2}{100}\%$.

::: pyq 1-20221209-S4-M18 = Rs.720 loss
A man sells two cows for Rs.15,640 each, gaining 15% on one and losing 15% on the other. Find his total gain or loss.
--
Loss $=\frac{15^2}{100}=2.25\%$. Total SP $=31280$ is $97.75\%$ of total CP. Total CP $=32000$. Loss $=720$.
:::

**Why.** The article sold at a loss had the higher cost, so the loss is on a bigger base.

**Variation: different cost prices.** Work with actual or assumed costs.

::: pyq 1-20220418-S2-M20 = 810
The cost prices of two articles A and B are in the ratio 4 : 5. While selling these articles, the shopkeeper gains 10% on article A and 20% profit on article B, and the difference in their selling prices is ₹480. Find 30% of the total cost price (in ₹) of both the articles.
--
Costs $4k,5k$. SPs $4.4k$ and $6k$. Difference $1.6k=480$, $k=300$. Total cost $=2700$. 30% of it is 810.
:::

**Variation: part of the stock spoils.** Take 100 units bought at ₹1.

::: pyq 1-20210823-S1-M19 = Loss, 10.4%
A fruit merchant bought some bananas. One fifth of them got rotten and were thrown away. He sold two-fifth of the remaining bananas with him at 15% profit and the rest remaining bananas at 10% profit. Find his overall loss or profit percent?
--
100 bananas for ₹100. 80 remain: 32 sold at 1.15 and 48 at 1.10. Income $=36.8+52.8=89.6$. Loss 10.4%.
:::

::: trap
For equal **cost** prices with $+x\%$ and $-x\%$, there is no profit or loss. The $\frac{x^2}{100}$ rule is only for equal **selling** prices.
:::

### [[pl-chain]]

**Idea.** The buyer's cost is the seller's selling price, so the factors multiply along the chain.

::: pyq 1-20200306-S2-M19 = Rs. 6,000
A manufacturer sells cooking gas stoves to shopkeepers at 10% profit, and in turn, they sell the cooking gas stoves to the customer to earn a 15% profit. If a customer gets a cooking gas stove for Rs. 7,590, then what is the manufacturing cost?
--
$C\times1.1\times1.15=7590$. $C=\frac{7590}{1.265}=6000$.
:::

::: pyq 1-20221202-S3-M16 = 10%
The price of some wooden furniture increases by 65% when it passes through three hands. If the first and second sellers made a profit of 20% and 25%, respectively, then find the profit percentage of the third seller.
--
$1.2\times1.25=1.5$. Third factor $=\frac{1.65}{1.5}=1.1$, a 10% profit.
:::

### [[pl-sub-dishonest]]

**Idea.** If he gives 900 g and charges for 1000 g, his cost is for 900 g. The false weight alone gives the factor $\frac{1000}{900}$.

::: f
$$1+\frac{\text{gain \%}}{100}=\frac{\text{claimed weight}}{\text{true weight given}}\times(\text{price factor})$$
:::

::: pyq 1-20250912-S3-M13 = 18.75%
A fruit seller sells apples at a loss of 5% on the cost price but uses a weight that is 20% less than the actual weight. Find his total profit percentage.
--
$\frac1{0.8}\times0.95=1.1875$. Profit 18.75%.
:::

**Variation: find the weight used.**

::: pyq 1-20230720-S2-M08 = 950 gm
A seller professes to sell his fruits at cost price but still gains $5\frac5{19}\%$. How much does he give for 1 kg?
--
$5\frac5{19}\%=\frac{100}{19}\%=\frac1{19}$. So $\frac{1000}w=\frac{20}{19}$ and $w=950$ g.
:::

If he cheats while buying as well, multiply by that factor too: taking 1100 g for 1000 g and giving 900 g for 1000 g gives $\frac{1100}{900}$.

### [[pl-sub-discount-only]]

::: pyq 1-20221205-S4-M03 = 24.44%
A cap having marked price ₹90 is sold for ₹68. What is the percent rate of discount (correct up to two decimal places)?
--
Discount $=22$. $\frac{22}{90}\times100=24.44\%$.
:::

::: fast
If an article is bought at a discount and only the paid price is known, divide: MP $=\frac{\text{price paid}}{1-\frac d{100}}$.
:::

::: pyq 2-20230302-M04 = 1,56,250
A bike is sold for ₹87,500 by allowing a discount of 44% on its marked price. The marked price (in ₹) of the bike is
--
SP is 56% of MP. MP $=\frac{87500}{0.56}=156250$.
:::

**Variation: the price is raised first.** The "actual" discount compares the last price with the original one.

::: pyq 1-20240926-S1-M14 = 11.44
A person first increases the price of a commodity by 8% and then he announces a discount of 18%. The actual discount (in%) on the original price is:
--
$1.08\times0.82=0.8856$. The price is $11.44\%$ below the original.
:::

### [[pl-sub-successive-discount]]

::: f
Two discounts $a\%$ and $b\%$ equal one discount of $\left(a+b-\dfrac{ab}{100}\right)\%$. For three, multiply the remaining fractions.
:::

::: pyq 1-20230714-S4-M08 = 49%
Three successive discounts of 15%, 20% and 25% are given. What will be the net discount in percentage?
--
$0.85\times0.80\times0.75=0.51$. The customer pays 51%, so the discount is 49%.
:::

::: pyq 1-20190611-S1-M07 = Rs. 860
An article is sold for Rs. 657.90 after successive discounts of 15% and 10%. What is the marked price of the article?
--
$0.85\times0.9=0.765$. MP $=\frac{657.90}{0.765}=860$.
:::

**Variation: which offer is better?** Compare the products. For a fixed sum of discounts, the **more unequal** pair is worth less in "$ab$" and gives the bigger total discount: 30% and 10% (net 37%) beats 20% and 20% (net 36%).

%chk 30+10-3 == 37 and 20+20-4 == 36

::: trap
The order of discounts does not matter, but they never simply add. 20% and 10% make 28%, not 30%.
:::

### [[pl-sub-mp-discount-profit]]

The most asked pattern of this chapter. Use CP = 100 and walk up to MP and down to SP.

::: pyq 1-20200307-S3-M15 = 20%
A trader marks his goods at 60% above the cost price and allows a discount of 25%. What is his gain percent?
--
$1.6\times0.75=1.2$. Gain 20%.
:::

**Variation: find the marked price.** Use the bridge.

::: pyq 1-20221213-S4-M24 = Rs. 708
A shopkeeper allows a discount of 12% to his customers and still gains 18%. Find the marked price of an article which costs Rs. 528 to the shopkeeper. (Answer to the nearest rupees)
--
$\frac{MP}{528}=\frac{118}{88}$. MP $=528\times\frac{118}{88}=6\times118=708$.
:::

**Variation: find the discount.**

::: pyq 1-20200305-S2-M01 = 26.4%
The marked price of an item is 25% above its cost price. A shopkeeper sells it, allowing a discount of $x\%$ on the marked price. If he incurs a loss of 8%, then the value of $x$ is:
--
CP 100, MP 125, SP 92. Discount $=\frac{33}{125}=26.4\%$.
:::

**Variation: the gain in rupees is given.**

::: pyq 1-20220420-S1-M03 = 184.80
A shopkeeper allows a 28% discount on the marked price of an article and still makes a profit of 20%. If he gains ₹30.80 on the sale of one article, then what is the selling price (in ₹) of the article?
--
$20\%$ of CP $=30.80$, so CP $=154$. SP $=154+30.80=184.80$. The discount is not needed.
:::

**Variation: repairs added.**

::: pyq 1-20221201-S4-M18 = ₹607.2
A dealer buys an old cooler listed at ₹650 and gets successive discounts of 20% and 10%. He spends ₹38 on its repairs and sells it at a profit of 20%. Find the selling price of the cooler.
--
Paid $=650\times0.72=468$. Cost with repairs $=506$. SP $=1.2\times506=607.2$.
:::

### [[pl-sub-free-offers]]

**Idea.** "Buy $x$ get $y$ free" is a discount of $\dfrac y{x+y}$, because the customer takes $x+y$ and pays for $x$.

::: pyq 2-20250120-M25 = 16.67%
Murlidhar, the owner of a grocery store, offers a discount scheme 'buy 5 water bottles get 1 for free' to his customers. What is the effective percentage discount offered by Murlidhar? (correct up to two decimal places)
--
$\frac1{5+1}=\frac16=16.67\%$.
:::

**Variation: a cash rebate after the discount.**

::: pyq 1-20250922-S2-M13 = Rs. 3000
An electronics dealer marks an item 60% above cost and offers a festival discount of 25%, plus a cashback of Rs. 300 on the final selling price. If he still makes a 10% profit, what is the cost price?
--
$1.6\times0.75=1.2$. So $1.2C-300=1.1C$, giving $0.1C=300$ and $C=3000$.
:::

## Common mistakes

- Taking discount on CP, or profit on MP.
- Using "$\frac1{5}$" for "buy 5 get 1 free". The base is all 6 items.
- Adding a repair cost to the selling price instead of the cost price.
- Using the $\frac{x^2}{100}$ rule when cost prices, not selling prices, are equal.
- For false weights, dividing by 1000 instead of by the true weight given.

## Revision sheet

| Situation | Tool |
|:------|:--------|
| MP, CP, discount, profit | $\frac{MP}{CP}=\frac{100+p}{100-d}$ |
| CP of $x$ = SP of $y$ | profit $=\frac{x-y}y\times100$ |
| "₹… more" | CP = ₹ difference ÷ % difference |
| Equal SP, $\pm x\%$ | loss $\frac{x^2}{100}\%$ |
| Two discounts | $a+b-\frac{ab}{100}$ |
| False weight | claimed ÷ true |
| Buy $x$ get $y$ free | discount $\frac y{x+y}$ |
| Chain of sellers | multiply the factors |

{{PRIORITY}}

::: recall
**Quick recall**

1. Mark-up 40%, discount 20%. Profit?
2. SP of 12 = CP of 15. Profit?
3. Single discount equal to 20%, 10%?
4. Sells at cost price with an 800 g weight for 1 kg. Gain?

*Answers:* 1. 12%. 2. 25%. 3. 28%. 4. 25%.
:::
