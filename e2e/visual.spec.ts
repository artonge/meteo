import { test, expect, type Page } from '@playwright/test'

const NOW = new Date('2026-06-15T10:00:00+02:00')
const city = { id: 2988507, name: 'Paris', latitude: 48.85, longitude: 2.35, countryCode: 'FR', population: 2138551 }

// Deterministic fake open-meteo response covering 5 days of hourly data.
function fakeForecast() {
	const hours = Array.from({ length: 5 * 24 }, (_, i) => i)
	const time = hours.map(i => `2026-06-${String(15 + Math.floor(i / 24)).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}:00`)
	const wave = (i: number, period: number, amplitude: number, base: number) => Math.round((base + amplitude * Math.sin(2 * Math.PI * i / period)) * 10) / 10
	const codes = [0, 1, 2, 3, 61, 80, 95]

	return {
		hourly: {
			time,
			weather_code: hours.map(i => codes[Math.floor(i / 6) % codes.length]),
			temperature_2m: hours.map(i => wave(i - 9, 24, 6, 20)),
			relativehumidity_2m: hours.map(i => wave(i, 24, 20, 60)),
			apparent_temperature: hours.map(i => wave(i - 9, 24, 6, 19)),
			precipitation: hours.map(i => Math.max(0, wave(i, 30, 3, 0))),
			// Last day is snowy, to cover snow bar colours.
			rain: hours.map(i => i >= 96 ? 0 : Math.max(0, wave(i, 30, 3, 0))),
			showers: hours.map(() => 0),
			snowfall: hours.map(i => i >= 96 ? Math.max(0, wave(i, 30, 3, 0)) : 0),
			precipitation_probability: hours.map(i => Math.max(0, Math.round(wave(i, 30, 80, 10)))),
			cloudcover: hours.map(i => Math.round(wave(i, 40, 50, 50))),
			cloudcover_low: hours.map(i => Math.round(wave(i, 20, 30, 30))),
			cloudcover_mid: hours.map(i => Math.round(wave(i, 35, 30, 30))),
			cloudcover_high: hours.map(i => Math.round(wave(i, 50, 30, 30))),
			visibility: hours.map(() => 24000),
			windspeed_10m: hours.map(i => wave(i, 18, 8, 12)),
			winddirection_10m: hours.map(i => (i * 15) % 360),
			pressure_msl: hours.map(i => wave(i, 72, 8, 1015)),
		},
		hourly_units: {
			weather_code: 'wmo code', temperature_2m: '°C', relativehumidity_2m: '%', apparent_temperature: '°C',
			precipitation: 'mm', rain: 'mm', showers: 'mm', snowfall: 'cm', precipitation_probability: '%',
			cloudcover: '%', cloudcover_low: '%', cloudcover_mid: '%', cloudcover_high: '%', visibility: 'm',
			windspeed_10m: 'km/h', winddirection_10m: '°', pressure_msl: 'hPa',
		},
		daily: {
			time: time.filter((_, i) => i % 24 === 0).map(t => t.slice(0, 10)),
			sunrise: time.filter((_, i) => i % 24 === 0).map(t => `${t.slice(0, 10)}T05:47`),
			sunset: time.filter((_, i) => i % 24 === 0).map(t => `${t.slice(0, 10)}T21:55`),
		},
	}
}

// A fixed clock freezes animations (e.g. switching charts), pass `animated` to let tests advance time with clock.runFor().
async function setup(page: Page, { animated = false } = {}) {
	await (animated ? page.clock.install({ time: NOW }) : page.clock.setFixedTime(NOW))
	await page.addInitScript(c => localStorage.setItem('selectedCity', c), JSON.stringify(city))
	await page.route('https://api.open-meteo.com/v1/forecast**', route => route.fulfill({ json: fakeForecast() }))
	await page.route('https://geocoding-api.open-meteo.com/**', route => route.fulfill({ json: { results: [] } }))
}

test('forecast', async ({ page }) => {
	await setup(page)
	await page.goto('/')
	await expect(page.locator('canvas').first()).toBeVisible()
	await expect(page).toHaveScreenshot('forecast.png')
})

test('city search focused', async ({ page }) => {
	await setup(page)
	await page.goto('/')
	await page.locator('.vs__search').click()
	await expect(page).toHaveScreenshot('city-search.png')
})

test('forecast dark', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' })
	await setup(page)
	await page.goto('/')
	await expect(page.locator('canvas').first()).toBeVisible()
	await expect(page).toHaveScreenshot('forecast-dark.png')
})

for (const [index, tab] of ['wind', 'cloud', 'pressure'].entries()) {
	test(`forecast ${tab}`, async ({ page }) => {
		await setup(page, { animated: true })
		await page.goto('/')
		await expect(page.locator('canvas').first()).toBeVisible()
		await page.locator('.bottom-menu .menu-item').nth(index + 1).click()
		await page.clock.runFor(2000)
		await expect(page).toHaveScreenshot(`forecast-${tab}.png`)
	})
}

const maskBuildDate = (page: Page) => ({ mask: [page.locator('.build-date')] })

test('settings', async ({ page }) => {
	await setup(page)
	await page.goto('/settings')
	await expect(page).toHaveScreenshot('settings.png', maskBuildDate(page))
})

test('settings dark', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' })
	await setup(page)
	await page.goto('/settings')
	await expect(page).toHaveScreenshot('settings-dark.png', maskBuildDate(page))
})

test('settings add models dialog', async ({ page }) => {
	await setup(page)
	await page.goto('/settings')
	await page.locator('.models__add-button').click()
	await expect(page).toHaveScreenshot('settings-dialog.png')
})
