import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import laravel from "laravel-vite-plugin";
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [
        laravel({
            input: [
                "resources/css/app.css",
                "resources/js/app.tsx",
                "resources/js/website.tsx",
            ],
            ssr: "resources/js/ssr.tsx",
            refresh: true,
            // Include module frontend files
            buildDirectory: "build",
        }),
        react(),
        tailwindcss(),
    ],
    esbuild: {
        jsx: "automatic",
    },
    // Pre-bundle icon sets used only on lazily loaded pages, so the dev server
    // doesn't have to re-optimize (and reload) the first time they are opened.
    optimizeDeps: {
        include: ["react-icons/fa6"],
    },
    resolve: {
        alias: {
            "@": resolve(__dirname, "resources/js"),
            "ziggy-js": resolve(__dirname, "vendor/tightenco/ziggy"),
        },
    },
});
