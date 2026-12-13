
import { config as loadDotenv } from "dotenv";
import {
  MeshWallet,
  YaciProvider,
  TxBuilder,
  deserializeAddress,
} from "@meshsdk/core";

import {
  lockParts,
  claimParts,
  slotStart,
  requiredRemainder,
  vestingScriptAddress,
  type VestingDatum,
} from "@contracts-library/meshjs";

import { describe, expect, it } from "vitest";
import { resolveNetwork } from "./node.js";

loadDotenv({ path: "../.env" });

const indexerUrl = process.env.INDEXER_URL ?? "";
const adminUrl =
  process.env.YACI_ADMIN_URL ?? "http://localhost:10000";

const wait = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Wait for the indexer to see a submitted transaction.
async function confirmed(
  provider: YaciProvider,
  txHash: string,
) {
  for (let i = 0; i < 60; i++) {
    try {
      const utxos = await provider.fetchUTxOs(txHash);
      if (utxos.length > 0) return utxos;
    } catch {
      // Transaction not indexed yet.
    }
    await wait(1000);
  }

  throw new Error(`Transaction not confirmed: ${txHash}`);
}

// Generate a disposable wallet and fund it using Yaci.
async function fundedWallet(provider: YaciProvider) {
  const brewed = MeshWallet.brew();
  const words = Array.isArray(brewed)
    ? brewed
    : String(brewed).split(" ");

  const wallet = new MeshWallet({
    networkId: 0,
    fetcher: provider,
    submitter: provider,
    key: { type: "mnemonic", words },
  });

  await wallet.init();

  const address = await wallet.getChangeAddress();

  // Separate collateral and spending UTxOs.
  await provider.addressTopup(address, "10");
  await provider.addressTopup(address, "100");

  for (let i = 0; i < 60; i++) {
    const utxos = await provider.fetchAddressUTxOs(address);

    if (utxos.length >= 2) {
      return {
        wallet,
        address,
        words,
        keyHash: deserializeAddress(address).pubKeyHash,
      };
    }

    await wait(1000);
  }

  throw new Error("Wallet funding timed out");
}

describe.skipIf(!indexerUrl)("Sponsor My Work — Yaci", () => {
  it.each([
  {
    scenario: "partial claim",
    startOffset: -300_000,
    endOffset: 300_000,
    fullyVested: false,
  },
  {
    scenario: "full claim",
    startOffset: -600_000,
    endOffset: -60_000,
    fullyVested: true,
  },
])("$scenario", async ({
  startOffset,
  endOffset,
  fullyVested,
}) => {
    const provider = new YaciProvider(indexerUrl, adminUrl);

    const sponsor = await fundedWallet(provider);
    const beneficiary = await fundedWallet(provider);

    console.log("Sponsor:", sponsor.address);
    console.log("Beneficiary:", beneficiary.address);

    // Resolve the local blockchain's actual slot clock.
    const network = await resolveNetwork(
      {
        network: "preview",
        networkId: 0,
        provider: {
          kind: "yaci",
          url: indexerUrl,
          adminUrl,
        },
        mnemonic: sponsor.words,
      },
      provider,
    );

    const builder = new TxBuilder({ network, provider });

    const now = Date.now();

    // The sponsorship agreement.
    const datum: VestingDatum = {
      beneficiary: {
        kind: "key",
        hash: beneficiary.keyHash,
      },
      locker: {
        kind: "key",
        hash: sponsor.keyHash,
      },
      vesting: [
        {
          policyId: "",
          assetName: "",
          total: 20_000_000n,
        },
      ],
startTime: now + startOffset,
endTime: now + endOffset,
recoveryTime: now + 86_400_000,
    };

    // ContractsLibrary constructs the transaction parts.
    const built = await builder.build(
      lockParts({
        datum,
        networkId: 0,
      }),
      { payer: sponsor.wallet },
    );

    const signed = await sponsor.wallet.signTx(built.tx);
    const txHash = await sponsor.wallet.submitTx(signed);

    console.log("Lock transaction:", txHash);

    const outputs = await confirmed(provider, txHash);
    const scriptAddress = vestingScriptAddress(0);

    const vestingUtxo = outputs.find(
      (u) => u.output.address === scriptAddress,
    );

    expect(vestingUtxo).toBeDefined();

    const lovelace = vestingUtxo!.output.amount.find(
      (a) => a.unit === "lovelace",
    );

    expect(lovelace?.quantity).toBe("20000000");

    console.log("Contract address:", scriptAddress);
    console.log("Locked ADA:", 20);
    console.log("Vesting successfully established!");

    // Claim the currently vested portion.
const validFrom = slotStart(builder, Date.now());

const claim = await builder.build(
  claimParts({
    vestingUtxo: vestingUtxo!,
    datum,
    validFrom,
  }),
  { payer: beneficiary.wallet },
);

const claimSigned =
  await beneficiary.wallet.signTx(claim.tx);

const claimHash =
  await beneficiary.wallet.submitTx(claimSigned);

console.log("Claim transaction:", claimHash);

const claimOutputs = await confirmed(provider, claimHash);
const continuation = claimOutputs.find(
  (u) => u.output.address === scriptAddress,
);

if (fullyVested) {
  expect(continuation).toBeUndefined();
  console.log("Full claim successful!");
} else {
  expect(continuation).toBeDefined();

  const remaining = BigInt(
    continuation!.output.amount.find(
      (a) => a.unit === "lovelace",
    )!.quantity,
  );

  const required =
    requiredRemainder(datum, validFrom)[0].total;

  expect(remaining).toBeGreaterThanOrEqual(required);
  expect(remaining).toBeLessThan(20_000_000n);

  console.log(
    "ADA remaining:",
    Number(remaining) / 1_000_000,
  );

  console.log(
    "ADA released:",
    Number(20_000_000n - remaining) / 1_000_000,
  );

  console.log("Partial claim successful!");
}

  }, 240_000);
  
});
