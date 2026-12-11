
import './style.css';
import {
  BrowserWallet,
  TxBuilder,
  output,
  DEFAULT_PROTOCOL_PARAMETERS,
} from '@meshsdk/core';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <main>
    <h1>Tip Me in ADA</h1>
    <p>Support independent creators directly on Cardano.</p>

    <button id="connect">Connect Eternl</button>

    <hr>
<h2>Tip My Work</h2>

<input id="recipient" placeholder="Recipient testnet address">
<button id="tip">Tip 5 ADA</button>

    <pre id="status">Wallet not connected</pre>
  </main>
`;

const button = document.querySelector<HTMLButtonElement>('#connect')!;
const status = document.querySelector<HTMLPreElement>('#status')!;

button.addEventListener('click', async () => {
  try {
    status.textContent = 'Connecting...';

    const wallet = await BrowserWallet.enable('eternl');

    const address = await wallet.getChangeAddress();
    const balance = await wallet.getLovelace();
    const network = await wallet.getNetworkId();

    status.textContent = [
      'Wallet connected!',
      `Network: ${network === 1 ? 'Mainnet' : 'Testnet'}`,
      `Balance: ${Number(balance) / 1_000_000} ADA`,
      `Address: ${address}`,
    ].join('\n');

    button.textContent = 'Connected';
  } catch (error) {
    console.error(error);
    status.textContent = `Connection failed: ${error}`;
  }
});

document.querySelector('#tip')!.addEventListener('click', async () => {
  try {
    const wallet = await BrowserWallet.enable('eternl');

    if (await wallet.getNetworkId() !== 0) {
      throw new Error('Switch Eternl to Preprod first.');
    }

    const recipient = document.querySelector<HTMLInputElement>(
      '#recipient'
    )!.value.trim();

    const builder = new TxBuilder({
      network: 'preprod',
      params: DEFAULT_PROTOCOL_PARAMETERS,
    });

    const built = await builder.build(
      output({
        address: recipient,
        value: { lovelace: 5_000_000n },
      }),
      { payer: wallet }
    );

status.textContent = 'Waiting for wallet signature...';

const signed = await wallet.signTx(built.tx);
const txHash = await wallet.submitTx(signed);

console.log('Transaction hash:', txHash);
status.textContent = `Transaction submitted!\n${txHash}`;
  } catch (error) {
    console.error(error);
    status.textContent = String(error);
  }
});