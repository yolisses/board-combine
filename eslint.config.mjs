import antfu from "@antfu/eslint-config";
// eslint.config.js (flat config, ESLint 9+)
import prettier from "eslint-config-prettier";

export default [
	antfu({
		stylistic: {
			indent: "tab",
			quotes: "single",
			semi: true,
		},

		typescript: true,

		ignores: [
			"build/dist/",
			"coverage/",
			"dist/",
			"node_modules/",
			".eslintcache",
			"debug.log",
		],

		rules: {
			"no-console": ["warn", { allow: ["log", "warn", "error"] }],
		},
	}),
	// your other configs...
	prettier,
];
