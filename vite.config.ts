import { defineConfig } from "vite";

export default defineConfig({
	// Relative URLs, so the build works under any GitHub Pages project path.
	base: "./",
	build: {
		rolldownOptions: {
			input: { game: "index.html", check: "check/index.html" },
		},
		// Jolt's WASM is embedded in its script, which alone is about 3 MB.
		chunkSizeWarningLimit: 4000,
	},
});
