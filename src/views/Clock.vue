<script setup lang="ts">
import { computed } from 'vue';
import type { ComputedRef } from 'vue';
import { Droplets, Wind } from 'lucide-vue-next';
import { useClock } from '@/composables/useClock';
import type { WeatherState } from '@/types/weather';
import { resolveWeatherVisual, shortenCondition } from '@/types/weather';

interface Props {
    weather: WeatherState | null;
    isLoading: boolean;
    hasError: boolean;
    isNightMode?: boolean;
    timeColorClass?: string;
    primaryTextClass?: string;
    secondaryTextClass?: string;
}

const {
    weather,
    isLoading,
    hasError,
    isNightMode = false,
    timeColorClass = 'text-white',
    primaryTextClass = 'text-tn-text',
    secondaryTextClass = 'text-tn-muted',
} = defineProps<Props>();

const { formattedTime } = useClock();

const currentWeatherVisual: ComputedRef<ReturnType<typeof resolveWeatherVisual> | null> = computed(
    () => {
        if (!weather) return null;
        return resolveWeatherVisual(weather.weatherCode);
    }
);
</script>

<template>
    <section class="my-1 flex flex-1 flex-col items-center justify-center">
        <div class="space-y-2">
            <div class="flex items-baseline tracking-tight tabular-nums">
                <span
                    id="time"
                    class="text-8xl font-bold leading-none"
                    :class="timeColorClass">
                    {{ formattedTime }}
                </span>
            </div>

            <div
                v-if="weather && currentWeatherVisual"
                class="flex min-w-0 flex-1 items-center justify-center gap-3">
                <div class="flex min-w-0 items-center gap-2.5">
                    <component
                        :is="currentWeatherVisual.icon"
                        class="h-9 w-9 shrink-0 -mt-2"
                        :class="[
                            currentWeatherVisual.colorClass,
                            isNightMode ? 'opacity-70' : 'opacity-100',
                        ]"
                        :stroke-width="2.25" />
                    <div class="min-w-0">
                        <div
                            class="text-xl leading-none font-bold tabular-nums"
                            :class="primaryTextClass">
                            {{ weather.temperature }}°C
                        </div>
                        <div
                            class="mt-1 truncate text-[0.75rem]"
                            :class="
                                weather.isRaining
                                    ? isNightMode
                                        ? 'font-medium text-sky-400/75'
                                        : 'font-medium text-sky-400'
                                    : secondaryTextClass
                            ">
                            {{ shortenCondition(weather.conditionText) }}
                        </div>
                    </div>
                </div>

                <div
                    class="flex shrink-0 flex-col items-end gap-1 text-[0.72rem] tabular-nums"
                    :class="secondaryTextClass">
                    <span class="flex items-center gap-1">
                        <Droplets
                            class="h-3.5 w-3.5"
                            :class="isNightMode ? 'text-sky-400/75' : 'text-sky-400'"
                            :stroke-width="2.25" />
                        {{ weather.humidity }}%
                    </span>
                    <span class="flex items-center gap-1">
                        <Wind
                            class="h-3.5 w-3.5"
                            :class="secondaryTextClass"
                            :stroke-width="2.25" />
                        {{ weather.windSpeed }} km/h
                    </span>
                </div>
            </div>

            <div
                v-else
                class="flex h-16 flex-1 items-center justify-center text-xs"
                :class="secondaryTextClass">
                {{ hasError ? 'Offline' : isLoading ? 'Loading...' : '' }}
            </div>
        </div>
    </section>
</template>
