import type { Chart, Plugin } from 'chart.js'
import type { TickerOptions } from './index.d'

function handlePointerEvent(chart: Chart, options: TickerOptions, event: PointerEvent, touchCanceled: boolean, cancelTouch: () => void) {
	const y = event.offsetY
	const x = event.offsetX

	if (touchCanceled || chart.scales.x === undefined) {
		return
	}

	if (event.pointerType === 'touch') {
		if (event.type === 'pointerdown') {
			// Ignore touch starting outside of the bottom scale.
			// Add a 50% extra space to trigger it on mobile as the bottom scale is a bit small.
			const isBellowTopOfScale = (chart.scales.x.top - 0.5 * (chart.scales.x.bottom - chart.scales.x.top)) < y
			const isAboveBottomOfScale = y < chart.scales.x.bottom

			if (!(isBellowTopOfScale && isAboveBottomOfScale)) {
				cancelTouch()
				return
			}
		}

		event.stopPropagation()
	}

	drawTraceLine(chart, options, x)

	if (options.onTick !== undefined) {
		options.onTick(chart, x)
	}
}

function drawTraceLine(chart: Chart, options: TickerOptions, x: number) {
	const yScale = chart.scales[chart.getDatasetMeta(0).yAxisID as string]

	if (chart.scales.x === undefined || yScale === undefined) {
		return
	}

	restoreSnapshot(chart)
	chart.ctx.beginPath()
	chart.ctx.moveTo(x, yScale.getPixelForValue(yScale.max))
	chart.ctx.lineWidth = options.width as number
	chart.ctx.strokeStyle = options.color as string
	chart.ctx.lineTo(x, chart.scales.x.bottom)
	chart.ctx.stroke()
	chart.ctx.setLineDash([])
}

// Moving the ticker used to call chart.draw() on every pointermove, re-rendering datasets, labels and weather icons.
// Instead, keep a copy of the last full render and blit it back before drawing the line.
const snapshots = new WeakMap<Chart, { canvas: HTMLCanvasElement, stale: boolean }>()

function restoreSnapshot(chart: Chart) {
	const { canvas, ctx } = chart
	let state = snapshots.get(chart)
	if (state === undefined) {
		state = { canvas: document.createElement('canvas'), stale: true }
		snapshots.set(chart, state)
	}
	const snapshot = state.canvas

	ctx.save()
	ctx.setTransform(1, 0, 0, 1, 0, 0)
	if (state.stale) {
		// The canvas holds a fresh render without the line: copy it.
		snapshot.width = canvas.width
		snapshot.height = canvas.height
		snapshot.getContext('2d')!.drawImage(canvas, 0, 0)
		state.stale = false
	} else {
		ctx.clearRect(0, 0, canvas.width, canvas.height)
		ctx.drawImage(snapshot, 0, 0)
	}
	ctx.restore()
}

export const tickerPlugin: Plugin = {
	id: 'ticker',

	afterInit: function (chart, args, options: TickerOptions) {
		if (chart.options.plugins === undefined) {
			chart.options.plugins = {}
		}

		if (chart.options.plugins.ticker === undefined) {
			chart.options.plugins.ticker = {}
		}

		options.abortController = new AbortController()
		const signal = options.abortController.signal

		let touchCanceled = false
		function drawTicker(event: PointerEvent) {
			handlePointerEvent(chart, options, event, touchCanceled, () => touchCanceled = true)
		}
		chart.canvas.addEventListener('pointerdown', drawTicker, { signal })
		chart.canvas.addEventListener('pointermove', drawTicker, { signal })
		chart.canvas.addEventListener('pointerup', () => touchCanceled = false, { signal })

		chart.setTicker = (x: number) => {
			if (x === -1) {
				return
			}
			drawTraceLine(chart, options, x)
		}
	},

	// Mark only: other plugins (e.g. weatherIcons) may still draw after this hook.
	afterDraw(chart) {
		const state = snapshots.get(chart)
		if (state !== undefined) {
			state.stale = true
		}
	},

	afterDestroy(chart, args, options: TickerOptions) {
		options.abortController.abort()
	},

	defaults: {
		color: '#a51616',
		width: 2,
	},
}
