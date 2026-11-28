# makefun-black-friday-deals

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/yangyunwei123/makefun-black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/yangyunwei123/makefun-black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**PriceChecked** — a Black Friday deal finder with 28 deals that were each opened on their own product page at Walmart, Best Buy or Target and read directly on Sat Nov 28, 2026 (12:03–12:20 CST, UTC+8). Every deal shows its sale price, the usual price the store itself displayed, the discount, an honest “is it really a deal” verdict with the reason (including cross-store comparisons for the same product), and when and where its price was checked. Search plus filters by category, store and discount, and sorting by discount, saving or price, all run locally from the site's own files — no build step, no network request. Amazon is deliberately absent: its site refused our browser access, so no Amazon price could be read and none is listed.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
# hand-in build (what the grader runs):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards
