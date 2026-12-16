/// <reference types="vitest/config" />
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { VitePWA } from 'vite-plugin-pwa'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
// https://vitejs.dev/config/
export default defineConfig({
	plugins: [
		vue(),
		VitePWA({
			registerType: 'autoUpdate',
			devOptions: {
				enabled: true
			},
			manifest: {
				name: 'meteo',
				short_name: 'meteo',
				description: 'Get weather forecasts for any place in the world!',
				theme_color: '#ffcc00',
				background_color: "#22378b",
				start_url: "/",
				display: "standalone",
				icons: [
					{
						"src": "/android-chrome-192x192.png",
						"sizes": "192x192",
						"type": "image/png",
					},
					{
						"src": "/android-chrome-512x512.png",
						"sizes": "512x512",
						"type": "image/png",
					},
					{
						"src": "/android-chrome-512x512.png",
						"sizes": "512x512",
						"type": "image/png",
						"purpose": "maskable",
					},
				],
			},
		})
	],
	define: {
		// ISO string, formatted for the user's locale in the app. Overridable for reproducible builds (e.g. e2e screenshots).
		BUILD_DATE: JSON.stringify(process.env.BUILD_DATE ?? new Date().toISOString())
	},
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
		},
	},
	build: {
		sourcemap: true,
	},
	test: {
		environment: 'jsdom',
		include: ['src/**/*.spec.ts'],
	},
})
