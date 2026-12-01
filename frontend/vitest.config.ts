import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [react()],
    test: {
        environment: "jsdom",
        globals: false,
        setupFiles: ["./src/tests/setup.ts"],
        include: ["src/**/*.test.{ts,tsx}"],
        clearMocks: true,
        restoreMocks: true,
        coverage: {
            provider: "v8",
            reporter: ["text", "html"],
            include: ["src/**/*.{ts,tsx}"],
            exclude: [
                "src/tests/**",
                "src/**/*.test.{ts,tsx}",
                "src/main.tsx",
                "src/vite-env.d.ts",
                "src/types/**"
            ]
        }
    }
});