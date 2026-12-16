<script setup lang="ts">
import { format } from 'date-fns'
import { dateLocale } from '@/i18n'

const props = defineProps<{
	time: Date,
}>()
</script>
<template>
	<div class="forecast__details">
		<div>
			<div class="forecast__details__title">
				{{ format(props.time, 'ccc d', { locale: dateLocale }) }}
			</div>
			<div class="forecast__details__subtitle">
				{{ format(props.time, 'p', { locale: dateLocale }) }}
			</div>
		</div>
		<div class="forecast__details__slots">
			<div class="forecast_details_data">
				<slot name="detail_1"></slot>
			</div>
			<div class="forecast_details_data">
				<slot name="detail_2"></slot>
			</div>
		</div>
	</div>
</template>
<style lang="scss" scoped>
.forecast__details {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	padding: 8px 12px;

	@media only screen and (max-width: 800px) {
		padding: 4px 8px;
	}

	&__title {
		font-size: 24px;
		white-space: nowrap;

		@media only screen and (max-width: 800px) {
			font-size: 20px;
		}
	}

	&__subtitle {
		font-size: 20px;

		@media only screen and (max-width: 800px) {
			font-size: 16px;
		}
	}

	// One grid for all rows: labels right-aligned in the first column, values in the second, both sized to their content.
	&__slots {
		display: grid;
		grid-template-columns: auto auto;
		column-gap: 8px;
		align-items: center;
		white-space: nowrap;

		@media only screen and (max-width: 800px) {
			font-size: 14px;
		}

		.forecast_details_data {
			display: contents;

			> :deep(span:first-child) {
				text-align: right;

				// Series colour as a swatch: coloured text is too low contrast on light backgrounds.
				&::before {
					content: '';
					display: inline-block;
					width: 10px;
					height: 10px;
					margin-right: 6px;
					border-radius: 50%;
					background-color: rgb(var(--series));
				}
			}
		}
	}
}
</style>
