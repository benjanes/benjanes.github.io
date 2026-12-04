import { matchPath } from 'react-router';
import Home from './components/pages/Home';
import Blog from './components/pages/Blog';
import Other from './components/pages/Other';
import OtherEntry from './components/pages/OtherEntry';
import About from './components/pages/About';
import Projects from './components/pages/Projects';
import Contact from './components/pages/Contact';
import BlogPost from './components/pages/BlogPost';
import { subCarousels } from './components/pages/CardCarousel';

// An other view that is a whole page, with its own transitions, lives at
// src/other/<name>/page.jsx and is routed at /other/<name>. Other views
// (src/other/<name>/index.jsx) are shown inside OtherEntry.
const otherPages = Object.entries(import.meta.glob('./other/*/page.jsx', { eager: true, import: 'default' }))
  .map(([file, Component]) => ({ path: `/other/${file.split('/').at(-2)}`, Component }));

// App renders pages itself (not through <Routes>) so that the page leaving
// can stay mounted, with its old props, while it plays its exit animation.
const routes = [
  { path: '/', Component: Home },
  { path: '/blog', Component: Blog },
  { path: '/other', Component: Other },
  ...otherPages,
  { path: '/other/:view', Component: OtherEntry },
  { path: '/about', Component: About },
  { path: '/projects', Component: Projects },
  { path: '/contact', Component: Contact },
  { path: '/:year/:month/:day/:filename', Component: BlogPost },
];

for (const { path, Component } of routes) {
  if (Component.parentCarousel) subCarousels.set(path, Component);
}

export function resolveRoute(pathname) {
  for (const { path, Component } of routes) {
    const match = matchPath(path, pathname);
    if (match) return { Component, params: match.params };
  }
  // Unknown paths show the home menu, as before.
  return { Component: Home, params: {} };
}
