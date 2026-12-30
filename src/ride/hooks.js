import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

/** Size of an element, so drawings can keep their labels at a readable size. */
export function useSize(initialWidth, initialHeight = 0) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: initialWidth, height: initialHeight });
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width) setSize({ width: Math.round(width), height: Math.round(height) });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

const subscribe = (cb) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

export function useHash() {
  return useSyncExternalStore(subscribe, () => window.location.hash.slice(1));
}

/**
 * Android can enlarge text without telling the layout, and that includes text sized to
 * the screen. This measures by how much, so the giant number can stop at the edge.
 */
export function useTextZoom() {
  useLayoutEffect(() => {
    const probe = document.createElement('span');
    probe.className = 'text-probe';
    document.body.append(probe);
    const zoom = parseFloat(getComputedStyle(probe).fontSize) / 100;
    probe.remove();
    if (zoom > 0) document.documentElement.style.setProperty('--text-zoom', zoom);
  }, []);
}
