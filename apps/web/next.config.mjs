/**
 * Static export for GitHub Pages: no SSR, no API routes, unoptimized images.
 *
 * NEXT_PUBLIC_BASE_PATH is only needed when serving from
 * username.github.io/<repo> without a custom domain (set it to "/<repo>").
 * With a custom domain (CNAME), leave it unset.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
