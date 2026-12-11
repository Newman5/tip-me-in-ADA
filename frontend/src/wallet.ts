
import { BrowserWallet } from '@meshsdk/core';

let connectedWallet: BrowserWallet | null = null;

export async function connectWallet() {
  connectedWallet = await BrowserWallet.enable('eternl');
  return connectedWallet;
}

export async function getWallet() {
  return connectedWallet ?? await connectWallet();
}

export async function mountWallet(container: HTMLElement) {
  container.innerHTML = `
    <button id="connect">Connect Eternl</button>
    <pre id="wallet-status">Wallet not connected</pre>
  `;

  const button = container.querySelector<HTMLButtonElement>('#connect')!;
  const status = container.querySelector<HTMLPreElement>('#wallet-status')!;

  button.addEventListener('click', async () => {
    try {
      status.textContent = 'Connecting...';

      const wallet = await connectWallet();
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
}
