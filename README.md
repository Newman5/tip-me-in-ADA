# Tip Me in ADA

Simple, decentralized tools for supporting independent creators on Cardano.

## The idea

What if supporting someone's work didn't require a platform, a subscription service, or an intermediary taking a percentage?

Tip Me in ADA explores two ways people can financially support the work they value, using reusable components that creators can integrate into their existing websites.

### Tip My Work

Send ADA directly to a creator's wallet.

- Connect a Cardano wallet.
- Choose an amount.
- Approve the transaction.
- Receive an on-chain transaction receipt.

No platform custody or platform percentage. Standard Cardano transaction fees apply.

### Sponsor My Work

Support a creator over a period of time rather than through a single immediate payment.

Using the Cardano ContractsLibrary linear vesting contract, supporters can commit funds that become available to the creator gradually.

Imagine 100 people each committing 10 ADA over a period of time. Together, these commitments could provide a more predictable source of funding for independent work.

## Design principles

- Keep it simple.
- Build reusable, embeddable components.
- Use existing smart contracts where appropriate.
- Avoid unnecessary infrastructure.
- Give creators control over their own funding.
- Make financial commitments transparent.

## Technology

- Cardano Init — project scaffolding
- MeshJS 2.0 — wallet integration and transactions
- ContractsLibrary — reusable smart contracts
- Aiken — on-chain development and testing
- Yaci DevKit — local blockchain development
- Vite and TypeScript — lightweight frontend

## Development status

This project is being developed as part of the Cardano DevX Hackathon.

- [x] Initialize project with Cardano Init
- [x] Establish local development and testing environment
- [x] Install ContractsLibrary
- [x] Connect a Cardano browser wallet
- [x] Build an unsigned tipping transaction
- [x] Submit and verify a tipping transaction on Preprod
- [x] Create a reusable tipping component
- [ ] Implement linear vesting sponsorship
- [ ] Test and document sponsorship functionality
- [ ] Publish a working demonstration

## Sustainability

The core tipping and sponsorship functionality is intended to remain simple and accessible.

Potential revenue models include customized creator pages, premium integrations, reporting tools, and hosted services for communities and organizations.

These are possibilities to explore rather than requirements of the initial application.

## Getting started

```bash
git clone https://github.com/Newman5/tip-me-in-ADA.git
cd tip-me-in-ADA/frontend
npm install
npm run dev
```

The application is currently under development and intended for testnet use.

See [Toolchain Documentation](docs/toolchain.md) for the original Cardano Init development instructions.

## Development journal

We're documenting our experience building with the Cardano development ecosystem, including what works, what doesn't, and what we learn along the way.

- [2026-12-10 — Getting started](devlog/2026-12-10.md)
- [2026-12-11 — Tip My Work](devlog/2026-12-11.md)
