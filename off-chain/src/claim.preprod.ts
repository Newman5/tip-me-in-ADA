import {
  MeshWallet,
  BlockfrostProvider,
  TxBuilder,
  deserializeAddress,
} from "@meshsdk/core";

import {
  lockParts,
  vestingScriptAddress,
  claimParts,
  slotStart,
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
    const lockHash =
    "ef609ec6d3b350455abae0680480d23e9e3f53a598e1060d9d0e73c54552d048";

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
    startTime: 1797175589310,
    endTime: 1797176189310,
    recoveryTime: 1797262289310,
  };

  const outputs = await provider.fetchUTxOs(lockHash);

  const vestingUtxo = outputs.find(
    (u) => u.output.address === vestingScriptAddress(0)
  );

  if (!vestingUtxo) {
    throw new Error("Sponsorship output not found");
  }

  const validFrom = slotStart(builder, Date.now() - 60_000);

  console.log("Building claim...");

  const built = await builder.build(
    claimParts({ vestingUtxo, datum, validFrom }),
    { payer: wallet }
  );

  const signed = await wallet.signTx(built.tx);
  const txHash = await wallet.submitTx(signed);

  console.log("Claim transaction:", txHash);
  console.log(
    `https://preprod.cardanoscan.io/transaction/${txHash}`
  );
}


main().catch(console.error);