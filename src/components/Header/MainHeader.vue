<script setup lang="ts">
import SvgIcon from '@jamescoyle/vue-icon'
import { mdiCogOutline } from '@mdi/js'
</script>
<template>
	<header>
		<img alt="meteo logo" src="@/assets/logo.svg" />
		<div class="header__content">
			<slot></slot>
		</div>
		<RouterLink to="/settings" class="header__settings" :aria-label="$t('header.settings')" :title="$t('header.settings')">
			<svg-icon type="mdi" :path="mdiCogOutline"></svg-icon>
		</RouterLink>
	</header>
</template>

<style scoped lang="scss">
header {
	width: 100%;
	height: 80px;
	padding: 12px;
	display: flex;
	align-items: center;
	background-color: var(--color-background-secondary);
	box-sizing: border-box;

	@media only screen and (max-width: 800px) {
		padding: 4px;
	}

	img {
		width: 150px;
		height: 100%;
		margin-right: 12px;

		@media only screen and (max-width: 800px) {
			width: 30px;
			height: 30px;
			object-fit: cover;
			object-position: left;
			margin-right: 0;
			margin-left: 8px;
		}
	}

	.header__content {
		margin-left: 12px;
		flex-grow: 1;

		@media only screen and (max-width: 800px) {
			margin-left: 8px;
		}
	}

	.header__settings {
		display: flex;
		padding: 12px;
		margin-left: 4px;
		border-radius: 6px;
		color: var(--color-text);

		&:hover {
			background-color: var(--color-background);
		}

		@media only screen and (max-width: 800px) {
			padding: 8px;
		}
	}
}
</style>
