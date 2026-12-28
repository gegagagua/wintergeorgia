import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "georgiawinter",
    short_name: "georgiawinter",
    description: "Transfers to Georgia's ski resorts",
    start_url: "/",
    display: "browser",
    background_color: "#0E1620",
    theme_color: "#0E1620",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
