import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'

// Screenshots differ across OSes (fonts, anti-aliasing): always run visual tests
// in the official Playwright container, see `npm run test:e2e:docker`.
export default defineConfig({
	testDir: './e2e',
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'html',
	snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{projectName}/{arg}{ext}',
	use: {
		baseURL: 'http://localhost:4173',
		trace: 'on-first-retry',
		locale: 'fr-FR',
		timezoneId: 'Europe/Paris',
		// The PWA service worker would bypass page.route() mocks.
		serviceWorkers: 'block',
	},
	projects: [
		{ name: 'chromium', use: devices['Desktop Chrome'] },
		{ name: 'firefox', use: devices['Desktop Firefox'] },
		{ name: 'mobile-chrome', use: devices['Pixel 5'] },
	],
	webServer: {
		command: 'npm run build-only && npm run preview -- --port 4173 --strictPort',
		port: 4173,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
		// Fixed build date, so the settings screenshots can show it.
		env: { BUILD_DATE: '2026-06-15T10:00:00Z' },
	},
})
