import type { Forecast } from "@/lib/open-meteo";
import { chartColor } from "@/lib/utils";
import type { ChartDatasetCustomTypesPerDataset, ChartOptions } from "chart.js";

const HALF_HOUR = 30 * 60 * 1000

// Opacity from the precipitation probability. Some tweaks to make precipitation bars more explicit:
// 1. shrink distribution from 0.1 to 1 (x/(100/0.8) + 0.2). This make low probability precipitation more visible.
// 2. +0.1 when x > 50 (x > 50 ? 0.1 : 0). This make high probability precipitation even more visible.
function alpha(precipitationProbability: number): number {
	return precipitationProbability / (100 / 0.8) + 0.2 + (precipitationProbability > 50 ? 0.1 : 0)
}

export function getPrecipitationChart(forecast: Forecast): ChartDatasetCustomTypesPerDataset {
	const hasSnow = forecast.hourly.map(({ rain, snowfall }) => snowfall > rain)
	// const isMixed = forecast.hourly.map(({ rain, snowfall }) => snowfall !== 0 && rain !== 0)
	const colors = forecast.hourly.map(({ precipitationProbability }, i) => chartColor(hasSnow[i] ? 'snow' : 'rain', alpha(precipitationProbability)))

	return {
		type: 'bar',
		label: `Precipitations over the last hour`,
		// Values cover [T-1h, T], and bars are centered on x, so center them on T-30min.
		data: forecast.hourly.map(({ time, precipitation }) => ({ x: time.getTime() - HALF_HOUR, y: precipitation })),
		barThickness: 'flex',
		backgroundColor: colors,
		borderColor: colors,
		borderWidth: 1,
		yAxisID: 'yp',
		// Draw on top of the area fills, so bars keep the same colour in every view.
		order: -1,
		datalabels: {
			display: false,
		},
	}
}

export function getPrecipitationScale(): ChartOptions<'line'>['scales'] {
	return {
		yp: {
			display: false,
			position: 'right',
			max: 8,
			beginAtZero: true,
		},
	}
}