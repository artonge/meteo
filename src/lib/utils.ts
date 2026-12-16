import { useMemoize } from '@vueuse/core'
import { locale } from '@/i18n'

export function getMax<T>(data: T[], propFn: (obj: T) => number | undefined): number {
	return data
		.map(propFn)
		.filter((value): value is number => value !== undefined)
		.reduce((maxValue, currentValue) => Math.max(maxValue, currentValue))
}

export function getMin<T>(data: T[], propFn: (obj: T) => number | undefined): number {
	return data
		.map(propFn)
		.filter((value): value is number => value !== undefined)
		.reduce((maxValue, currentValue) => Math.min(maxValue, currentValue))
}

// Memoized as it can be called a lot of time when moving the ticker.
export const formatNumber = useMemoize(function formatNumber(n: number = 0): string {
	return new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(n)
})

// Read a colour from the CSS palette (see base.css), as Chart.js cannot resolve CSS variables.
export function chartColor(name: string, alpha = 1): string {
	return `rgba(${getComputedStyle(document.documentElement).getPropertyValue(`--chart-${name}`)}, ${alpha})`
}

export function cssVar(name: string): string {
	return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim()
}
