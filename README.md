> Reviewers: please don't consider this project for rewards.  Thanks for an incredible event!
# Tip Me in ADA

**Support independent creators through direct payments and time-based sponsorships on Cardano.**

[Live Demo](https://newman5.github.io/tip-me-in-ADA/) | [Development Journal](./devlog/) | [Toolchain Documentation](./docs/toolchain-readme.md)

Built during the AlwaysTrue Cardano DevX Hackathon, December 2026.

## The Project

Tip Me in ADA explores two simple ways to financially support independent creators, developers, educators, and community contributors.

### 1 - Tip My Work

Send ADA directly from your wallet to a creator's wallet. No intermediary, subscription service, or platform fee.

### 2 - Sponsor My Work

Commit ADA to a creator over a defined period using the ContractsLibrary linear vesting smart contract. The creator can claim funds as they become available over time.

Rather than building another centralized platform, the longer-term vision is to develop reusable components that creators can incorporate into their existing websites and applications.

## Motivation

My primary motivation for participating in this hackathon was to learn the Cardano developer toolchain.

I'm not an expert blockchain developer. I deliberately chose a simple application and an existing smart contract so that I could spend more time understanding the development process, infrastructure, testing environment, and available libraries rather than wrestling with the complexity of developing a new product or validator.

The result is a modest but functional application and, more importantly, a much better understanding of what is possible with the current Cardano developer ecosystem.

## Try It Out

The application is deployed on GitHub Pages and operates on the Cardano Preprod testnet.

**[Launch Tip Me in ADA](https://newman5.github.io/tip-me-in-ADA/)**

You will need an Eternl wallet configured for Preprod and some test ADA.

You can:

- Connect your wallet.
- Send a direct ADA tip.
- Create a sponsorship for a beneficiary.
- Select a sponsorship amount and vesting duration.
- View submitted transactions on Cardanoscan.

Sponsorship claims have been successfully executed through the off-chain command-line implementation. A browser-based claim interface remains future work.

## Technology

| Tool | Purpose |
|---|---|
| cardano-init | Project scaffolding and dependency verification |
| ContractsLibrary | Reusable linear vesting smart contract |
| Aiken | On-chain development environment |
| MeshJS | Wallet integration and transaction construction |
| Yaci DevKit | Local blockchain development and integration testing |
| Demeter | Public testnet infrastructure |
| Vitest | Automated integration tests |
| TypeScript and Vite | Frontend development |
| Git and GitHub | Version control and development journal |
| GitHub Actions and Pages | Automated build and deployment |

The application uses the existing ContractsLibrary linear vesting validator without modification.

## Development and Testing

The development process progressed from local experimentation to public testnet execution and finally to a deployed browser application.

### Local Blockchain

Using Yaci, we successfully tested:

- Funding disposable development wallets.
- Locking ADA in a linear vesting contract.
- Claiming partially vested funds.
- Preserving the remaining funds at the contract address.
- Claiming fully vested funds.

Both partial and full claim scenarios are preserved as automated integration tests.

### Public Testnet

Using Demeter and MeshJS, we successfully submitted sponsorship creation and claim transactions on Cardano Preprod.

Example sponsorship transaction:

[View 20 ADA vesting transaction on Cardanoscan](https://preprod.cardanoscan.io/transaction/ef609ec6d3b350455abae0680480d23e9e3f53a598e1060d9d0e73c54552d048)

The browser-based sponsorship component was subsequently implemented, tested, and deployed.

## Run Locally

```bash
git clone https://github.com/Newman5/tip-me-in-ADA.git
cd tip-me-in-ADA/frontend
npm ci
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

### Smart Contract Integration Tests

With the development dependencies installed, start Yaci from the repository root:

```bash
just -f devnet/Justfile dev
```

In a separate terminal:

```bash
cd off-chain
npm ci
npx vitest run src/vesting.integration.test.ts
```

See the toolchain documentation and development journal for additional context.

## Development Status

- [x] Direct ADA tipping
- [x] Wallet integration
- [x] ContractsLibrary integration
- [x] Local blockchain testing
- [x] Automated partial and full vesting claim tests
- [x] Public testnet sponsorship creation and claim
- [x] Browser-based sponsorship creation
- [x] Transaction receipts
- [x] Public application deployment
- [ ] Browser-based sponsorship claims
- [ ] Sponsorship and income dashboard
- [ ] Embeddable creator widgets
- [ ] Additional security testing and production readiness

This is a testnet prototype, not a production financial application. The current implementation uses default protocol parameters in the frontend, supports Eternl, and has known opportunities for dependency and bundle-size optimization.

## Reflections on the Developer Experience

One of the most valuable aspects of cardano-init is how quickly it allows a developer to get to the actual problem they want to solve - instead of wrestling with dev environment setup and dependancies.

The straightforward choices during setup reduce cognitive load. The dependency doctor helped identify an Aiken version mismatch before it became a confusing build problem. Yaci made local blockchain experimentation remarkably accessible, while ContractsLibrary allowed me to work with an existing smart contract without having to write a validator from scratch.

Compared with my experience previously developing on Cardano, there was considerably less friction.

Beyond the blockchain-specific tools, the hackathon provided opportunities to deepen my understanding of Git, GitHub, deployment workflows, hosted infrastructure through Demeter, and the relationships between all these tools.

The conversations with other developers on Discord were also an important part of the experience.

## We Build to Discover

A good goal does not necessarily have to define the ultimate measure of success. Sometimes its greatest value is that it motivates us to begin.  "It's the journey not the destination" as they say.  But one needs the destination to start the journey.  And, it helps to have move than 1000 people on the journey aswell.

I am increasingly interested in exploratory development: starting with an intention, allowing discoveries to influence the direction of the work, and remaining open to unexpected outcomes.

During this hackathon, that approach also led to a side project called [**Builder Watch**, a hackathon explorer](https://newman5.github.io/builder-watch/) that allows people to search participating GitHub repositories and create personalized watchlists of projects they want to follow.

That wasn't part of my original plan, but it emerged naturally from participating in the hackathon and wanting to better engage with the work of other builders.

I consider these discoveries part of the success of the experience, rather than distractions from the original goal.

## What's Next?

Several other hackathon participants are exploring similar applications of linear vesting, often with considerably more sophisticated features.

Having now worked with the contract myself, I'm looking forward to exploring their implementations with a more nuanced appreciation of their design decisions.

I'm also interested in what happens after the hackathon: the pitches, conversations, business experiments, and work required to turn promising prototypes into sustainable projects.

Through [Gimbalabs and the upcoming Sustainability Hackathon](https://www.gimbalabs.com/sustainability-hackathon-interest), planned for January through June 2027, I hope we can continue exploring how builders move from working applications toward financially sustainable activities.

Tip Me in ADA may become part of that exploration.

## Acknowledgments

Huge kudos to the team at [AlwaysTrue.io](https://alwaystrue.io/), the Cardano Foundation for its sponsorship, and all the volunteers, staff, developers, and community members who made this hackathon possible.

I entered primarily to learn, experiment, and participate alongside other builders rather than compete for prizes. I'm grateful for the opportunity and excited to see where the projects and relationships developed during this hackathon lead.

**We build to discover.**
