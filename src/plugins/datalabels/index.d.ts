import type { ChartType } from 'chart.js';
import type { Options } from 'chartjs-plugin-datalabels/types/options';

declare module 'chart.js' {
	interface ChartDatasetPropertiesCustomTypesPerDataset<TType extends ChartType, TData> {
		/**
		 * Per dataset datalabels plugin options.
		 * @since 0.1.0
		 */
		datalabels?: Options;
	}
}