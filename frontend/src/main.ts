import './style.css';
import { mountWallet } from './wallet';
import { mountTip } from './components/tip';
import { mountSponsor } from './components/sponsor';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <main>
    <h1>Tip Me in ADA</h1>
    <p>Support independent creators directly on Cardano.</p>

    <div id="wallet-component"></div>
    <hr>
    <div id="tip-component"></div>
    <hr>
    <div id="sponsor-component"></div>
  </main>
`;

mountWallet(document.querySelector<HTMLElement>(
  '#wallet-component'
)!);

mountTip(document.querySelector<HTMLElement>(
  '#tip-component'
)!);

mountSponsor(document.querySelector<HTMLElement>(
  '#sponsor-component'
)!);