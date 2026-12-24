import { getModuleByPath } from '../config/modules.js';
import { getRegisterByPath } from '../config/registers.js';
import { setState } from '../state/store.js';

export function resolveRoute(path) {
  const reg = getRegisterByPath(path);
  if (reg) return { type: 'register', path: reg.path, target: reg };
  const mod = getModuleByPath(path);
  return { type: 'module', path: mod.path, target: mod };
}

export function parseCurrentHash() {
  const raw = window.location.hash || '#/';
  const cleaned = raw.startsWith('#') ? raw.slice(1) : raw;
  const normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return resolveRoute(normalized).path;
}

export function navigate(path) {
  const target = resolveRoute(path).path;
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
