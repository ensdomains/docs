# ENS Documentation

This repository contains the source code for [docs.ens.domains](https://docs.ens.domains/?ref=ens-docs-github), as well as the markdown files that make up its contents. It's built with [Vocs](https://vocs.dev/) and deployed to [Cloudflare Workers](https://workers.cloudflare.com/) with Static Assets.

Some content is generated at build time from external sources, such as [ENSIPs](https://github.com/ensdomains/ensips) and [smart contract deployments](https://github.com/ensdomains/ens-contracts). This logic can be found in the `scripts/` directory.

Every page is pre-rendered to static HTML and served by [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/). A small Worker in `worker/` handles the few dynamic `/api/*` routes, such as opengraph images and the analytics proxy. `bun run deploy` builds the site and deploys it with Wrangler, and `bun run preview` serves a production build locally.

## 📖 Contributing

We welcome contributions to the ENS documentation. If you would like to contribute, please read the [contributing guidelines](./CONTRIBUTING.md). All content is written in mdx, and [markdown files can be found here](./src/pages/).

## 📄 License

Please check the license information from the [LICENSE](./LICENSE) file.
