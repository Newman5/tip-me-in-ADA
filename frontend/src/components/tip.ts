
import {
  TxBuilder,
  output,
  DEFAULT_PROTOCOL_PARAMETERS,
} from '@meshsdk/core';

import { getWallet } from '../wallet';

export function mountTip(container: HTMLElement) {
  container.innerHTML = `
    <section>
      <h2>Tip My Work</h2>
      <p>Send ADA directly to a creator.</p>

      <input id="recipient" placeholder="Recipient testnet address">

      <div>
        <label for="amount">Tip amount:</label>
        <select id="amount">
          <option value="1">1 ADA</option>
          <option value="5" selected>5 ADA</option>
          <option value="10">10 ADA</option>
          <option value="25">25 ADA</option>
        </select>

        <button id="tip">Send Tip</button>
      </div>

      <pre id="tip-status">Ready to tip</pre>
      <div id="receipt"></div>
    </section>
  `;

  const button = container.querySelector<HTMLButtonElement>('#tip')!;
  const status = container.querySelector<HTMLPreElement>('#tip-status')!;
  const receipt = container.querySelector<HTMLDivElement>('#receipt')!;

  button.addEventListener('click', async () => {
    button.disabled = true;
    receipt.replaceChildren();

    try {
      const wallet = await getWallet();

      if (await wallet.getNetworkId() !== 0) {
        throw new Error('Switch Eternl to Preprod first.');
      }

      const recipient = container.querySelector<HTMLInputElement>(
        '#recipient'
      )!.value.trim();

      const amount = container.querySelector<HTMLSelectElement>(
        '#amount'
      )!.value;

      if (!recipient) {
        throw new Error('Enter a recipient address.');
      }

      const lovelace = BigInt(amount) * 1_000_000n;

      status.textContent = 'Building transaction...';

      const builder = new TxBuilder({
        network: 'preprod',
        params: DEFAULT_PROTOCOL_PARAMETERS,
      });

      const built = await builder.build(
        output({
          address: recipient,
          value: { lovelace },
        }),
        { payer: wallet }
      );

      status.textContent = 'Waiting for wallet signature...';

      const signed = await wallet.signTx(built.tx);
      const txHash = await wallet.submitTx(signed);

      console.log('Transaction hash:', txHash);
      status.textContent = `Transaction submitted!\n${txHash}`;

      const link = document.createElement('a');

      link.href = `https://preprod.cardanoscan.io/transaction/${txHash}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'View transaction on Cardanoscan';

      receipt.replaceChildren(link);
    } catch (error) {
      console.error(error);
      status.textContent = String(error);
    } finally {
      button.disabled = false;
    }
  });
}
