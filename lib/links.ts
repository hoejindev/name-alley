export const SITE = "https://name-alley.vercel.app";
export const REPOSITORY = "https://github.com/hoejindev/name-alley";
const GENRANK = "https://www.genrank.com/ko-kr";

export const genrankHome = GENRANK;
export const questionLink = (slug: string) => `${GENRANK}/q/${encodeURIComponent(slug)}`;
export const entityLink = (slug: string) => `${GENRANK}/e/${encodeURIComponent(slug)}`;
export const tradePath = (trade: string) => `/trade/${encodeURIComponent(trade)}`;
export const alleyPath = (name: string) => `/alley/${encodeURIComponent(name)}`;
