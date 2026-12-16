import { Chart, type Plugin } from 'chart.js'

import type { WeatherIconsOptions } from './index.d'
import { getWeatherIconName } from '@/lib/open-meteo'

const iconImageCache = new Map<string, HTMLImageElement>()

export const weatherIcons: Plugin = {
	id: 'weatherIcons',

	afterDraw(chart, args, options: WeatherIconsOptions) {
		const scaleX = chart.scales.x
		const firstHourlyForecast = options.forecast.hourly[0]
		if (scaleX === undefined || firstHourlyForecast === undefined) {
			return
		}

		const ctx = chart.ctx
		const iconWidth = 30
		const firstPixel = scaleX.getPixelForValue(firstHourlyForecast.time.getTime())
		let lastPixelDraw: number | undefined = undefined

		options.forecast.hourly.filter(({ time }) => {
			const timestamp = time.getTime()
			const pixel = scaleX.getPixelForValue(timestamp)

			// Prevent first icon to be partially drawn outside of the canvas.
			if (pixel < firstPixel + iconWidth / 2) {
				return false
			}

			// One row of icons, a full icon width apart: skip hours that would overlap the previous icon.
			if (lastPixelDraw !== undefined && Math.abs(pixel - lastPixelDraw) < iconWidth) {
				return false
			}

			lastPixelDraw = pixel
			return true
		}).forEach(({ time, weatherCode }) => {
			const timestamp = time.getTime()
			const pixel = scaleX.getPixelForValue(timestamp)

			// Don't draw icons that are outside of the canvas.
			if (pixel < scaleX.left - iconWidth || pixel > scaleX.right + iconWidth) {
				return
			}

			const iconName = getWeatherIconName(weatherCode, time)

			let svg: HTMLImageElement
			if (!iconImageCache.has(iconName)) {
				svg = new Image()
				// Icons load async; the first draw renders nothing for them, so redraw once ready.
				svg.onload = () => Object.values(Chart.instances).forEach((c) => c.draw())
				// Source: https://github.com/metno/weathericons/tree/main
				svg.src = `/weather-icons/${iconName}.svg`
				iconImageCache.set(iconName, svg)
			} else {
				svg = iconImageCache.get(iconName) as HTMLImageElement
			}

			try {
				ctx.drawImage(svg, pixel - iconWidth / 2, 10, iconWidth, iconWidth)
			} catch (error) {
				console.error('Failed to draw weather icon:', { error, svg, weatherCode })
			}
		})
	},

	defaults: {
		forecast: undefined,
	},
}