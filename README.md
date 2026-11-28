# nfh.sa

Personal academic site of Nayef Alharbi. One page, static, hosted free on GitHub Pages.

## What it is built with

- [Astro](https://astro.build) 7 with TypeScript. The output is plain HTML and CSS, with a small script for the lattice figure.
- Yarn 4 through Corepack.
- Vitest for the lattice maths.
- Fonts are downloaded at build time and served from nfh.sa. The live page makes no third-party requests.
- GitHub Actions builds and deploys on every push to `main`.

## Change the words

All text lives in `src/data/site.ts`. Edit it, commit, push. The site rebuilds on its own.

- **Photo:** save it as `src/assets/portrait.jpg`. It shows next to your name.
- **CV:** save it as `public/cv.pdf`. A download button shows in the Contact section.
- **Updated date:** change `site.updated` in `src/data/site.ts`.

## Run it on your computer

```sh
corepack enable
yarn install
yarn dev        # live preview at http://localhost:4321
yarn test       # unit tests for the lattice reduction
yarn build      # type-check and build into dist/
```

## Where things are

```
src/data/site.ts          all content
src/pages/                index and 404 pages
src/layouts/Base.astro    page head, metadata, fonts
src/components/           one file per section
src/scripts/lattice/      reduction.ts (maths), view.ts (drawing), index.ts (controls)
src/styles/global.css     colours and shared styles
public/                   CNAME, favicon, robots.txt, link-preview image
tests/                    unit tests
```

## One-time hosting setup

1. **GitHub:** in the repository, open Settings, then Pages. Set Source to "GitHub Actions". Set the custom domain to `nfh.sa` and turn on "Enforce HTTPS" once it is offered.
2. **DigitalOcean DNS** for `nfh.sa`. Remove any old A or AAAA records on `@`, then add:

   | Type  | Hostname | Value                 |
   | ----- | -------- | --------------------- |
   | A     | @        | 185.199.108.153       |
   | A     | @        | 185.199.109.153       |
   | A     | @        | 185.199.110.153       |
   | A     | @        | 185.199.111.153       |
   | AAAA  | @        | 2606:50c0:8000::153   |
   | AAAA  | @        | 2606:50c0:8001::153   |
   | AAAA  | @        | 2606:50c0:8002::153   |
   | AAAA  | @        | 2606:50c0:8003::153   |
   | CNAME | www      | nfh26.github.io.      |

   The addresses come from GitHub's guide on
   [custom domains for GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

After that, every push to `main` goes live in about a minute.
