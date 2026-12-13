import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    // La PWA: vite-plugin-pwa genera il manifest e il service
    // worker, e aggiunge da solo la registrazione in index.html.
    VitePWA({
      registerType: "autoUpdate", // una versione nuova sostituisce la vecchia da sola
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "HabitForge — le abitudini si forgiano",
        short_name: "HabitForge",
        description: "Abitudini, obiettivi, diario e un coach.",
        lang: "it",
        start_url: "/",
        display: "standalone",
        theme_color: "#05120c",
        background_color: "#05120c",
        icons: [
          { src: "/icone/icona-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
          { src: "/icone/icona-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      },
      workbox: {
        // l'app (HTML, JS, CSS, icone) è precaricata: CACHE FIRST, parte offline
        globPatterns: ["**/*.{js,css,html,svg,png}"],
        // è una SPA: ogni indirizzo (/obiettivi, /diario…) è la stessa index.html
        navigateFallback: "/index.html",
        // i caratteri di Google Fonts: STALE WHILE REVALIDATE
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "google-fonts" },
          },
        ],
      },
    }),
  ],
  build: {
    // Firebase da solo pesa ~660 kB (circa 200 kB compressi): è la libreria,
    // non si divide oltre. Il limite dell'avviso si alza di conseguenza.
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        // Firebase e React in file a parte: cambiano di rado, quindi dopo un
        // aggiornamento dell'app il browser ne tiene la copia in cache.
        codeSplitting: {
          groups: [
            { name: "firebase", test: /node_modules[\\/]@?firebase/ },
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
});
