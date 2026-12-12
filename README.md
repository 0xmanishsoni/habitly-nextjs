# Habitly Website

The Next.js and TypeScript marketing website for Habitly, a habit tracker with daily check-ins, streaks, and focus sessions.

![Habitly homepage](docs/screenshots/desktop.png)

## Desktop previews

<p align="center">
  <a href="docs/screenshots/desktop-tour.png"><img src="docs/screenshots/desktop-tour.png" width="49%" alt="Interactive product tour"></a>
  <a href="docs/screenshots/desktop-use-cases.png"><img src="docs/screenshots/desktop-use-cases.png" width="49%" alt="Fitness routines in dark mode"></a>
</p>

<p align="center">
  <a href="docs/screenshots/desktop-pricing.png"><img src="docs/screenshots/desktop-pricing.png" width="49%" alt="Pricing plans"></a>
  <a href="docs/screenshots/desktop-blog.png"><img src="docs/screenshots/desktop-blog.png" width="49%" alt="Blog"></a>
</p>

<p align="center">
  <a href="docs/screenshots/desktop-integrations.png"><img src="docs/screenshots/desktop-integrations.png" width="49%" alt="Integrations"></a>
  <a href="docs/screenshots/desktop-download.png"><img src="docs/screenshots/desktop-download.png" width="49%" alt="App download"></a>
</p>

<details>
<summary>All features</summary>

![Feature overview](docs/screenshots/desktop-features.png)

</details>

## Mobile previews

<p align="center">
  <a href="docs/screenshots/streaks.png"><img src="docs/screenshots/streaks.png" width="32%" alt="Streak calendar"></a>
  <a href="docs/screenshots/focus.png"><img src="docs/screenshots/focus.png" width="32%" alt="Focus timer in dark mode"></a>
  <a href="docs/screenshots/insights.png"><img src="docs/screenshots/insights.png" width="32%" alt="Weekly insights"></a>
</p>

## Local development

Requires Node.js 22+ and npm.

```sh
git clone https://github.com/0xmanishsoni/habitly-nextjs.git
cd habitly-nextjs
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Production

Run `npm run typecheck` to check types and `npm run build` to generate the static site in `out/`.
