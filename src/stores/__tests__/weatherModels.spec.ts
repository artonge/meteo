import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { useWeatherModelsStore } from '../weatherModels'

describe('weatherModels store', () => {
	beforeEach(() => {
		localStorage.clear()
		setActivePinia(createPinia())
	})

	it('reordering sets the fallback priority and keeps other models available', () => {
		const store = useWeatherModelsStore()
		store.toggleModel('icon_d2')
		store.setOrder(['icon_d2', 'best_match'])

		expect(store.enabled).toEqual(['icon_d2', 'best_match'])
		expect(store.enabledModels.map(m => m.key)).toEqual(['icon_d2', 'best_match'])
		expect(store.models.filter(m => !m.enabled).length).toBe(store.models.length - 2)
	})
})
