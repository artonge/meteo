import { ref, watch, onMounted, type Ref } from 'vue'
import { startOfDay } from 'date-fns'
import 'chartjs-adapter-date-fns'
import { Chart, PointElement, TimeScale, LinearScale, BarController, BarElement, LineController, LineElement, Filler } from 'chart.js'
import type { ChartDatasetCustomTypesPerDataset, ChartOptions, Point, ParsingOptions } from 'chart.js'
import { toFont } from 'chart.js/helpers'
import ChartDataLabels from 'chartjs-plugin-datalabels'
import zoomPlugin, { type GestureEvent } from 'chartjs-plugin-zoom'
import debounce from 'debounce'
import { usePreferredDark } from '@vueuse/core'
import { chartColor, cssVar, formatNumberLabel } from '@/lib/utils'
import type { Forecast, HourlyForecast } from '@/lib/open-meteo';
import { tickerPlugin } from '@/plugins/ticker'
import { weatherIcons } from '@/plugins/weatherIcons'
import { dateLocale } from '@/i18n'

Chart.register(
	Filler,
	LineController,
	LineElement,
	PointElement,
	BarController,
	BarElement,
	TimeScale,
	LinearScale,
)

export function setupForecastView(
	props: Readonly<{
		forecast: Forecast;
		ticker: number;
		zoom: {
			scale: number;
			min: number;
			max: number;
		};
	}>,
	emit: (event: "update:zoom" | "update:ticker", ...args: unknown[]) => void,
	getDatasets: (forecast: Forecast) => ChartDatasetCustomTypesPerDataset[],
	getScales: (forecast: Forecast) => ChartOptions<'line'>['scales'],
) {
	const canvas: Ref<HTMLCanvasElement | null> = ref(null)
	const chart: Ref<Chart | null> = ref(null)
	const hoveredDataPoint: Ref<HourlyForecast | undefined> = ref(undefined)
	// Precipitation values cover the preceding hour, so the bar under the cursor is the next data point.
	const hoveredPrecipitationDataPoint: Ref<HourlyForecast | undefined> = ref(undefined)

	function resetHoveredDataPoints() {
		const { hourly } = props.forecast
		const index = Math.max(0, hourly.findIndex(dataPoint => dataPoint.time.getTime() > Date.now()))
		hoveredDataPoint.value = hourly[index]
		hoveredPrecipitationDataPoint.value = hourly[index + 1] ?? hourly[index]
	}

	onMounted(() => {
		createChart()
	})

	// Colours are read from CSS when creating the chart, so re-create it when the theme changes.
	watch(usePreferredDark(), () => createChart())

	watch(() => props.forecast, () => {
		createChart()
		if (props.forecast.hourly.length > 0) {
			resetHoveredDataPoints()
		}
	}, { immediate: true })

	watch(() => props.ticker, (tickerValue) => {
		if (canvas.value?.getBoundingClientRect().x === 0) {
			return
		}

		setTimeout(() => {
			if (chart.value === null) {
				throw new Error('Chart should not be null')
			}

			chart.value.setTicker(tickerValue)
			updateHoveredDataPoint(chart.value, tickerValue)
		})
	})

	watch(() => props.zoom, (zoomValue) => {
		if (canvas.value?.getBoundingClientRect().x === 0) {
			return
		}

		setTimeout(() => {
			if (chart.value === null) {
				throw new Error('Chart should not be null')
			}

			console.debug('automated zoom to', { ...props.zoom })

			const xScale = chart.value.scales[chart.value.getDatasetMeta(0).xAxisID as string]

			if (xScale === undefined) {
				return
			}

			chart.value.resetZoom()
			chart.value.zoom({ x: zoomValue.scale })
			chart.value.pan({ x: xScale.getPixelForValue(chart.value.scales.x!.min) - xScale.getPixelForValue(zoomValue.min) })
		})
	})

	function emitUpdateTicker(x: number): void { emit('update:ticker', x) }
	const debouncedEmitUpdateTicker = debounce(emitUpdateTicker, 100)

	const debouncedEmitUpdateZoom = debounce(function emitUpdateZoom(chart: Chart): void {
		if (canvas.value?.getBoundingClientRect().x !== 0 || chart.scales.x === undefined) {
			return
		}

		const zoom = {
			scale: chart.getZoomLevel(),
			min: chart.scales.x.min,
			max: chart.scales.x.max,
		}

		console.debug('emit update:zoom', zoom)
		emit('update:zoom', zoom)
	}, 100)

	function updateHoveredDataPoint(chart: Chart, x: number) {
		if (chart.scales.x === undefined) {
			return
		}

		const timestamp = chart.scales.x.getValueForPixel(x) as number
		const index = props.forecast.hourly.findIndex(dataPoint => dataPoint.time.getTime() > timestamp)
		hoveredDataPoint.value = props.forecast.hourly[index - 1] ?? props.forecast.hourly[0]
		hoveredPrecipitationDataPoint.value = props.forecast.hourly[index] ?? props.forecast.hourly[props.forecast.hourly.length - 1]
	}

	function createChart() {
		if (canvas.value === null) {
			return
		}

		if (chart.value !== null) {
			chart.value.destroy()
		}

		chart.value = new Chart(canvas.value, {
			plugins: [
				ChartDataLabels,
				zoomPlugin,
				tickerPlugin,
				weatherIcons,
			],
			data: {
				labels: props.forecast.hourly.map(({ time }) => time),
				datasets: [
					...getDatasets(props.forecast)
						.map(dataset => {
							return {
								...dataset,
								...{ parsing: false } as ParsingOptions,
								normalized: true,
								data: dataset.data.map((y, i) => (
									typeof y === 'object' && y !== null
										? y as Point // Dataset already provides { x, y }.
										: { x: props.forecast.hourly[i]!.time.getTime(), y } as Point
								)),
							}
						}),
				],
			},
			options: {
				animation: false,
				// No Chart.js hover/tooltip interactions: they redraw the chart on mouse moves and erase the ticker.
				// Ticker and zoom plugins use their own listeners.
				events: [],
				responsive: true,
				maintainAspectRatio: false,
				elements: {
					point: {
						pointStyle: false,
						radius: 0,
					},
				},
				plugins: {
					tooltip: {
						enabled: false,
					},
					legend: {
						display: false,
					},
					datalabels: {
						color: chartColor('label'),
						align(context) {
							// Put the label on the side of the line where it does not overlap it:
							// above a peak, below a trough, and above-left / above-right on a rising / falling slope.
							// Angles are clockwise in degrees from the right, the whole label box is placed in that direction.
							const data = context.dataset.data as Point[]
							const { x, y } = data[context.dataIndex]!
							const previous = data[context.dataIndex - 1]?.y ?? y!
							const next = data[context.dataIndex + 1]?.y ?? y!
							const { ctx, chartArea, scales } = context.chart
							const pixel = scales.x!.getPixelForValue(x!)
							const spaceLeft = pixel - chartArea.left
							const spaceRight = chartArea.right - pixel

							// Half the label box: the text in the default font, plus the plugin's default 4px padding on each side.
							ctx.save()
							ctx.font = toFont(Chart.defaults.font).string
							const halfWidth = ctx.measureText(formatNumberLabel(y!)).width / 2 + 4
							ctx.restore()

							const isTrough = y! <= previous && y! <= next && (y! < previous || y! < next)
							const isPeak = !isTrough && y! >= previous && y! >= next

							if (isPeak || isTrough) {
								// Horizontal shift that keeps the centered label inside the chart, 0 when it fits.
								const shift = Math.max(halfWidth - spaceLeft, 0) - Math.max(halfWidth - spaceRight, 0)
								// The plugin has no horizontal offset, but within 45° of 'top' (-90°) or 'bottom' (90°)
								// it keeps the label at the same height and moves it sideways by halfWidth * tan(tilt).
								const tilt = Math.atan(shift / halfWidth) * 180 / Math.PI
								return isTrough ? 90 - tilt : -90 + tilt
							}

							// Diagonal labels sit entirely on one side of their point: when that side is too narrow, go below on the other side.
							if (next > previous) {
								return spaceLeft < 2 * halfWidth ? 45 : -135
							}
							return spaceRight < 2 * halfWidth ? 135 : -45
						},
						formatter: value => formatNumberLabel(value.y),
						display(context) {
							// Do no show label for the first data point.
							if (context.dataIndex === 0) {
								return false
							}

							const { x: time, y: value } = (context.dataset.data[context.dataIndex] as Point)

							if (time === null || value === null) {
								return false
							}

							const start = startOfDay(time).getTime()
							const end = start + 1000 * 60 * 60 * 24
							const pointsForDay = (context.dataset.data as Point[]).filter(({ x }) => start < x! && x! <= end)
							const valuesForDay = pointsForDay.map(p => p.y)
							const currentIndex = pointsForDay.findIndex(p => p.x === time)

							const isHightest = !valuesForDay.some(dataPointValue => dataPointValue! > value)
							const isLowest = !valuesForDay.some(dataPointValue => dataPointValue! < value)
							const isUniq = valuesForDay.filter(dataPointValue => dataPointValue === value).length === 1
							const isFirst = valuesForDay.findIndex(dataPointValue => dataPointValue === value) === currentIndex

							// 'auto' lets the plugin hide labels overlapping another one.
							return (isHightest || isLowest) && (isUniq || isFirst) ? 'auto' : false
						},
					},
					zoom: {
						pan: {
							enabled: true,
							mode: 'x',
							scaleMode: 'x',
							// Do not pan when not zoomed or when at the edge of the chart.
							onPanStart({ chart, event }) {
								const firstHourlyForecast = props.forecast?.hourly[0]
								const lastHourlyForecast = props.forecast?.hourly[props.forecast.hourly.length - 1]

								if (chart.getZoomLevel() === 1 || firstHourlyForecast === undefined || lastHourlyForecast === undefined) {
									return false
								}

								const { deltaX, deltaY } = event as GestureEvent

								console.debug('pan start', {
									...props.zoom,
									dataMin: firstHourlyForecast.time.getTime(),
									dataMax: lastHourlyForecast.time.getTime(),
									deltaX,
									deltaY,
								})

								if (Math.abs(deltaX) <= Math.abs(deltaY)) {
									console.debug("abort pan - vertical panning")
									return false
								}

								// Dragging right (deltaX > 0) reveals earlier data, dragging left reveals later data.
								if (props.zoom.min === firstHourlyForecast.time.getTime() && deltaX > 0) {
									console.debug("abort pan - start edge")
									return false
								}

								if (props.zoom.max === lastHourlyForecast.time.getTime() && deltaX < 0) {
									console.debug("abort pan - end edge")
									return false
								}

								return true
							},
							onPan({ chart }) {
								debouncedEmitUpdateZoom(chart)
							},
						},
						zoom: {
							mode: 'x',
							wheel: {
								enabled: true,
							},
							pinch: {
								enabled: true
							},

							onZoom({ chart }) {
								debouncedEmitUpdateZoom(chart)
							},
						},
						limits: {
							x: {
								min: 'original',
								max: 'original',
								minRange: 1000 * 60 * 60 * 24 * 3,
							}
						}
					},
					ticker: {
						color: chartColor('ticker'),
						onTick(chart, x) {
							updateHoveredDataPoint(chart, x)
							debouncedEmitUpdateTicker(x)
						},
						onTickOut() {
							emitUpdateTicker(-1)
							resetHoveredDataPoints()
						},
					},
					weatherIcons: {
						forecast: props.forecast,
					},
				},
				scales: {
					x: {
						type: 'time',
						// Prevent shifted datasets (e.g. precipitation bars) from extending the axis.
						min: props.forecast.hourly[0]?.time.getTime(),
						adapters: {
							date: { locale: dateLocale },
						},
						time: {
							unit: 'day',
							displayFormats: {
								day: 'ccc'
							},
						},
						ticks: {
							align: 'start',
							sampleSize: 1,
							font: {
								size: 16,
							},
						},
						// Prevent padding due to last tick label
						afterFit(axis) {
							axis.paddingRight = 0;
						},
						grid: {
							color: cssVar('color-border'),
							offset: false,
						},
						offset: false,
					},
					y_past: {
						display: false,
						max: 1,
						min: 0,
						beginAtZero: true,
					},
					...getScales(props.forecast)
				},
			},
		})
	}

	return { props, emit, hoveredDataPoint, hoveredPrecipitationDataPoint, canvas, chart }
}