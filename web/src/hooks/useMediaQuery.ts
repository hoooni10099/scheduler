import { useEffect, useState } from "react";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const mql = window.matchMedia(query);
    setMatches(mql.matches); // re-sync in case `query` changed since the initial render
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

/** PRD 4: 768px 미만은 모바일 레이아웃. */
export function useIsMobile(): boolean {
  return useMediaQuery("(max-width: 767px)");
}
