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

const { hoveredDataPoint, canvas } = setupForecastView(
	props, emit,
	(forecast: Forecast) => [
		{
			type: 'line',
			label: 'Humidity (%)',
			data: forecast.hourly.map(({ relativeHumidity }) => relativeHumidity),
			cubicInterpolationMode: 'monotone',
			borderColor: chartColor('humidity', 0.8),
			yAxisID: 'yh',
		},
		{
			type: 'line',
			label: 'Past pressure',
			data: [...forecast.hourly.map(({ pressureMSL }) => pressureMSL).filter((_, i) => props.forecast.hourly[i]!.time.getTime() < Date.now())],
			cubicInterpolationMode: 'monotone',
			borderColor: chartColor('past', 0.8),
			backgroundColor: chartColor('past', 0.35),
			// Above the precipitation bars, to grey out the past.
			order: -2,
			fill: 'origin',
			yAxisID: 'ypr',
		},
		{
			type: 'line',
			label: 'Pressure (hPa)',
			data: forecast.hourly.map(({ pressureMSL }) => pressureMSL),
			cubicInterpolationMode: 'monotone',
			borderColor: chartColor('pressure', 0.8),
			backgroundColor: chartColor('pressure', 0.2),
			fill: 'origin',
			yAxisID: 'ypr',
		},
		getPrecipitationChart(forecast),
	],
	(forecast: Forecast) => {
		const minHumidity = getMin(forecast.hourly, ({ relativeHumidity }) => relativeHumidity)
		const maxHumidity = getMax(forecast.hourly, ({ relativeHumidity }) => relativeHumidity)
		const maxPressure = getMax(forecast.hourly, ({ pressureMSL }) => pressureMSL)
		const minPressure = getMin(forecast.hourly, ({ pressureMSL }) => pressureMSL)

		return {
			yh: {
				display: false,
				beginAtZero: true,
				max: maxHumidity + minHumidity,
				min: -50,
			},
			ypr: {
				display: false,
				beginAtZero: true,
				max: maxPressure + 50,
				min: minPressure - 20,
			},
			...getPrecipitationScale(),
		}
	}
)
</script>
<template>
	<ForecastLayout v-if="hoveredDataPoint !== undefined" :time="hoveredDataPoint.time">
		<template #detail_1>
			<span class="forecast__details__humidity">{{ $t('details.humidity') }}</span>
			<span>{{ formatNumber(hoveredDataPoint.relativeHumidity, forecast.units.relativeHumidity) }}</span>
		</template>
		<template #detail_2>
			<span class="forecast__details__pressure">{{ $t('details.pressure') }}</span>
			<span>{{ formatNumber(hoveredDataPoint.pressureMSL, forecast.units.pressureMSL) }}</span>
		</template>
		<template #canvas>
			<canvas ref="canvas"></canvas>
		</template>
	</ForecastLayout>
</template>
<style lang="scss" scoped>
.forecast__details {
	&__humidity {
		--series: var(--chart-humidity);
	}

	&__pressure {
		--series: var(--chart-pressure);
	}
}
</style>