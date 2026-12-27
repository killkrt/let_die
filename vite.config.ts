import { defineConfig } from "vitest/config";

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
	test: {
		// Only this checkout's own tests: the main one also holds the worktrees of other sessions, under .claude/.
		include: ["src/**/*.test.ts"],
	},
});
