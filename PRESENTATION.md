# STAR Demo Script (3–5 Minutes)

## S — Situation (20–30 sec)
Students are told that buying a home is the next responsible step after graduation, but early-career wages have not kept up with housing prices and interest rates. This creates uncertainty about whether buying is realistic or financially risky.

## T — Task (10–15 sec)
Question answered: Can a student or recent graduate realistically afford a starter home without crossing safe debt limits?

Viewer outcome: The viewer should be able to change region, metro, income, home price, interest rate, and savings assumptions, then decide whether buying is realistic in that scenario.

## A — Action (60–90 sec)
### Key data transformation
- Built a pipeline that converts raw CSV into normalized processed JSON (`scripts/build-data.js` -> `data/processed.json`).
- Standardized fields (wages, prices, rates, taxes/insurance, rent, region, school cluster) for predictable rendering.

### Interaction choices (and why)
- Region filter + metro selector: supports segmentation by geography/school context.
- Income/price/rate sliders: lets viewers test scenario sensitivity.
- Savings-rate slider: translates affordability into timeline (years to 10% down payment).

### Major engineering decision
- Kept the app as a single-page static prototype with lightweight JS and computed outputs to stay critique-ready and easy to iterate.

## R — Result (60–90 sec)
### 1–2 headline numbers
- In the NJIT-area default scenario, estimated housing is about **63% of monthly income**.
- That is roughly **$1,683 above** the 30% affordability guideline.

### What changes when you interact
- Switching regions and metros changes affordability ranking and gap size.
- Raising income or savings rate improves feasibility, but high prices/rates can still keep ownership above the safe threshold.

### One limitation (honesty points)
- This prototype uses simplified assumptions (single down-payment target and estimated taxes/insurance/rent), so it does not model individual credit profile, debt obligations, or household composition.

## Final actionable takeaway
Before buying, a student should test a target metro and ensure projected housing is near or below 30% of monthly income, while confirming a realistic down-payment timeline based on their savings rate.
