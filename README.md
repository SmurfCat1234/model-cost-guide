# Compare AI models and plans

[Open the comparison tool](https://smurfcat1234.github.io/model-cost-guide/) · December 21, 2026 snapshot · USD

## Reading the results

[Key findings](https://smurfcat1234.github.io/model-cost-guide/#findings) change with the benchmark. [Context and caching](https://smurfcat1234.github.io/model-cost-guide/#context) explains why a coding session can summarize files before reaching the API limit. [How to choose](https://smurfcat1234.github.io/model-cost-guide/#strategy) offers editorial suggestions by goal, separate from measured scores.

The [Claude holiday allowance](https://smurfcat1234.github.io/model-cost-guide/#holiday) temporarily changes included usage. Keep promotion-period measurements separate from normal weeks. The API calculator prices one request at a time, including the rate change above 272,000 input tokens for GPT-6.2 Sol and GPT-6.3 Astra.

## Tools

- [Models](https://smurfcat1234.github.io/model-cost-guide/#compare) — Compare scores at the same effort, pick two configurations, or set a maximum average task cost.
- [Plans and budget](https://smurfcat1234.github.io/model-cost-guide/#plans) — Combine individual subscriptions across eight providers. Each provider links to its own terms. Some offers have regional restrictions.
- [Usage](https://smurfcat1234.github.io/model-cost-guide/#usage) — Filter 54 third-party measurements by tier and effort. Adjust a personal meter change during Claude’s holiday promotion.
- [API prices](https://smurfcat1234.github.io/model-cost-guide/#api) — Estimate token charges separately from subscriptions.

## Compare sources

The [launch chart data](benchmarks.csv) include 111 score and cost pairs across three benchmarks. The [Cognition data](frontier.csv) include 163 FrontierCode 2.0 Main rows for 40 models. These views overlap. Cognition and Anthropic calculate costs differently. Some models have no Medium setting in the results. Use the [40-model view by highest score](https://smurfcat1234.github.io/model-cost-guide/?test=frontier&view=peak#compare) to see every model.

The current DeepSeek API rate card lists Flash 1214. The leaderboard evaluated Flash 1017. OpenCode request estimates and GLM plan credits have different units. We do not convert them to scores, hours or quotas.

## Try a comparison

- [Opus 5.6 Medium vs. Sol High](https://smurfcat1234.github.io/model-cost-guide/?test=code&view=pair&a=Opus+5.6&ea=Medium&b=GPT-6.2+Sol&eb=High#compare)
- [Sonnet 5.6 vs. Sol, both on High](https://smurfcat1234.github.io/model-cost-guide/?test=code&view=pair&a=Sonnet+5.6&ea=High&b=GPT-6.2+Sol&eb=High#compare)
- [All five Opus 5.6 efforts](https://smurfcat1234.github.io/model-cost-guide/?test=code&view=model&a=Opus+5.6#compare)
- [General intelligence at Xhigh](https://smurfcat1234.github.io/model-cost-guide/?test=general&view=effort&effort=Xhigh#compare)
- [Materials science at Max](https://smurfcat1234.github.io/model-cost-guide/?test=materials&view=effort&effort=Max#compare)

## Estimate what a plan can handle

[Compare subscription readings](https://smurfcat1234.github.io/model-cost-guide/#usage) or [adjust your own meter change](https://smurfcat1234.github.io/model-cost-guide/#adjust). The Claude holiday offer runs from Dec 21, 2026 at 11 am to Jan 3, 2027 at 4 pm Pacific time for eligible users. Double only the new usage delta during confirmed half-rate metering. Exclude resets, mixed-rate periods and other concurrent work. The one-time reset expires Dec 24 at 11:59 pm Pacific.

## Data and reproducibility

- [Anthropic announcement](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) and [system card, sections 8.3, 8.4, 8.5 and 8.20](https://assets.claude.com/7996e9381a207d0a7254bfc3aa6d8a39cb4f5fa9.pdf#page=221) supply the displayed score and price pairs. Cost changes use rounded chart labels. The CSV has 43 coding, 43 general and 25 materials observations.
- [Cognition](https://cognition.com/blog/frontier-code-2.0) and [Artificial Analysis](https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1) explain the scoring methods.
- [AI Coding Daily](https://aicodingdaily.com/subscription-usage) reports meter changes for 20 prompts. Runs took place on different dates. The table is a historical snapshot. No subscription experiments were conducted by this site.
- [Holiday rules](https://support.claude.com/en/articles/19096155) and [Codex pricing](https://learn.chatgpt.com/docs/pricing) explain limits. See the [source list](https://smurfcat1234.github.io/model-cost-guide/#sources) for more.

Open `index.html` in a browser. No build, API key or external libraries are required. Shared comparison URLs include only benchmark settings. The theme preference is saved locally. Calculator entries stay in the browser.

For a new measurement, please report the plan, date, effort, speed, task, pass criteria, retries, duration, both meter deltas and promotion status. Remove private code, personal information, credentials and account identifiers before sharing.

## Stars and optional analytics

The public site displays the repository’s star count from GitHub. Selecting **Star on GitHub** opens the project. A signed-in reader can choose Star there. A failed count request leaves the link available. No public write token is used.

Website analytics are disabled when `goatCode` is empty in [engagement.js](engagement.js). To enable them, create a private [GoatCounter](https://www.goatcounter.com/signup) dashboard. In `engagement.js` set `goatCode` to just the public subdomain, for example `example` for `example.goatcounter.com`. Never put credentials in this repository. Publish and verify a production page load in that dashboard.

When enabled, the site sends one [page view](https://www.goatcounter.com/help/pixel) per document load, skipping local previews, automated browser tests, Do Not Track and Global Privacy Control. Internal section switches do not add views. The request uses a fixed page path and title and, when available, the external referring origin. It omits incoming query parameters, calculator values and referrer paths. Referrer data only describes some visits. It cannot identify every link to the site or name individual visitors. See [GoatCounter privacy](https://www.goatcounter.com/help/privacy) for processing of network metadata.

## Data updates

Use **Bars** to compare values or [**Plot**](https://smurfcat1234.github.io/model-cost-guide/?chart=plot#compare) to explore score versus cost. The plot uses linear axes. The selection menu reaches overlapping points. Shared links preserve the view and filters.

The date on each dataset refers to its snapshot. A scheduled check can leave the site unchanged. This site does not stream live prices.

- Check vendor documentation for current policies and prices. Keep historical benchmarks at their original rates. Attribute each new dataset to a dated, public source.
- Check AI Coding Daily and community reports for controlled usage tests. A Reddit post is a lead. Require independent verification before adding community data to a comparison.
- Keep the December 19 usage snapshot separate. Add a distinct cohort for a new test protocol. Match the task, plan, effort, version, speed and repeat count. Record duration, both allowance changes, test date and promotion status. Separate rounded readings and missing limits. Exclude resets, holiday boosts and unknown conditions from standard usage comparisons.
- Before publishing, run `node check-data.cjs` and `git diff --check`. The script checks the two CSV exports against chart inputs, validates the chart range and checks meter formats and duplicates. It cannot verify original sources. Review changes against the linked sources, exercise affected views in a browser and check the deployed files.
