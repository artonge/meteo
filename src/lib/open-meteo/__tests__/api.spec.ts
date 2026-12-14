import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { fetchForecast, getWeatherIconName } from '../api'
import { useWeatherModelsStore } from '@/stores/weatherModels'

describe('getWeatherIconName', () => {
	it('uses day icons during the day and night icons at night', () => {
		expect(getWeatherIconName(0, new Date(2026, 0, 1, 12))).toBe('clearsky_day')
		expect(getWeatherIconName(0, new Date(2026, 0, 1, 22))).toBe('clearsky_night')
		// No night variant: falls back to the day icon.
		expect(getWeatherIconName(3, new Date(2026, 0, 1, 2))).toBe('cloudy')
	})
})

describe('fetchForecast', () => {
	beforeEach(() => {
		localStorage.clear()
		setActivePinia(createPinia())
	})

	it('falls back to per-model values when the merged value is missing', async () => {
		useWeatherModelsStore().enabled = ['icon_d2', 'gfs_global']

		vi.stubGlobal('fetch', vi.fn(async () => Response.json({
			hourly: {
				time: ['2026-01-01T00:00', '2026-01-01T01:00'],
				temperature_2m_icon_d2: [null, 2],
				temperature_2m_gfs_global: [5, 6],
			},
			hourly_units: { temperature_2m_gfs_global: '°C' },
			daily: { time: ['2026-01-01'], sunrise: ['2026-01-01T08:00'], sunset: ['2026-01-01T17:00'] },
		})))

		const forecast = await fetchForecast(48.8, 2.3, 1)

		expect(forecast.hourly.map(h => h.temperature)).toEqual([5, 2])
		expect(forecast.units.temperature).toBe('°C')
		expect(forecast.daily[0].sunrise).toBe('2026-01-01T08:00')
		vi.unstubAllGlobals()
	})
})
