# www.benjanes.com

A React blog with folding route transitions, originally built in 2017 and
brought up to date with React 19, Vite, GSAP 3, React Router and Redux Toolkit.

## Working on it

```sh
npm install
npm run dev       # builds content, then starts Vite at http://localhost:5173
npm run build     # builds content, then writes the static site to dist/
npm run preview   # serves dist/ locally
```

## Content

Posts live in `_posts` and work entries in `_work`, as markdown with front
matter. `npm run content` (run automatically before `dev` and `build`) turns
them into JSON under `src/content`, which is generated and not committed. Each
post becomes its own small chunk, loaded when the post is opened.

The blog is off the home menu for now (its spot is "other"), but `/blog` and
post URLs still work.

Cards on the "other" page live in `_other`, in file order. A card with only
`title`, `desc` and links (`mainLink`, `ghLink`, `cpLink`) behaves like a
work card. Any of these cards can also show a picture, `img`, such as
`/img/work/tetris.jpg` from `public/img/work`. A card with `view: <name>` opens `/other/<name>`, which renders
the default export of `src/other/<name>/index.jsx`, loaded only when opened.
The content build fails if a card names a view that doesn't exist.
A view that is a whole page, with its own transitions, is
`src/other/<name>/page.jsx` instead; `src/other/running` is one.

## Strava photos

The "things seen while running" page shows photos from recent public runs on
Strava. `npm run strava` copies them into `public/strava` and writes
`src/other/running/photos.json`; commit both. The build never calls Strava.
Only runs visible to Everyone are used, and saved photos are resized with
their metadata (GPS included) removed.

Setting up, once:

1. Create an API app at https://www.strava.com/settings/api, with its
   Authorization Callback Domain set to `localhost`.
2. Copy `.env.example` to `.env` (git-ignored) and fill in the app's client ID
   and secret.
3. `npm run strava:auth`, open the link it prints, and approve. This saves a
   refresh token to `.env`.

Strava's brand guidelines ask for a "View on Strava" link wherever its data is
shown, which each photo has.

## Instagram pictures

The "pictures made while seated" page shows the first picture of each recent
Instagram post that isn't only video. Instagram's API only serves professional
accounts, so they come from a data export instead: in Instagram, Accounts
Center, Your information and permissions, Download your information; choose
the account, "Some of your information", Posts, format JSON, high media
quality (JSON or HTML both work). When it arrives,

    npm run instagram -- ~/Downloads/<the export, zip or folder>

copies the pictures into `public/instagram` and writes
`src/other/seated/photos.json`; commit both. Exports don't include posts'
URLs, so each picture links to the profile.

## Route transitions

Each page is a class component with `componentWillEnter(done)`,
`componentWillLeave(done)` and, optionally, `componentWillAppear(done)`, which
run GSAP timelines. `src/components/TransitionGroup.jsx` keeps the page that is
leaving mounted until its animation calls `done`, the way React 15's
`react-addons-transition-group` did. App resolves the route itself (see
`src/routes.js`) so that the leaving page keeps its old props.

## Hosting

`dist/` is a static site. For hosts that serve `404.html` for unknown paths
(GitHub Pages, for one), `public/404.html` saves the requested URL and
redirects to `/`, and a script in `index.html` restores it, so deep links work.
