# Claude Code vs. Codex — What does $100 buy?

**[Open the interactive report](https://smurfcat1234.github.io/model-cost-guide/)** · [Download the benchmark data](benchmarks.csv) · Snapshot of December 21, 2026

## Key findings

- Start with **Opus 5.6 Medium** for demanding changes. FrontierCode scored it at 56.0% for $1.35 per attempt, versus 31.4% for $1.70 on Opus 5.5 Medium.
- **Sonnet 5.6 Medium** scored 46.6% for $0.59, compared with **GPT-6.2 Sol Medium** at 38.3% for $0.69. On the general index, Sol Medium costs less at almost the same score.
- Max effort costs about 9.4 times as much as Medium on Opus 5.6 in this coding evaluation. Both scored 56.0%. Some Max runs were ungraded.
- The launch charts measure benchmark attempts at API prices. **We found no matched Claude Max subscription readings for both 5.6 models and Opus 5.5** across effort settings. The report separates pre-launch subscription measurements from Reddit anecdotes.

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

Open `index.html` in a browser. No build, API key, analytics scripts or external libraries are required. Shared comparison URLs include only benchmark settings. Calculator entries stay in the browser.

For a new measurement, please report the plan, date, effort, speed, task, pass criteria, retries, duration, both meter deltas and promotion status. Remove private code, personal information, credentials and account identifiers before sharing.
