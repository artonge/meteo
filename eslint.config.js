import pluginVue from 'eslint-plugin-vue'
import pluginPlaywright from 'eslint-plugin-playwright'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'

export default defineConfigWithVueTs(
	{ ignores: ['dist/**', 'dev-dist/**', 'coverage/**', 'playwright-report/**', 'test-results/**'] },
	pluginVue.configs['flat/essential'],
	vueTsConfigs.recommended,
	// Module augmentations must redeclare the original type parameters even if unused.
	{ files: ['**/*.d.ts'], rules: { '@typescript-eslint/no-unused-vars': 'off' } },
	{ ...pluginPlaywright.configs['flat/recommended'], files: ['e2e/**/*.spec.ts'] },
)
