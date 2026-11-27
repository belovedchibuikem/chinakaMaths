import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ChinkaMathsSteps",
    short_name: "ChinkaMaths",
    description: "Making mathematics easy to learn for primary school.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#6A38E0",
    theme_color: "#6A38E0",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
