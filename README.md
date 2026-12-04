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

Posts live in `_posts` and projects in `_projects`, as markdown with front
matter. `npm run content` (run automatically before `dev` and `build`) turns
them into JSON under `src/content`, which is generated and not committed. Each
post becomes its own small chunk, loaded when the post is opened.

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
