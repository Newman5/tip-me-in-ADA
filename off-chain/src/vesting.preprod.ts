import {
  MeshWallet,
  BlockfrostProvider,
  TxBuilder,
  deserializeAddress,
} from "@meshsdk/core";

import {
  lockParts,
  vestingScriptAddress,
  type VestingDatum,
} from "@contracts-library/meshjs";

import { readFileSync } from "node:fs";

async function main() {
  const apiKey = process.env.DEMETER_API_KEY;
  if (!apiKey) throw new Error("Missing DEMETER_API_KEY");

  const provider = new BlockfrostProvider(
    `https://${apiKey}.cardano-preprod.blockfrost-m1.demeter.run/api/v0`
  );

  const { words } = JSON.parse(
    readFileSync(".preprod-wallet.json", "utf8")
  );

  const wallet = new MeshWallet({
    networkId: 0,
    fetcher: provider,
    submitter: provider,
    key: { type: "mnemonic", words },
  });

  await wallet.init();

  const address = await wallet.getChangeAddress();
  const keyHash = deserializeAddress(address).pubKeyHash;

  console.log("Wallet:", address);
  console.log("Balance:", await wallet.getLovelace());

  const builder = new TxBuilder({
    network: "preprod",
    provider,
  });

  const now = Date.now();

  const datum: VestingDatum = {
    beneficiary: { kind: "key", hash: keyHash },
    locker: { kind: "key", hash: keyHash },
    vesting: [
      {
        policyId: "",
        assetName: "",
        total: 20_000_000n,
      },
    ],
    startTime: now - 300_000,
    endTime: now + 300_000,
    recoveryTime: now + 86_400_000,
  };

  console.log("Building sponsorship...");

  const built = await builder.build(
    lockParts({ datum, networkId: 0 }),
    { payer: wallet }
  );

  const signed = await wallet.signTx(built.tx);
  const txHash = await wallet.submitTx(signed);

  console.log("Lock transaction:", txHash);
  console.log("Contract:", vestingScriptAddress(0));
  console.log(
    `https://preprod.cardanoscan.io/transaction/${txHash}`
  );

  // Preserve the agreement for our subsequent claim.
  writeReceipt(txHash, datum);
}

function writeReceipt(txHash: string, datum: VestingDatum) {
  console.log(
    JSON.stringify(
      { txHash, datum },
      (_, value) =>
        typeof value === "bigint" ? value.toString() : value,
      2
    )
  );
}

main().catch(console.error);