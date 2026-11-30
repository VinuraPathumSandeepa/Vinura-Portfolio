# Vinura Pathum Sandeepa — Portfolio

A responsive personal portfolio built with React, TypeScript, Vite, Tailwind CSS v4, Motion for React, and Lucide React.

Live website: [vinura-portfolio-lyart.vercel.app](https://vinura-portfolio-lyart.vercel.app/)

## Run locally

```bash
npm install
npm run dev
```

Checks:

```bash
npm run build
npm run lint
```

## Direct contact form

The contact section uses [Web3Forms](https://docs.web3forms.com/getting-started/api-reference) to deliver messages without opening an email app. Obtain your own access key, copy `.env.example` to `.env.local`, and set `VITE_WEB3FORMS_ACCESS_KEY`. The `.env.local` file is ignored by Git. The access key is included in client-side code, so use only the Web3Forms access key here, never a private email credential.

In Vercel, add `VITE_WEB3FORMS_ACCESS_KEY` under the project's Environment Variables for Production and Preview, then redeploy. Enable hCaptcha for the form in the Web3Forms dashboard; the form loads Web3Forms' CAPTCHA script only when the Contact section approaches the viewport. Until a real key is configured, the send action is disabled and the email link remains available. For local UI testing without sending email, start the Vite development server with `VITE_WEB3FORMS_ACCESS_KEY=local-qa-mock`; `qa-fail@example.test` simulates a failed submission. This mock works only in development and must not be used as a Vercel key.

## Content and links

- **Portrait:** The hero uses `public/images/profile-identity.png`, falls back to `public/images/profile.jpg`, and shows a neutral VP placeholder only if both files fail to load.
- **Project destinations:** Set each `repositoryUrl` or `demoUrl` in `src/data/portfolio.ts` to a verified URL. GemoraAI's deployed website, APK path, and case-study link are configured there. Unset project links are hidden.
- **Social profiles:** Set the `url` for GitHub, LinkedIn, and Portfolio in `src/data/portfolio.ts`. Unset links are hidden.
- **Résumé:** The download points to `public/resume.pdf` through `resumeUrl` in `src/data/portfolio.ts`.
- **Content:** Project descriptions, skills, and social links are centralized in `src/data/portfolio.ts`; the main page copy is in `src/App.tsx`.

## GemoraAI case study

The case study is available at `/?case-study=gemora-ai`. Its query-based URL works on a static Vite deployment after refresh without a server rewrite. The Back to Projects link returns to `/#projects`.

The 11 genuine screenshots are stored in `public/images/projects/gemora/` and configured in `src/data/portfolio.ts`. The gallery groups them into Buyer Web Experience (`homepage.png`, `web-buyer-dashboard.png`, `web-buyer-featured-gems.png`, `web-buyer-marketplace.png`), Seller Web Experience (`seller-dashboard.png`, `seller-my-listings.png`), Gemologist Verification & AI Analysis (`gemologist-verification.png`, `ai-analysis.png`), and Flutter Mobile Application (`mobile-marketplace.png`, `mobile-guest-home.png`, `mobile-splash.png`). Missing files are omitted without showing broken images. Other projects retain their illustrative concept visuals.

The Android download uses the verified GitHub Release asset URL configured in `src/data/portfolio.ts`. The original local APK remains ignored by Git.

## Search visibility

`public/robots.txt` allows crawling and points to `public/sitemap.xml`. The sitemap lists the homepage and both directly accessible case studies. Vite serves the same initial HTML for all three URLs; React renders route-specific content and sets each page's canonical URL after loading. The homepage includes Person, ProfilePage, and WebSite structured data. Search indexing depends on Google's crawl and render decisions and must be checked in Search Console.

To verify ownership, create a **URL-prefix** property for `https://vinura-portfolio-lyart.vercel.app/` in Google Search Console. When Google supplies an HTML verification file, place that exact file in `public/`, deploy it, confirm it loads at the site root, then click Verify. Alternatively, add Google's exact verification meta tag to `index.html`, deploy, and verify. Keep the file or tag in place. Do not add a placeholder verification token.

After verification, submit `https://vinura-portfolio-lyart.vercel.app/sitemap.xml` in Search Console's Sitemaps section. Use URL Inspection to test the homepage and both case-study URLs, inspect their rendered HTML and selected canonicals, and request indexing if appropriate.
