import { matchPath } from 'react-router';
import Home from './components/pages/Home';
import Blog from './components/pages/Blog';
import About from './components/pages/About';
import Projects from './components/pages/Projects';
import Contact from './components/pages/Contact';
import BlogPost from './components/pages/BlogPost';

// App renders pages itself (not through <Routes>) so that the page leaving
// can stay mounted, with its old props, while it plays its exit animation.
const routes = [
  { path: '/', Component: Home },
  { path: '/blog', Component: Blog },
  { path: '/about', Component: About },
  { path: '/projects', Component: Projects },
  { path: '/contact', Component: Contact },
  { path: '/:year/:month/:day/:filename', Component: BlogPost },
];

export function resolveRoute(pathname) {
  for (const { path, Component } of routes) {
    const match = matchPath(path, pathname);
    if (match) return { Component, params: match.params };
  }
  // Unknown paths show the home menu, as before.
  return { Component: Home, params: {} };
}
