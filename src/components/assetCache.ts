import { useEffect, useState } from 'react';

type AssetStatus = 'loading' | 'loaded' | 'missing';

const assetStatusCache = new Map<string, AssetStatus>();

/**
 * Tracks optional `.webp` asset availability so missing fallback slots
 * never flash broken image icons or spam repeated probes on re-render.
 */
export function useOptionalAsset(src: string): {
  status: AssetStatus;
  onLoad: () => void;
  onError: () => void;
} {
  const [status, setStatus] = useState<AssetStatus>(() => {
    return assetStatusCache.get(src) ?? 'loading';
  });

  useEffect(() => {
    const cached = assetStatusCache.get(src);
    setStatus(cached ?? 'loading');
  }, [src]);

  const onLoad = () => {
    assetStatusCache.set(src, 'loaded');
    setStatus('loaded');
  };

  const onError = () => {
    assetStatusCache.set(src, 'missing');
    setStatus('missing');
  };

  return { status, onLoad, onError };
}

/**
 * Clears the cached asset status map (useful in tests or after asset hot-swap).
 */
export function clearOptionalAssetCache(): void {
  assetStatusCache.clear();
}

/**
 * Strips colons from React `useId()` so SVG `url(#...)` references stay
 * safe across older Android WebViews.
 */
export function sanitizeSvgId(rawId: string): string {
  return rawId.replace(/[^a-zA-Z0-9_-]/g, '');
}
