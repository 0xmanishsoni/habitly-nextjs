# Habitly

A responsive Next.js website for a habit-tracking app. Visitors can check off a habit, explore a streak calendar, and try a focus timer directly inside the phone preview.

**[Run locally](#run-locally)** · **[Mobile previews](#mobile-previews)** · **[Customize the site](#customize-the-site)** · **[Download ZIP](https://github.com/0xmanishsoni/habitly-nextjs/archive/refs/heads/main.zip)**

[![Habitly desktop homepage with an interactive phone, daily checklist and year-long activity grid](docs/screenshots/desktop.png)](docs/screenshots/desktop.png)

## Run locally

Use Git, Node.js 22 or later, and npm. The demo runs without an API key or database.

```sh
git clone https://github.com/0xmanishsoni/habitly-nextjs.git
cd habitly-nextjs
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open [Habitly on your computer](http://127.0.0.1:3000). If you downloaded the ZIP, extract it, open a terminal in the folder containing `package.json`, and start with `npm ci`.

**Try it first.** Tap an unfinished habit in the phone on the homepage. Watch the daily total change, then scroll to **How it works** to explore the four screens. Use the theme button in the header to switch between light and dark mode.

## Mobile previews

| Streaks | Focus · Dark mode | Insights |
| :---: | :---: | :---: |
| [![Calendar showing a 214-day streak](docs/screenshots/streaks.png)](docs/screenshots/streaks.png) | [![Deep reading countdown with a circular progress indicator](docs/screenshots/focus.png)](docs/screenshots/focus.png) | [![Weekly completion chart and best time of day](docs/screenshots/insights.png)](docs/screenshots/insights.png) |
| Follow the activity grid day by day. | Pause the timer or add five minutes. | Switch between weekly and monthly trends. |

## What’s included

- **46 static routes** covering the landing page, blog, help articles, and more.
- **Interactive demos** for daily check-ins, focus sessions, pricing, and FAQs.
- **Scroll animations** with a pinned product tour, animated counters, and a moving download preview.
- **Next.js 16, React 19, and Lenis** with local fonts and images.

## Customize the site

| To change | Start here |
| --- | --- |
| Homepage copy, pricing, and download links | [Homepage sections](content/home/) |
| Page titles and section order | [Page index](data/pages.json) |
| Phone screens and interactions | [Phone component](app/components/Phone.jsx) and [screen markup](data/screens.json) |
| Scroll timing and transitions | [ScrollMotion.jsx](app/components/ScrollMotion.jsx) |
| Responsive layout and phone sizing | [layout.css](app/layout.css) |
| Fonts and blog images | [Public assets](public/) |

## Build and publish

```sh
npm run build
```

Publish the contents of `out/` to a static host. The export includes the HTML, CSS, JavaScript, fonts, and images.

**Before launch**, replace the sample store links, ratings, and testimonials with your own. Forms show local feedback and the phone uses demo data. Connect your own services to collect submissions or save progress across visits.

Design reference · [Habitly mobile app template](https://mobile-app-template-black.vercel.app/)
