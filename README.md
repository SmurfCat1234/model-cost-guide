# AI coding model comparison and API pricing calculator

**[Open the interactive comparison](https://smurfcat1234.github.io/model-cost-guide/)** · [API prices](https://smurfcat1234.github.io/model-cost-guide/#api) · [Subscription limits](https://smurfcat1234.github.io/model-cost-guide/#usage) · [Monthly budget](https://smurfcat1234.github.io/model-cost-guide/#plans)

Compare Claude Code, OpenAI Codex, Gemini in Google Antigravity and Grok Build. See how coding scores change with reasoning effort, estimate a request's token cost and check what your subscription includes.

### More benchmarks

Select **Benchmark** or open [AI Coding Daily](https://smurfcat1234.github.io/model-cost-guide/?test=daily#compare), [Terminal-Bench 4.1](https://smurfcat1234.github.io/model-cost-guide/?test=terminal#compare) or [Artificial Analysis releases](https://smurfcat1234.github.io/model-cost-guide/?test=releases#compare). Select a name to inspect other results. Each table keeps its own scale and cost unit. Use column headers to sort. CSV exports include every filtered row.

| Question | Try it |
| --- | --- |
| Which models score highest under $1 per coding attempt? | [Apply a $1 limit to FrontierCode 2.0](https://smurfcat1234.github.io/model-cost-guide/?test=frontier&view=limit&limit=1#compare) |
| Where does spending more stop helping? | [Compare Opus, Sonnet, GPT and Gemini at Medium effort](https://smurfcat1234.github.io/model-cost-guide/?test=frontier&view=effort&effort=Medium&model=Opus+5.6&model=Sonnet+5.6&model=GPT-6.2+Sol&model=Gemini+4+Neon#compare) and turn on **Efficient only**. |
| How much of a plan did the same 20 prompts use? | [Compare measured usage](https://smurfcat1234.github.io/model-cost-guide/#usage) separately from published allowances. |

**Last update** · December 24, 2026 · USD. Individual tests have their own dates. The site runs in your browser without a sign-in.

Use **Copy link** to share a comparison with its filters. Star this repository to find it again, browse the [change history](https://github.com/SmurfCat1234/model-cost-guide/commits/main/) or [report a price or quota change](https://github.com/SmurfCat1234/model-cost-guide/issues/new?template=data-update.md) with a dated public source.

## Reading the results

[Key findings](https://smurfcat1234.github.io/model-cost-guide/#findings) change with the benchmark. [Context and caching](https://smurfcat1234.github.io/model-cost-guide/#context) explains why a coding session can summarize files before reaching the API limit. [How to choose](https://smurfcat1234.github.io/model-cost-guide/#strategy) offers editorial suggestions by goal, separate from measured scores.

The [Claude holiday allowance](https://smurfcat1234.github.io/model-cost-guide/#holiday) temporarily changes included usage. Keep promotion-period measurements separate from normal weeks. The API calculator prices one request at a time, including the rate change above 272,000 input tokens for GPT-6.2 Sol and GPT-6.3 Astra.

## Tools

Select a column heading to sort, then select it again to reverse. Bars sorts the entire filtered set before showing the first ten. Copy link preserves the selected models, efficiency filter, chart and sort direction. Usage and API prices start in their original table order.

- [Models](https://smurfcat1234.github.io/model-cost-guide/#compare) — Search and select multiple models in ranking views. Try the [four-model comparison](https://smurfcat1234.github.io/model-cost-guide/?test=frontier&view=effort&effort=Medium&model=Opus+5.6&model=Sonnet+5.6&model=GPT-6.2+Sol&model=GPT-6.3+Astra&sort=value&dir=desc#compare). Points per dollar favors inexpensive attempts. Efficient only shows the Pareto frontier within the filtered results, keeping exact ties.
- [Plans and budget](https://smurfcat1234.github.io/model-cost-guide/#plans) — Combine individual subscriptions across 12 providers. Each provider links to its own terms. Some offers have regional restrictions.
- [Usage](https://smurfcat1234.github.io/model-cost-guide/#usage) — Filter 54 third-party measurements by provider, tier and effort, including [10 Gemini results](https://smurfcat1234.github.io/model-cost-guide/?provider=google#usage). A separate table covers all plan providers and legacy Cursor accounts. Adjust a personal meter change during Claude’s holiday promotion.
- [API prices](https://smurfcat1234.github.io/model-cost-guide/#api) — Compare 31 direct API rate rows across 10 providers. Model names link to published rates. Extra fees and cache writes are excluded.

## Sharing comparisons

Open **Select models** to compare any combination of models or versions. **Show all models** clears the selection and efficiency filter. **Efficient only** defaults to strict comparison across all providers. Open the gear for advanced settings. Editing a setting enables filtering. **Why hidden?** opens the same panel to inspect the alternative, score gap and savings for an excluded model.

- The minimum score applies after effort, model and budget matching. The panel shows the least expensive result meeting that minimum.
- Scope can restrict competitors to the same provider. This still uses benchmark API costs, even when comparing models offered in a subscription.
- Strict mode removes lower scores at the same cost and higher costs for an equal or lower score. Exact ties stay. With a positive premium, keep options priced within the chosen percentage of the lowest cost for at least the same score. This includes equal-price options. A $0.685 result costs 16.1017% more than $0.590, so it needs 16.11% at 0.01% precision. The savings in the other direction are 13.87%.
- Shared links preserve filters. Share images show the original selection. **Reset settings** restores strict rules and preserves selected models. Missing effort results stay missing.

Open **Preview & save comparison image** on FrontierCode in **Same effort** mode when every selection has a result. The image includes every selected model in score order. For groups without a prebuilt score card, the browser creates a downloadable PNG locally. The image itself is not uploaded.

Click **Copy link** after choosing models. GitHub Pages serves a static HTML preview with a JPEG. A browser opens the comparison with the original query, including the benchmark, effort, budget, filters, sort and chart. Copying the address bar instead uses the site's default preview.

- All one-, two- and three-model selections get named artwork. Any subset of the ten models in [the core list](cards.js) also gets named artwork.
- For FrontierCode, matching effort levels show scores and costs for one or two models and core groups of up to four, including the GPT versions group and its subsets. Mixed efforts, other benchmarks and larger supported sets show names only. Cards describe the selection, independent of sort order or the efficiency filter.
- Other groups use a general preview. The shared comparison still opens with every selection. Old links continue to work. A platform may cache previously shared previews.

The Pages workflow builds previews on pushes to main. To preview locally, install `@napi-rs/canvas@0.1.100` in the build directory and run `node build/pages.cjs --sample`. The sample renders example groups and four reference selections. Run `node check-groups.cjs` with Playwright and Chromium to exercise model selection, links and image downloads. Run without the flag in a clean checkout to build the full site. Generated files are deployment artifacts and stay out of Git.

## Compare sources

The [default table](https://smurfcat1234.github.io/model-cost-guide/) shows the ten highest scores for Medium. [Show all 31](https://smurfcat1234.github.io/model-cost-guide/?test=frontier&view=effort&effort=Medium&rows=all#compare) expands that same set. Each score is the Main weighted score. Cost breaks exact ties. Summary cards and the plot cover every qualifying row, even when the table is collapsed.

In the December 21 snapshot all 43 matched coding scores agree to within 0.05 percentage points and the common models keep their relative order at each effort. Eleven prices differ by over half a cent. The [original launch pricing](https://smurfcat1234.github.io/model-cost-guide/?test=code#compare) remains available for old links.

The [launch chart data](benchmarks.csv) include 111 score and cost pairs across three benchmarks. The [Cognition data](frontier.csv) include 166 FrontierCode 2.0 Main rows for 41 models. These views overlap. Cognition and Anthropic calculate costs differently. Some models have no Medium setting in the results. Use the [41-model view by highest score](https://smurfcat1234.github.io/model-cost-guide/?test=frontier&view=peak&rows=all#compare) to see every model.

On December 24, [OpenCode](https://opencode.ai/go) listed 32 numeric five-hour estimates and two temporary unlimited options. The [Go and Go Plus CSV](opencode.csv) preserves earlier snapshots. Each estimate assumes exclusive use of one model. [Paid models share an allowance](https://opencode.ai/docs/console/go/).

[AI Coding Daily](https://aicodingdaily.com/subscription-usage) listed $100 results for Opus 5.6 on December 22 and Sonnet 5.6 on December 23, both at Low, Medium and High. Its December 23 report also lists Google AI Ultra. The update date alone cannot establish the test time, reset history or [holiday status](https://support.claude.com/en/articles/19096155-holiday-2026-usage-promotion). Those results stay outside the December 19 table.

The December 23 [FrontierCode leaderboard](https://cognition.com/frontiercode) snapshot includes DeepSeek V4.1 Flash 1017 and 1214. Compare them at Low, High or Max. The API rate card covers Flash 1214. OpenCode request estimates and GLM plan credits have different units. We do not convert them to scores, hours or quotas.

## Try a comparison

- [Opus 5.6 Medium vs. Sol High](https://smurfcat1234.github.io/model-cost-guide/?test=frontier&view=pair&a=Opus+5.6&ea=Medium&b=GPT-6.2+Sol&eb=High#compare)
- [Sonnet 5.6 vs. Sol, both on High](https://smurfcat1234.github.io/model-cost-guide/?test=frontier&view=pair&a=Sonnet+5.6&ea=High&b=GPT-6.2+Sol&eb=High#compare)
- [All five Opus 5.6 efforts](https://smurfcat1234.github.io/model-cost-guide/?test=frontier&view=model&a=Opus+5.6#compare)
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

## Analytics

The public site displays the repository’s star count from GitHub. Selecting **Star on GitHub** opens the project. A signed-in reader can choose Star there. A failed count request leaves the link available. No public write token is used.

The public GitHub Pages site uses the owner’s hosted [GoatCounter](https://www.goatcounter.com/) account. The public site code in [engagement.js](engagement.js) only identifies the counter. No login password or API key is needed. Clear the code to disable reporting.

The site follows GoatCounter’s [single-page navigation](https://www.goatcounter.com/help/spa) and [event](https://www.goatcounter.com/help/events) conventions. Open the dashboard and filter pages and events by the labels below. Events are separate from page views. Exclude events when you only want page totals.

| Look for | What it measures |
| --- | --- |
| `/model-cost-guide/#compare`, `#plans`, `#usage`, `#api`, `#holiday`, `#sources` | One page view for the first visible section and each change of section. Links to subsections such as Context stay under Models. Repeated navigation within the same section adds no view. |
| `Nav · Plans` | Main navigation clicks, including repeat clicks. A direct arrival does not generate a click. |
| `Pair · GPT-6.2 Sol vs Opus 5.6` | View of a two-model comparison stable for two visible seconds. The order of the models, effort levels and benchmarks are pooled. Changing the effort alone does not add another pair. |
| `Model ·` and `Efforts ·` | One model across all efforts, or two configurations of the same model, respectively. |
| `Plot ·` | Deliberate plot selections by click, keyboard activation or menu. Hover and the initial selection are excluded. |
| `Time · Usage · 30-59s` | A completed visible interval ends on a section change, tab hide or page exit. The ranges are under 10s, 10–29s, 30–59s, 1 to under 3 min, 3 to under 10 min and 10 min or more. Returning from a hidden tab starts another interval without adding a page view. |

Visible time includes idle time. These ranges cannot give an exact average reading time. Final events may be lost on browser termination. Visitor totals are [session estimates](https://www.goatcounter.com/help/sessions) and may overlap across sections. Past visits to the single root path cannot be reclassified. No raw query strings, arbitrary fragments, budget inputs, persistent identifiers or referrer paths are sent by this integration. Only the first page view can carry an external referring origin. Local previews, automated browsers, Do Not Track and Global Privacy Control are excluded. See [GoatCounter privacy](https://www.goatcounter.com/help/privacy) for processing of network metadata.

Run `node check-engagement.cjs` to test with a fake clock and an in-memory recorder. No test events reach the live dashboard.

## Data updates

[Trends and updates](https://smurfcat1234.github.io/model-cost-guide/history.html) separates release comparisons, launch prices and changes to a single model over time. Dates are observation dates. Rates cover the base tier only.

- After verifying changes to FrontierCode Main or API base prices, run `node build/snapshot.cjs --record YYYY-MM-DD "Short description of the change."` once for the reviewed batch. Review the generated snapshot, bump the snapshots.js version in history.html and run `node build/snapshot.cjs`. The Pages build checks that the latest archive matches both datasets.
- Update the version list for new releases and add other material changes to the update log with dated sources. Preserve earlier entries. For new benchmark protocols, start a separate series.
- Search engines can use [sitemap.xml](sitemap.xml). Only the guide and history page are listed. Generated preview links keep their noindex directive.

Use **Bars** to compare values or [**Plot**](https://smurfcat1234.github.io/model-cost-guide/?chart=plot#compare) to explore score versus cost. The plot uses linear axes. The selection menu reaches overlapping points. Shared links preserve the view and filters.

The date on each dataset refers to its snapshot. A scheduled check can leave the site unchanged. This site does not stream live prices.

- Check vendor documentation for current policies and prices. Keep historical benchmarks at their original rates. Attribute each new dataset to a dated, public source.
- Check AI Coding Daily and community reports for controlled usage tests. A Reddit post is a lead. Require independent verification before adding community data to a comparison.
- For OpenCode changes, append the full dated numeric estimate set to `opencode.csv` and sync `goEstimates` in `plans.js`. Keep temporary unlimited offers separate.
- Keep the December 19 usage snapshot separate. Add a distinct cohort for a new test protocol. Match the task, plan, effort, version, speed and repeat count. Record duration, both allowance changes, test date and promotion status. Separate rounded readings and missing limits. Exclude resets, holiday boosts and unknown conditions from standard usage comparisons.
- Before publishing, run `node check-efficiency.cjs`, `node check-data.cjs` and `git diff --check`. The script checks the two CSV exports against chart inputs, validates the chart range and checks meter formats and duplicates. It cannot verify original sources. Review changes against the linked sources, exercise affected views in a browser and check the deployed files.

The December 24, 2026 [Artificial Analysis snapshot](https://artificialanalysis.ai/models/releases?sort=intelligence) includes 217 releases, 43 with scores. The launch estimates remain separate.

### Refreshing the additional tables

Save public HTML from [AI Coding Daily](https://aicodingdaily.com/leaderboard), [Terminal-Bench](https://www.tbench.ai/?version=4.1&efforts=all) and [Artificial Analysis](https://artificialanalysis.ai/models/releases?sort=intelligence) outside the repo as daily, terminal and aa. Run `python build/boards.py SOURCE_FOLDER YYYY-MM-DD`. Verify changed records, coverage and units against each original source. Bump the data script version only for actual changes. Run `node check-boards.cjs` with Playwright and Chromium.

Daily includes ranked results only. Terminal includes displayed submissions and divides total USD by trial count. AA includes only rows in the public HTML response. It groups effort levels and may omit measurements. Never pair its range endpoints into a value ratio. Name matching ignores case, an initial Claude label and hyphen spacing, and preserves version suffixes.
