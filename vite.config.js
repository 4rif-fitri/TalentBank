import { defineConfig } from "vite";
import laravel from "laravel-vite-plugin";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    server: {
        host: "127.0.0.1",
        port: 5173,
        strictPort: true,
        origin: "http://127.0.0.1:5173",

        cors: {
            origin: "http://127.0.0.1:8000",
        },

        hmr: {
            host: "127.0.0.1",
            protocol: "ws",
        },
    },

    plugins: [
        laravel({
            input: [
                "resources/css/student.css",
                "resources/js/pages/student/app.jsx",

                "resources/css/recruiter.css",
                "resources/js/recruiter/app.jsx",
            ],
            refresh: true,
        }),

        react(),
        tailwindcss(),
    ],
});
