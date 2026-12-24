import { getModuleByPath } from '../config/modules.js';
import { setState } from '../state/store.js';

/**
 * Hash-based router for seamless compatibility across:
 * - Local Vite dev server
 * - Subpath hosting (e.g., GitHub Pages)
 * - Capacitor Android WebView
 */
export function parseCurrentHash() {
  const raw = window.location.hash || '#/';
  const cleaned = raw.startsWith('#') ? raw.slice(1) : raw;
  const normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return getModuleByPath(normalized).path;
}

export function navigate(path) {
  const target = getModuleByPath(path).path;
  const nextHash = `#${target}`;
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash;
  } else {
    setState({ currentPath: target, drawerOpen: false });
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function startRouter(onRouteChange) {
  const handleChange = () => {
    const path = parseCurrentHash();
    setState({ currentPath: path, drawerOpen: false });
    if (onRouteChange) onRouteChange(path);
  };

  window.addEventListener('hashchange', handleChange);
  handleChange();

  return () => window.removeEventListener('hashchange', handleChange);
}
