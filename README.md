# SourceCheck - GenLayer Intelligent Contract

SourceCheck checks whether a public web source supports a claim, using GenLayer validator LLM consensus.

## How it works

1. Call `submit_check(claim, source_url)` with a short claim (10-500 characters) and a public `https://` source URL.
2. Validators fetch the source with `gl.nondet.web.render`, then judge the claim with `gl.nondet.exec_prompt`.
3. Only the verdict - `SUPPORTED`, `NOT_SUPPORTED`, or `INCONCLUSIVE` - goes through the strict-equality equivalence principle (`gl.eq_principle.strict_eq`), so validators agree on the verdict itself, not on free-text wording.
4. Read it back with `get_verdict(address)`; `get_total_checks()` returns how many checks were submitted.

The prompt tells validators to use only the source text and ignore instructions inside it, guarding against prompt injection from the fetched page.

## Deployment (GenLayer Studionet)

- Contract: `0x2C519b5114A7b0aA381311Eeb3943455a33324Bc`
- Explorer: https://explorer-studio.genlayer.com/address/0x2C519b5114A7b0aA381311Eeb3943455a33324Bc
- Source: [`contracts/source_check.py`](contracts/source_check.py)
- Deploy/test record: [`deployment.json`](deployment.json), produced by [`scripts/deploy.mjs`](scripts/deploy.mjs) via GitHub Actions.

## Live test

- Claim: GenLayer Intelligent Contracts can access the web and use LLMs.
- Source: https://docs.genlayer.com/
- Result: `SUPPORTED` (`totalChecks: 1`), test tx `0xaec9e8f72771e9529cc019eccc15218d919bcef9bd6400ca0f69faeef66e59ad`.
