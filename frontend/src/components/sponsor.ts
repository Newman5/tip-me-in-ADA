import {
  TxBuilder,
  DEFAULT_PROTOCOL_PARAMETERS,
  deserializeAddress,
} from '@meshsdk/core';

import {
  lockParts,
  type VestingDatum,
} from '@contracts-library/meshjs';

import { getWallet } from '../wallet';

export function mountSponsor(container: HTMLElement) {
  container.innerHTML = `
    <section>
      <h2>Sponsor My Work</h2>
      <p>Support a creator with ADA that becomes
         available gradually over time.</p>

      <input id="beneficiary"
        placeholder="Beneficiary Preprod address">

      <div>
        <label for="sponsor-amount">Amount:</label>
        <input id="sponsor-amount" type="number"
          min="10" step="1" value="20"> ADA
      </div>

      <div>
        <label for="duration">Vesting duration:</label>
        <select id="duration">
          <option value="5">5 minutes (demo)</option>
          <option value="1440">1 day</option>
          <option value="10080">1 week</option>
          <option value="43200">30 days</option>
        </select>
      </div>

      <button id="sponsor">Create Sponsorship</button>
      <pre id="sponsor-status">Ready to sponsor</pre>
      <div id="sponsor-receipt"></div>
    </section>
  `;

  const button = container.querySelector<HTMLButtonElement>(
    '#sponsor'
  )!;

  const status = container.querySelector<HTMLElement>(
    '#sponsor-status'
  )!;

  const receipt = container.querySelector<HTMLElement>(
    '#sponsor-receipt'
  )!;

  button.addEventListener('click', async () => {
    button.disabled = true;
    receipt.replaceChildren();

    try {
      const wallet = await getWallet();

      if (await wallet.getNetworkId() !== 0) {
        throw new Error('Switch Eternl to Preprod.');
      }

      const beneficiary = container
        .querySelector<HTMLInputElement>('#beneficiary')!
        .value.trim();

      const amount = Number(container
        .querySelector<HTMLInputElement>('#sponsor-amount')!
        .value);

      const duration = Number(container
        .querySelector<HTMLSelectElement>('#duration')!
        .value);

      if (!beneficiary.startsWith('addr_test1')) {
        throw new Error('Enter a testnet payment address.');
      }

      if (!Number.isSafeInteger(amount) || amount < 10) {
        throw new Error('Enter at least 10 whole ADA.');
      }

      const sponsorAddress = await wallet.getChangeAddress();

      const beneficiaryHash =
        deserializeAddress(beneficiary).pubKeyHash;

      const sponsorHash =
        deserializeAddress(sponsorAddress).pubKeyHash;

      if (!beneficiaryHash || !sponsorHash) {
        throw new Error('Payment key address required.');
      }

      const now = Date.now();
      const endTime = now + duration * 60_000;

      const datum: VestingDatum = {
        beneficiary: {
          kind: 'key',
          hash: beneficiaryHash,
        },
        locker: {
          kind: 'key',
          hash: sponsorHash,
        },
        vesting: [{
          policyId: '',
          assetName: '',
          total: BigInt(amount) * 1_000_000n,
        }],
        startTime: now,
        endTime,
        recoveryTime: endTime + 30 * 86_400_000,
      };

      status.textContent = 'Building sponsorship...';

      const builder = new TxBuilder({
        network: 'preprod',
        params: DEFAULT_PROTOCOL_PARAMETERS,
      });

      const built = await builder.build(
        lockParts({ datum, networkId: 0 }),
        { payer: wallet },
      );

      status.textContent = 'Waiting for wallet signature...';

      const signed = await wallet.signTx(built.tx);
      const txHash = await wallet.submitTx(signed);

      status.textContent =
        `Sponsorship submitted!\n${txHash}`;

      const link = document.createElement('a');

      link.href =
        `https://preprod.cardanoscan.io/transaction/${txHash}`;

      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'View sponsorship on Cardanoscan';

      receipt.replaceChildren(link);

    } catch (error) {
      console.error(error);
      status.textContent = String(error);
    } finally {
      button.disabled = false;
    }
  });
}
