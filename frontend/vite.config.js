import path from "node:path"
import vue from "@vitejs/plugin-vue"
import frappeui from "frappe-ui/vite"
import { defineConfig } from "vite"

function redirectToApp() {
	return {
		name: "greenwheels-redirect-root",
		configureServer(server) {
			server.middlewares.use((req, res, next) => {
				if (req.url === "/" || req.url === "") {
					res.writeHead(302, { Location: "/greenwheels/" })
					res.end()
					return
				}
				next()
			})
		},
	}
}

export default defineConfig({
	base: "/greenwheels/",
	plugins: [
		redirectToApp(),
		...frappeui({
			frappeProxy: true,
			jinjaBootData: true,
			lucideIcons: true,
			frontendRoute: "/greenwheels",
			buildConfig: {
				outDir: "../greenwheels/public/greenwheels",
				indexHtmlPath: "../greenwheels/www/greenwheels.html",
				emptyOutDir: true,
				sourcemap: true,
			},
		}),
		vue(),
	],
	build: {
		chunkSizeWarningLimit: 1500,
		outDir: "../greenwheels/public/greenwheels",
		emptyOutDir: true,
		target: "es2015",
		sourcemap: true,
	},
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "src"),
			"tailwind.config.js": path.resolve(__dirname, "tailwind.config.js"),
		},
	},
	optimizeDeps: {
		include: ["feather-icons", "highlight.js/lib/core", "interactjs"],
		exclude: ["frappe-ui"],
	},
	server: {
		allowedHosts: true,
		open: "/greenwheels/",
	},
})
