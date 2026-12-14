import { readFileSync, writeFileSync } from 'fs';
import { createAccount, createClient } from 'genlayer-js';
import { studionet } from 'genlayer-js/chains';
import { CalldataAddress, TransactionStatus } from 'genlayer-js/types';

const log = (label, value) =>
  console.log(label, JSON.stringify(value, (k, v) => (typeof v === 'bigint' ? v.toString() : v), 2));
const toCalldataAddress = (hex) =>
  new CalldataAddress(new Uint8Array(Buffer.from(hex.slice(2), 'hex')));

const account = createAccount();
console.log('Deployer address:', account.address);

// Fund the fresh account on the simulated Studionet (no real money).
const fundRes = await fetch('https://studio.genlayer.com/api', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: `{"jsonrpc":"2.0","id":1,"method":"sim_fundAccount","params":["${account.address}",10000000000000000000]}`,
});
log('Fund response:', await fundRes.json());

const client = createClient({ chain: studionet, account });
const code = readFileSync(new URL('../contracts/source_check.py', import.meta.url), 'utf8');

const deployEstimate = await client.estimateTransactionFees();
log('Deploy fee estimate:', deployEstimate);
const deployHash = await client.deployContract({
  code,
  args: [],
  fees: {
    distribution: deployEstimate.distribution,
    messageAllocations: deployEstimate.messageAllocations ?? [],
    feeValue: deployEstimate.feeValue,
  },
});
console.log('Deploy tx hash:', deployHash);
const deployReceipt = await client.waitForTransactionReceipt({
  hash: deployHash,
  status: TransactionStatus.FINALIZED,
  retries: 150,
});
log('Deploy receipt:', deployReceipt);
const address =
  deployReceipt?.txDataDecoded?.contractAddress ??
  deployReceipt?.data?.contract_address ??
  deployReceipt?.recipient;
console.log('CONTRACT_ADDRESS:', address);
if (!address) throw new Error('No contract address in deploy receipt');

const claim = 'GenLayer Intelligent Contracts can access the web and use LLMs.';
const source = 'https://docs.genlayer.com/';
const writeEstimate = await client.estimateTransactionFeesForWrite({
  address,
  functionName: 'submit_check',
  args: [claim, source],
});
log('Write fee estimate:', writeEstimate);
const checkHash = await client.writeContract({
  address,
  functionName: 'submit_check',
  args: [claim, source],
  value: 0n,
  fees: {
    distribution: writeEstimate.distribution,
    messageAllocations: writeEstimate.messageAllocations ?? [],
    feeValue: writeEstimate.feeValue,
  },
});
console.log('submit_check tx hash:', checkHash);
const checkReceipt = await client.waitForTransactionReceipt({
  hash: checkHash,
  status: TransactionStatus.FINALIZED,
  retries: 150,
});
log('submit_check receipt:', checkReceipt);

const verdict = await client.readContract({
  address,
  functionName: 'get_verdict',
  args: [toCalldataAddress(account.address)],
});
console.log('VERDICT:', verdict);
const total = await client.readContract({
  address,
  functionName: 'get_total_checks',
  args: [],
});
console.log('TOTAL_CHECKS:', total?.toString());

writeFileSync(
  new URL('../deployment.json', import.meta.url),
  JSON.stringify(
    {
      network: 'GenLayer Studionet',
      contract: 'SourceCheck',
      contractAddress: address,
      explorer: `https://explorer-studio.genlayer.com/address/${address}`,
      deployTxHash: deployHash,
      deployer: account.address,
      testClaim: claim,
      testSource: source,
      testTxHash: checkHash,
      verdict,
      totalChecks: total?.toString(),
    },
    null,
    2,
  ) + '\n',
);
console.log('Wrote deployment.json');
