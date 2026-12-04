import type { NextConfig } from "next";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

// semantic-release writes the release version into package.json during CI, right before the build. A run on main
// that releases nothing (a re-run, or a commit like docs: or ci:) still has the placeholder, so it takes the latest
// release tag instead, rather than calling the live site "dev".
let { version } = JSON.parse(readFileSync("./package.json", "utf8")) as {
  version: string;
};
if (
  version.startsWith("0.0.0") &&
  process.env.GITHUB_REF === "refs/heads/main"
) {
  try {
    version = execSync("git describe --tags --abbrev=0 --match 'v[0-9]*'", {
      encoding: "utf8",
    })
      .trim()
      .replace(/^v/, "");
  } catch {
    // no tags yet: stays "dev"
  }
}

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_APP_VERSION: version },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
