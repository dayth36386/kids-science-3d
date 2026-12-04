/** Who made the site, shown at the end of each page and in the page metadata. */
export const AUTHOR = {
  name: "Dechawiwatwong Detchang",
  url: "https://github.com/dayth36386",
};

/** The live address, for links in social previews and search results. */
export const SITE_URL = "https://kids-science-3d.vercel.app";

/** The released version, as "v1.2.0". CI fills it in from the latest release; anywhere else it says "dev". */
const released = process.env.NEXT_PUBLIC_APP_VERSION ?? "";
export const VERSION =
  !released || released.startsWith("0.0.0") ? "dev" : `v${released}`;

/** What changed in each version. */
export const RELEASES_URL =
  "https://github.com/dayth36386/kids-science-3d/releases";
