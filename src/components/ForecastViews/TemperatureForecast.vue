<script setup lang="ts">
import type { Forecast } from '@/lib/open-meteo';
import { chartColor, formatNumber, getMax, getMin } from '@/lib/utils'
import ForecastLayout from './ForecastLayout.vue'
import { setupForecastView } from './forecastViewSetup'
import { getPrecipitationChart, getPrecipitationScale } from './precipitationChart';

const props = defineProps<{
	forecast: Forecast,
	ticker: number,
	zoom: {
		scale: number,
		min: number,
		max: number,
	},
}>()

const emit = defineEmits(['update:zoom', 'update:ticker'])

const { hoveredDataPoint, hoveredPrecipitationDataPoint, canvas } = setupForecastView(
	props, emit,
	(forecast: Forecast) => {
		const hasSubZeroTemperatures = forecast.hourly.some(({ temperature }) => temperature <= 0)

		return [
			{
				type: 'line',
				label: 'Past temperatures',
				data: [...forecast.hourly.map(({ temperature }) => temperature).filter((_, i) => props.forecast.hourly[i]!.time.getTime() < Date.now())],
				cubicInterpolationMode: 'monotone',
				borderColor: chartColor('past', 0.8),
				backgroundColor: chartColor('past', 0.35),
				// Above the precipitation bars, to grey out the past.
				order: -2,
				fill: "start",
				yAxisID: 'yt',
			},
			{
				type: 'line',
				label: 'Sub zero temperatures',
				data: hasSubZeroTemperatures ? forecast.hourly.map(({ temperature }) => temperature < 0 ? temperature : 0) : [],
				borderColor: chartColor('cold', 0.8),
				backgroundColor: chartColor('cold', 0.2),
				fill: "start",
				yAxisID: 'yt',
				datalabels: {
					display: false,
				}
			},
			{
				type: 'line',
				label: 'Temperatures',
				data: forecast.hourly.map(({ temperature }) => temperature),
				cubicInterpolationMode: 'monotone',
				borderColor: chartColor('temperature', 0.8),
				backgroundColor: chartColor('temperature', 0.15),
				fill: "start",
				yAxisID: 'yt',
			},
			getPrecipitationChart(forecast),
		]
	},
	(forecast: Forecast) => {
		const max = getMax(forecast.hourly, ({ temperature }) => temperature)
		const min = getMin(forecast.hourly, ({ temperature }) => temperature)
		// At least 5°, so that a flat day doesn't touch the icons.
		const range = Math.max(max - min, 5)

		return {
			yt: {
				display: false,
				// One range of space above the curve for the icons and labels, two below for the precipitation bars.
				suggestedMax: max + range,
				suggestedMin: min - range * 2,
				beginAtZero: true,
			},
			...getPrecipitationScale(),
		}
	}
)
</script>
<template>
	<ForecastLayout v-if="hoveredDataPoint !== undefined" :time="hoveredDataPoint.time">
		<template #detail_1>
			<span class="forecast__details__temperature">{{ $t('details.temperature') }}</span>
			<span>{{ formatNumber(hoveredDataPoint.temperature, forecast.units.temperature) }} ({{
				formatNumber(hoveredDataPoint.apparentTemperature, forecast.units.apparentTemperature) }})</span>
		</template>
		<template #detail_2>
			<span class="forecast__details__precipitation">{{ $t('details.precipitation') }}</span>
			<span v-if="hoveredPrecipitationDataPoint !== undefined">{{ formatNumber(hoveredPrecipitationDataPoint.precipitation, forecast.units.precipitation) }} ({{ formatNumber(hoveredPrecipitationDataPoint.precipitationProbability, forecast.units.precipitationProbability) }})</span>
		</template>
		<template #canvas>
			<canvas ref="canvas"></canvas>
		</template>
	</ForecastLayout>
</template>
<style lang="scss" scoped>
.forecast__details {
	&__temperature {
		--series: var(--chart-temperature);
	}

	&__precipitation {
		--series: var(--chart-rain);
	}
}
</style>