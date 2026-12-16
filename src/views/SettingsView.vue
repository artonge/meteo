<script setup lang="ts">
import { computed, ref, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { format } from 'date-fns'

import draggable from 'vuedraggable'
import SvgIcon from '@jamescoyle/vue-icon'
import { mdiArrowLeft, mdiChevronDown, mdiChevronUp, mdiClose, mdiDrag, mdiPlus, mdiRestore } from '@mdi/js'

import { useWeatherModelsStore, type ModelInfo } from '@/stores/weatherModels'
import { useConfigStore } from '@/stores/config'
import { dateLocale } from '@/i18n'

const weatherModelStore = useWeatherModelsStore()
const configStore = useConfigStore()
const { t } = useI18n()
const buildDate = format(new Date(BUILD_DATE), 'PPP', { locale: dateLocale })

const addModelDialog: Ref<HTMLDialogElement | null> = ref(null)
const modelFilter = ref('')
const filteredModels = computed(() => weatherModelStore.models.filter(({ label }) => label.toLowerCase().includes(modelFilter.value.toLowerCase())))

function setOrder(newlyOrderedModels: ModelInfo[]) {
	weatherModelStore.setOrder(newlyOrderedModels.map(({ key }) => key))
}

function move(index: number, delta: number) {
	const models = [...weatherModelStore.enabledModels]
	const [model] = models.splice(index, 1)
	models.splice(index + delta, 0, model!)
	setOrder(models)
}

function restoreModels() {
	if (confirm(t('settings.restoreConfirm'))) {
		weatherModelStore.resetModels()
	}
}

function setForecastLength(event: Event) {
	const input = event.target as HTMLInputElement
	configStore.forecastLength = Math.min(16, Math.max(1, Math.round(input.valueAsNumber || configStore.forecastLength)))
	// Store may not have changed (e.g. already 16), so sync the field explicitly.
	input.value = String(configStore.forecastLength)
}
</script>
<template>
	<header>
		<RouterLink to="/" class="back-link" :aria-label="$t('settings.back')" :title="$t('settings.back')">
			<svg-icon type="mdi" :path="mdiArrowLeft"></svg-icon>
		</RouterLink>
		<h1>{{ $t('settings.title') }}</h1>
	</header>
	<main>
		<section class="setting models">
			<h2>{{ $t('settings.models') }}</h2>
			<div>
				<p class="hint">{{ $t('settings.modelsHint') }}</p>
				<draggable
					:modelValue="weatherModelStore.enabledModels"
					@update:modelValue="setOrder"
					handle=".models__drag-handle"
					item-key="key"
					tag="ol"
					class="models__list">
					<template #item="{ element, index }">
						<li class="models__item">
							<span class="models__drag-handle" aria-hidden="true"><svg-icon type="mdi" :path="mdiDrag"></svg-icon></span>
							<span class="models__label">{{ element.label }}</span>
							<button class="icon-button" :disabled="index === 0" :aria-label="$t('settings.moveUp', { model: element.label })" @click="move(index, -1)">
								<svg-icon type="mdi" :path="mdiChevronUp"></svg-icon>
							</button>
							<button class="icon-button" :disabled="index === weatherModelStore.enabledModels.length - 1" :aria-label="$t('settings.moveDown', { model: element.label })" @click="move(index, 1)">
								<svg-icon type="mdi" :path="mdiChevronDown"></svg-icon>
							</button>
							<button class="icon-button" :aria-label="$t('settings.remove', { model: element.label })" @click="weatherModelStore.toggleModel(element.key)">
								<svg-icon type="mdi" :path="mdiClose"></svg-icon>
							</button>
						</li>
					</template>
				</draggable>

				<div class="models__actions">
					<button class="button models__add-button" @click="addModelDialog?.showModal()">
						<svg-icon type="mdi" :path="mdiPlus"></svg-icon>
						{{ $t('settings.addModels') }}
					</button>
					<button class="button" @click="restoreModels">
						<svg-icon type="mdi" :path="mdiRestore"></svg-icon>
						{{ $t('settings.restore') }}
					</button>
				</div>

				<dialog class="models-dialog" ref="addModelDialog" aria-labelledby="models-dialog-title">
					<div class="models-dialog__header">
						<h2 id="models-dialog-title">{{ $t('settings.addModels') }}</h2>
						<button class="icon-button" :aria-label="$t('settings.close')" @click="addModelDialog?.close()">
							<svg-icon type="mdi" :path="mdiClose"></svg-icon>
						</button>
					</div>
					<input v-model="modelFilter" type="search" :placeholder="$t('settings.filterModels')" :aria-label="$t('settings.filterModels')" />
					<ul class="models-dialog__list">
						<li v-for="model in filteredModels" :key="model.key">
							<label>
								<input type="checkbox" :checked="model.enabled" @change="weatherModelStore.toggleModel(model.key)" />
								{{ model.label }}
							</label>
						</li>
					</ul>
				</dialog>
			</div>
		</section>
		<section class="setting">
			<h2><label for="forecast-length">{{ $t('settings.forecastLength') }}</label></h2>
			<div>
				<input id="forecast-length" type="number" :value="configStore.forecastLength" @change="setForecastLength" min="1" max="16" /> {{ $t('settings.days') }}
				<p class="hint">{{ $t('settings.forecastLengthHint') }}</p>
			</div>
		</section>
		<section class="setting build-date">
			<h2>{{ $t('settings.buildDate') }}</h2>
			<div>{{ buildDate }}</div>
		</section>
		<section class="setting">
			<h2>{{ $t('settings.sourceCode') }}</h2>
			<div><a href="https://github.com/artonge/meteo" target="_blank" rel="noopener">GitHub</a></div>
		</section>
	</main>
</template>
<style scoped lang="scss">
header {
	width: 100%;
	height: 80px;
	padding: 12px;
	display: flex;
	align-items: center;
	gap: 8px;
	background-color: var(--color-background-secondary);
	box-sizing: border-box;

	@media only screen and (max-width: 800px) {
		padding: 4px;
	}

	h1 {
		margin: 0;
		font-size: 24px;
	}
}

.back-link {
	display: flex;
	padding: 12px;
	border-radius: 6px;
	color: var(--color-text);

	&:hover {
		background-color: var(--color-background);
	}
}

main {
	display: flex;
	flex-direction: column;
	gap: 32px;
	height: calc(100dvh - 80px);
	padding: 24px 50px;
	box-sizing: border-box;
	overflow: auto;

	@media only screen and (max-width: 800px) {
		padding: 16px;
	}
}

h2 {
	margin: 0;
	font-size: 18px;
}

a {
	color: inherit;
}

input {
	font: inherit;
	color: var(--color-text);
	padding: 4px 8px;
	border: 1px solid var(--color-border);
	border-radius: 4px;

	&[type="number"] {
		width: 4em;
	}
}

.setting {
	display: grid;
	grid-template-columns: 180px minmax(0, 480px);
	gap: 8px 24px;
	align-items: baseline;

	@media only screen and (max-width: 800px) {
		grid-template-columns: 1fr;
	}
}

.hint {
	margin: 0 0 8px;
	font-size: 14px;
	opacity: 0.75;

	input + & {
		margin: 4px 0 0;
	}
}

.button,
.icon-button {
	display: inline-flex;
	align-items: center;
	gap: 4px;
	color: var(--color-text);
	background-color: var(--color-background-secondary);
	border: 1px solid var(--color-border);
	border-radius: 6px;
	font: inherit;

	&:hover:not(:disabled) {
		background-color: var(--color-background);
	}

	&:disabled {
		opacity: 0.3;
		cursor: default;
	}
}

.button {
	padding: 6px 12px;
}

.icon-button {
	padding: 2px;
	border-color: transparent;
	background-color: transparent;
}

.models {
	&__list {
		list-style: none;
		margin: 0;
		padding: 0;
		border: 1px solid var(--color-border);
		border-radius: 6px;
	}

	&__item {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 6px 8px;
		background-color: var(--color-background);

		& + & {
			border-top: 1px solid var(--color-border);
		}
	}

	&__drag-handle {
		display: flex;
		cursor: grab;
		opacity: 0.6;
	}

	&__label {
		flex-grow: 1;
		// Trim the font's extra space above capitals and below the baseline, so the text centers with the icons.
		text-box: trim-both cap alphabetic;
	}

	&__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 12px;
	}
}

.models-dialog {
	background-color: var(--color-background-secondary);
	border: 1px solid var(--color-border);
	border-radius: 8px;
	color: var(--color-text);
	width: min(420px, 90vw);
	height: min(600px, 80dvh);
	padding: 16px;
	box-sizing: border-box;

	&[open] {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	&::backdrop {
		background-color: rgba(0, 0, 0, 0.4);
	}

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	&__list {
		list-style: none;
		margin: 0;
		padding: 0;
		overflow: auto;

		li + li {
			border-top: 1px solid var(--color-border);
		}

		label {
			display: flex;
			align-items: center;
			gap: 8px;
			padding: 8px 4px;
			cursor: pointer;
		}
	}
}
</style>
