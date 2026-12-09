<script setup lang="ts">
import { computed } from 'vue';
import type { ComputedRef } from 'vue';
import { Droplets, Wind } from 'lucide-vue-next';
import type { WeatherState } from '@/types/weather';
import { resolveWeatherVisual, shortenCondition } from '@/types/weather';

interface Props {
    weather: WeatherState | null;
    isLoading: boolean;
    hasError: boolean;
    isNightMode?: boolean;
    primaryTextClass?: string;
    secondaryTextClass?: string;
}

const {
    weather,
    isLoading,
    hasError,
    isNightMode = false,
    primaryTextClass = 'text-tn-text',
    secondaryTextClass = 'text-tn-muted',
} = defineProps<Props>();

const currentWeatherVisual: ComputedRef<ReturnType<typeof resolveWeatherVisual> | null> = computed(
    () => {
        if (!weather) return null;
        return resolveWeatherVisual(weather.weatherCode);
    }
);

function getForecastVisual(weatherCode: number) {
    return resolveWeatherVisual(weatherCode);
}
</script>

<template>
    <section class="my-1 flex flex-1 flex-col items-center justify-center">
        <div
            v-if="weather && currentWeatherVisual"
            class="flex items-center justify-between px-3 py-2">
            <div class="flex min-w-0 items-center gap-2.5">
                <div class="space-y-2">
                    <div class="flex items-baseline justify-center gap-2">
                        <span
                            class="text-7xl font-bold leading-none tabular-nums"
                            :class="primaryTextClass">
                            {{ weather.temperature }}°C
                        </span>
                    </div>
                    <div class="flex items-center gap-2">
                        <component
                            :is="currentWeatherVisual.icon"
                            class="h-5 w-5 shrink-0"
                            :class="[
                                currentWeatherVisual.colorClass,
                                isNightMode ? 'opacity-70' : 'opacity-100',
                            ]"
                            :stroke-width="2.25" />
                        <div
                            class="flex shrink-0 items-end gap-1 text-[0.72rem] tabular-nums"
                            :class="secondaryTextClass">
                            <span
                                class="truncate text-xs"
                                :class="
                                    weather.isRaining
                                        ? isNightMode
                                            ? 'font-medium text-sky-400/75'
                                            : 'font-medium text-sky-400'
                                        : secondaryTextClass
                                ">
                                {{ shortenCondition(weather.conditionText) }}
                            </span>
                            ·
                            <span class="flex items-center gap-1">
                                <Droplets
                                    class="h-3.5 w-3.5"
                                    :class="isNightMode ? 'text-sky-400/75' : 'text-sky-400'"
                                    :stroke-width="2.25" />
                                {{ weather.humidity }}%
                            </span>
                            ·
                            <span class="flex items-center gap-1">
                                <Wind
                                    class="h-3.5 w-3.5"
                                    :class="secondaryTextClass"
                                    :stroke-width="2.25" />
                                {{ weather.windSpeed }} km/h
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div
            v-if="weather && weather.forecast.length > 0"
            class="grid grid-cols-3 gap-2 divide-x divide-slate-800/50 text-center">
            <div
                v-for="day in weather.forecast"
                :key="day.date"
                class="flex flex-col items-center justify-between px-2 py-1.5">
                <div
                    class="w-full truncate text-[11px] font-semibold"
                    :class="primaryTextClass">
                    {{ day.relativeLabel }}
                </div>
                <component
                    :is="getForecastVisual(day.weatherCode).icon"
                    class="my-1 h-6 w-6"
                    :class="[
                        getForecastVisual(day.weatherCode).colorClass,
                        isNightMode ? 'opacity-70' : 'opacity-100',
                    ]"
                    :stroke-width="2.25" />
                <div class="font-mono text-xs font-semibold tabular-nums">
                    <span :class="primaryTextClass">{{ day.tempMax }}°</span>
                    <span
                        class="mx-1"
                        :class="secondaryTextClass">
                        /
                    </span>
                    <span :class="secondaryTextClass">{{ day.tempMin }}°</span>
                </div>
            </div>
        </div>

        <div
            v-else
            class="flex flex-1 items-center justify-center rounded-lg border text-xs"
            :class="secondaryTextClass">
            {{ hasError ? 'Offline' : isLoading ? 'Loading...' : '' }}
        </div>
    </section>
</template>
