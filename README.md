# CoreX — Premium Training Club

Responsive landing page built with React 19, Vite 8, Tailwind CSS 4 and GSAP.

## Development

```sh
pnpm install
pnpm dev
```

Open [localhost:5173](http://localhost:5173). Run `pnpm lint` and `pnpm build` before deployment. Serve the resulting `dist/` directory from the site root. Use `pnpm preview` to inspect the production build locally.

## Content and assets

- `src/app/data/homeData.js` contains membership prices, member stories and FAQs.
- `src/app/data/club.js` contains sample programs, trial options, tour stops and journal entries. Each trial key matches a plan name.
- `src/app/components/Hero.jsx` contains club stats and illustrative heart rates. The heart-rate and session charts use sample data.
- The athlete portraits, club photos, and member headshots are AI-generated local WebP assets (the older Unsplash photos and `public/club/credits.txt` are retained in git history at `5ba51f6`). Font licenses are in `public/fonts/`.

The tour is a photo slideshow. The visit planner generates a text file in the browser. It does not store personal information, reserve sessions or process payments. Confirm sample program details and the reception process with the club before publishing.
