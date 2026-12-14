# SourceCheck - GenLayer Intelligent Contract

SourceCheck checks whether a public web source supports a claim, using GenLayer validator LLM consensus.

## How it works

1. Call `submit_check(claim, source_url)` with a short claim (10-500 characters) and a public `https://` source URL.
2. Validators fetch the source with `gl.nondet.web.render`, then judge the claim with `gl.nondet.exec_prompt` under the strict-equality equivalence principle (`gl.eq_principle.strict_eq`).
3. The verdict - `SUPPORTED`, `NOT_SUPPORTED`, or `INCONCLUSIVE` - plus a one-sentence reasoning is stored for the sender.
4. Read it back with `get_verdict(address)`; `get_total_checks()` returns how many checks were submitted.

The prompt tells validators to use only the source text and ignore instructions inside it, guarding against prompt injection from the fetched page.

## Contract

- Source: [`contracts/source_check.py`](contracts/source_check.py)
- Deployed and tested in GenLayer Studio; see the Portal submission for the contract address and explorer link.

## Example

- Claim: GenLayer contracts can access the web and use LLMs.
- Source: a public GenLayer documentation page.
- Expected verdict: `SUPPORTED`.
