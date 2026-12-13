import type { MetadataRoute } from "next";
import messages from "@/messages/ru.json";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: messages.common.appName,
    short_name: messages.common.appName,
    description: messages.meta.description,
    lang: "ru",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0f766e",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
