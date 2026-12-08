import { remarkMermaid } from '@theguild/remark-mermaid'
import { defineConfig } from 'vocs/config'

import { remarkAuthors } from './src/lib/remark-authors'
import { remarkIpfsGateway } from './src/lib/remark-ipfs-gateway'

const ensipSidebarItems = new Array()
try {
  ensipSidebarItems.push(...require('./src/data/generated/ensips-sidebar.json'))
} catch {}

const daoProposalsSidebarItems = new Array()
try {
  daoProposalsSidebarItems.push(
    ...require('./src/data/generated/dao-proposals-sidebar.json')
  )
} catch {}

// Cloudflare doesn't expose NODE_ENV, so checking the source branch is our easiest workaround.
// Workers Builds exposes WORKERS_CI_BRANCH; the Pages variables are kept as a fallback.
const deployBranch =
  process.env.WORKERS_CI_BRANCH ?? process.env.CF_PAGES_BRANCH
const isProd = deployBranch === 'master'
const baseUrl = isProd ? 'https://docs.ens.domains' : process.env.CF_PAGES_URL

export default defineConfig({
  title: 'ENS Documentation',
  titleTemplate: '%s | ENS Docs',
  // Vocs v2 validates links more strictly than v1. Report broken links
  // without failing production builds.
  checkDeadlinks: 'warn',
  // Pre-render every page to plain HTML. The few dynamic `/api/*` routes are
  // served by a small standalone Worker (see `worker/index.ts`), and the same
  // static output is pinned to IPFS by the Omnipin workflow.
  renderStrategy: 'full-static',
  iconUrl: '/img/icon.svg',
  logoUrl: '/img/logo-mark.svg',
  baseUrl,
  ogImageUrl: baseUrl ? `${baseUrl}/api/og?title=%title` : undefined,
  editLink: {
    link: (filePath) => {
      if (filePath?.startsWith('ensip/')) {
        const ensipNumber = filePath?.split('/')[1].split('.')[0] // ensip/5.mdx -> 5
        return `https://github.com/ensdomains/ensips/edit/master/ensips/${ensipNumber}.md`
      }

      return `https://github.com/ensdomains/docs/edit/master/src/pages/${filePath}`
    },
    text: 'Edit on Github',
  },
  socials: [
    {
      icon: 'github',
      link: 'https://github.com/ensdomains/docs',
    },
    {
      icon: 'telegram',
      link: 'https://t.me/+GoQ4CQToUmg4MzZh',
    },
  ],
  accentColor: '#3889ff',
  markdown: {
    remarkPlugins: [remarkMermaid, remarkIpfsGateway, remarkAuthors],
  },
  head: {
    // Vocs defaults <base href> to baseUrl, which would point relative URLs at
    // production from previews and IPFS gateways.
    base: false,
    // Plausible Analytics behind a proxy. The proxy is part of the Cloudflare
    // Worker, so skip it for builds without a baseUrl (local and IPFS).
    script: baseUrl ? [{ src: '/js/analytics.js' }] : undefined,
  },
  sidebar: [
    {
      text: 'Intro',
      collapsed: true,
      items: [
        {
          text: 'Learn',
          items: [
            {
              text: 'The Protocol',
              link: '/learn/protocol',
            },
            {
              text: 'Deployments',
              link: '/learn/deployments',
            },
            {
              text: 'Resolution',
              link: '/learn/resolution',
            },
            {
              text: 'DNS Names',
              link: '/learn/dns',
            },
            {
              text: 'Layer 2 & Offchain',
              link: '/learn/ccip-read',
            },
          ],
        },
        {
          text: 'Other',
          items: [
            {
              text: 'Frequently Asked Questions',
              link: '/faq',
            },
            {
              text: 'Terminology',
              link: '/terminology',
            },
            {
              text: 'Building with AI',
              link: '/building-with-ai',
            },
            {
              text: 'Bug Bounties',
              link: '/bugs',
            },
            {
              text: 'Changelog',
              link: '/changelog',
            },
          ],
        },
      ],
    },
    {
      text: 'Using ENS',
      collapsed: true,
      items: [
        {
          text: 'Quickstart',
          link: '/web/quickstart',
        },
        {
          text: 'Getting Started',
          link: '/web',
        },
        {
          text: 'Tools and Libraries',
          link: '/web/libraries',
        },
        {
          text: 'ENSv2 Readiness',
          link: '/web/ensv2-readiness',
        },
        {
          text: 'Web & Querying',
          items: [
            {
              text: 'Addresses',
              link: '/web/resolution',
            },
            {
              text: 'Text Records',
              link: '/web/records',
            },
            {
              text: 'Avatars',
              link: '/web/avatars',
            },
            {
              text: 'Primary Names',
              link: '/web/reverse',
            },
            {
              text: 'Listing Names',
              link: '/web/enumerate',
            },
          ],
        },
        {
          text: 'Advanced',
          items: [
            {
              text: 'Decentralized Web',
              link: '/dweb/intro',
            },
            {
              text: 'Issuing Subdomains',
              link: '/web/subdomains',
            },
            {
              text: 'Naming Smart Contracts',
              link: '/web/naming-contracts',
            },
            {
              text: "Layer 2's & Multichain",
              link: '/web/multichain',
            },
            {
              text: 'Subgraph',
              link: '/web/subgraph',
            },
          ],
        },
        {
          text: 'Design',
          items: [
            {
              text: 'Thorin',
              link: 'https://thorin.ens.domains',
            },
            {
              text: 'Brand',
              link: 'https://ens.domains/brand',
            },
          ],
        },
      ],
    },
    {
      text: 'Smart Contracts',
      collapsed: true,
      items: [
        {
          text: 'Overview',
          link: '/contracts',
        },
        {
          text: 'Resolution',
          items: [
            {
              text: 'Resolution Process',
              link: '/resolution',
            },
            {
              text: 'Name Processing',
              link: '/resolution/names',
            },
          ],
        },
        {
          text: 'Resolvers',
          items: [
            {
              text: 'Start Here',
              link: '/resolvers/quickstart',
            },
            {
              text: 'Public Resolver',
              link: '/resolvers/public',
            },
            {
              text: 'Interacting with a resolver',
              link: '/resolvers/interacting',
            },
            {
              text: 'Writing your own resolver',
              link: '/resolvers/writing',
            },
            {
              text: 'Offchain/L2 Resolvers',
              link: '/resolvers/ccip-read',
            },
            {
              text: 'Universal Resolver',
              link: '/resolvers/universal',
            },
            {
              text: 'Chain Registry-Resolver (on.eth)',
              link: '/resolvers/chain-registry-resolver',
            },
            {
              text: 'Interface Reference',
              link: '/resolvers/interfaces',
            },
          ],
        },
        {
          text: 'Registries',
          items: [
            {
              text: 'The Registry',
              link: '/registry/ens',
            },
            {
              text: 'ETH Registrar',
              link: '/registry/eth',
            },
            {
              text: 'DNS Registrar',
              link: '/registry/dns',
            },
            {
              text: 'TLDs List',
              link: '/dns/tlds',
            },
            {
              text: 'Reverse Registrar',
              link: '/registry/reverse',
            },
          ],
        },
        {
          text: 'Namewrapper',
          items: [
            {
              text: 'Overview',
              link: '/wrapper/overview',
            },
            {
              text: 'Wrapped States',
              link: '/wrapper/states',
            },
            {
              text: 'Fuses',
              link: '/wrapper/fuses',
            },
            {
              text: 'Expiry',
              link: '/wrapper/expiry',
            },
            {
              text: 'Contract Details',
              link: '/wrapper/contracts',
            },
            {
              text: 'Use-Cases',
              link: '/wrapper/usecases',
            },
            {
              text: 'Creating a Subname Registrar',
              link: '/wrapper/creating-subname-registrar',
            },
          ],
        },
      ],
    },
    {
      text: 'ENSv2',
      collapsed: true,
      items: [
        {
          text: 'Overview',
          link: '/ensv2/overview',
        },
        {
          text: 'Architecture',
          items: [
            {
              text: 'Registry Hierarchy',
              link: '/ensv2/registry-hierarchy',
            },
            {
              text: 'Enhanced Access Control',
              link: '/ensv2/enhanced-access-control',
            },
            {
              text: 'ERC1155Singleton',
              link: '/ensv2/erc1155-singleton',
            },
            {
              text: 'Mutable Token IDs',
              link: '/ensv2/mutable-token-ids',
            },
            {
              text: 'Verifiable Factory',
              link: '/ensv2/verifiable-factory',
            },
          ],
        },
        {
          text: 'Contracts',
          items: [
            {
              text: 'Permissioned Registry',
              link: '/ensv2/permissioned-registry',
            },
            {
              text: 'Permissioned Resolver',
              link: '/ensv2/permissioned-resolver',
            },
            {
              text: 'ETH Registrar',
              link: '/ensv2/eth-registrar',
            },
            {
              text: 'Universal Resolver V2',
              link: '/ensv2/universal-resolver-v2',
            },
            {
              text: 'DNS Name Resolution',
              link: '/ensv2/dns-resolvers',
            },
            {
              text: 'Reverse Resolution',
              link: '/ensv2/reverse-resolution',
            },
          ],
        },
        {
          text: 'Guides',
          items: [
            {
              text: 'Migration',
              link: '/ensv2/migration',
            },
            {
              text: 'For App Developers',
              link: '/ensv2/tutorial-app-developers',
            },
            {
              text: 'For Contract Developers',
              link: '/ensv2/tutorial-contract-developers',
            },
            {
              text: 'Registry Template',
              link: '/ensv2/registry-template',
            },
            {
              text: 'Issuing Subnames',
              link: '/ensv2/subnames',
            },
            {
              text: 'Indexing',
              link: '/ensv2/indexing',
            },
          ],
        },
      ],
    },
    {
      text: 'Governance',
      collapsed: true,
      items: [
        {
          text: 'Welcome',
          link: '/dao',
        },
        {
          text: 'The interesting bits',
          items: [
            {
              text: 'Constitution',
              link: '/dao/constitution',
            },
            {
              text: 'Foundation',
              link: '/dao/foundation',
            },
            {
              text: 'Token & Airdrop',
              link: '/dao/token',
            },
          ],
        },
        {
          text: 'Good to know',
          items: [
            {
              text: 'Submit Proposal',
              link: '/dao/proposals/submit',
            },
            {
              text: 'DAO Stewards',
              link: '/dao/stewards',
            },
            {
              text: 'Security Council',
              link: '/dao/security-council',
            },
            {
              text: 'Working Group Rules',
              link: '/dao/wg/rules',
            },
          ],
        },
        {
          text: 'Links',
          items: [
            {
              text: 'Discourse',
              link: 'https://discuss.ens.domains',
            },
            {
              text: 'Snapshot',
              link: 'https://vote.ensdao.org',
            },
          ],
        },
        ...daoProposalsSidebarItems,
      ],
    },
    {
      text: 'Improvement Proposals',
      collapsed: true,
      items: [
        {
          text: 'What is an ENSIP?',
          link: '/ensip',
        },
        {
          text: 'Proposals',
          items: ensipSidebarItems,
        },
      ],
    },
  ],
})
