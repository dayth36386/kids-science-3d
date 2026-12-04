/** A real photo shown beside a lesson step, with what it shows and who took it. */
export type Photo = {
  /** under /public, e.g. "/sky/photos/sun.webp" */
  src: string;
  width: number;
  height: number;
  /** what the photo shows, in both languages */
  caption: { th: string; en: string };
  /** who took it, as the licence asks them to be credited */
  by: string;
  /** e.g. "CC BY-SA 4.0", "CC0" or "Public domain" */
  license: string;
  licenseUrl?: string;
  /** the photo's page on Wikimedia Commons */
  source: string;
};
