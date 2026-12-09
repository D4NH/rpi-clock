<script setup lang="ts">
import { computed } from 'vue';
import type { DailyForecast } from '@/types/weather';
import { resolveWeatherVisual } from '@/types/weather';

const props = defineProps<{
    day: DailyForecast;
}>();

const weatherVisual = computed(() => resolveWeatherVisual(props.day.weatherCode));
</script>

<template>
    <div
        class="flex flex-col items-center justify-between rounded-xl border border-tn-border bg-tn-card px-2.5 py-2.5">
        <span class="text-xs font-medium tracking-wide text-tn-muted uppercase">
            {{ day.relativeLabel }}
        </span>

        <component
            :is="weatherVisual.icon"
            class="my-1 h-7 w-7"
            :class="weatherVisual.colorClass"
            :stroke-width="2.25" />

        <div class="flex items-baseline gap-1.5 text-sm font-semibold tabular-nums">
            <span class="text-tn-text">{{ day.tempMax }}°</span>
            <span class="text-xs text-tn-muted">{{ day.tempMin }}°</span>
        </div>
    </div>
</template>
