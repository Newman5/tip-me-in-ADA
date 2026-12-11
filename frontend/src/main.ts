
import './style.css';
import { BrowserWallet } from '@meshsdk/core';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <main>
    <h1>Tip Me in ADA</h1>
    <p>Support independent creators directly on Cardano.</p>

    <button id="connect">Connect Eternl</button>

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
