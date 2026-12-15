import createMDX from "@next/mdx";
import remarkInArticleAds from "./lib/remark-in-article-ads.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export for Cloudflare Pages (wrangler.toml: pages_build_output_dir = "./out").
  output: "export",
  trailingSlash: true,
  typedRoutes: true,
  images: {
    // A static export has no image optimizer; images are already pre-sized PNG/WebP files.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com"
      },
      {
        protocol: "https",
        hostname: "source.unsplash.com"
      }
    ]
  },
  pageExtensions: ["ts", "tsx", "js", "jsx", "mdx"]
};

const withMDX = createMDX({
  options: {
    providerImportSource: "@/mdx-components",
    // In-article ads between paragraphs of every article (see the plugin for the placement rules).
    remarkPlugins: [remarkInArticleAds]
  }
});

export default withMDX(nextConfig);
