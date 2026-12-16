import { describe, it, expect } from 'vitest'

import { formatNumber } from '../utils'

describe('formatNumber', () => {
	it('keeps °C and % next to the number, and spaces other units', () => {
		expect(formatNumber(23, '°C')).toBe('23.0°C')
		expect(formatNumber(57, '%')).toBe('57.0%')
		expect(formatNumber(6.9, 'km/h')).toBe('6.9 km/h')
		expect(formatNumber(1.8)).toBe('1.8')
	})
})
