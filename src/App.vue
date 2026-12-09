<script setup lang="ts">
import { ref, computed, markRaw, onUnmounted } from 'vue';
import type { Component, ComputedRef, Ref } from 'vue';
import { usePiStats } from '@/composables/usePiStats';
import { useClock } from '@/composables/useClock';
import { useWeather } from '@/composables/useWeather';

import Clock from './views/Clock.vue';
import Weather from './views/Weather.vue';

interface DashboardSlide {
    id: 'clock' | 'weather';
    component: Component;
}

const REVERT_TO_CLOCK_MS = 10000;

const { weekday, dateDetail, currentHour } = useClock();
const { weather, isLoading, hasError } = useWeather(-7.7956, 110.3695);
const { stats, isOnline } = usePiStats('/pi-stats.json');

const currentIndex: Ref<number> = ref(0);
let revertTimeoutId: number | undefined;

const isNightMode: ComputedRef<boolean> = computed(() => {
    const hour = currentHour.value;
    return hour >= 19 || hour < 6;
});

const primaryTextClass: ComputedRef<string> = computed(() =>
    isNightMode.value ? 'text-neutral-300' : 'text-tn-text'
);

const secondaryTextClass: ComputedRef<string> = computed(() =>
    isNightMode.value ? 'text-neutral-500' : 'text-tn-muted'
);

const timeColorClass: ComputedRef<string> = computed(() =>
    isNightMode.value ? 'text-neutral-400' : 'text-white'
);

const weekdayClass: ComputedRef<string> = computed(() =>
    isNightMode.value ? 'font-semibold text-neutral-400' : 'font-semibold text-lime-400'
);

const dateDetailClass: ComputedRef<string> = computed(() =>
    isNightMode.value ? 'text-neutral-500' : 'text-neutral-300'
);

const cardSurfaceClass: ComputedRef<string> = computed(() =>
    isNightMode.value
        ? 'border-neutral-900 bg-neutral-950/90'
        : 'border-neutral-800 bg-neutral-900/90'
);

const onlineStatusClass: ComputedRef<string> = computed(() => {
    if (!isOnline.value) {
        return isNightMode.value ? 'text-red-400/75' : 'text-red-400';
    }
    return isNightMode.value ? 'text-lime-400/70' : 'text-lime-400';
});

const statusDotClass: ComputedRef<string> = computed(() => {
    if (!isOnline.value) {
        return isNightMode.value ? 'bg-red-500/75' : 'bg-red-500';
    }
    return isNightMode.value ? 'bg-lime-400/70' : 'bg-lime-400';
});

const cpuTempColorClass: ComputedRef<string> = computed(() => {
    const temp = stats.value.cpuTemp;
    if (temp === null) {
        return isNightMode.value ? 'text-neutral-400' : 'text-neutral-200';
    }
    if (temp >= 75) {
        return isNightMode.value ? 'text-red-400/80' : 'text-red-400';
    }
    if (temp >= 65) {
        return isNightMode.value ? 'text-amber-400/80' : 'text-amber-400';
    }
    return isNightMode.value ? 'text-neutral-400' : 'text-neutral-200';
});

const slides: DashboardSlide[] = [
    { id: 'clock', component: markRaw(Clock) },
    { id: 'weather', component: markRaw(Weather) },
];

const currentSlide: ComputedRef<DashboardSlide> = computed(() => {
    return slides[currentIndex.value] ?? slides[0]!;
});

function clearRevertTimer(): void {
    if (revertTimeoutId !== undefined) {
        window.clearTimeout(revertTimeoutId);
        revertTimeoutId = undefined;
    }
}

function scheduleRevertToClock(): void {
    clearRevertTimer();
    revertTimeoutId = window.setTimeout(() => {
        currentIndex.value = 0;
        revertTimeoutId = undefined;
    }, REVERT_TO_CLOCK_MS);
}

function handleViewToggle(): void {
    const nextIndex = (currentIndex.value + 1) % slides.length;
    currentIndex.value = nextIndex;

    if (nextIndex === 0) {
        clearRevertTimer();
    } else {
        scheduleRevertToClock();
    }
}

onUnmounted(() => {
    clearRevertTimer();
});
</script>

<template>
    <main
        class="flex h-80 w-120 flex-col justify-between bg-tn-bg p-3"
        :class="primaryTextClass">
        <header class="flex items-center justify-between text-xs font-medium text-neutral-400">
            <div class="flex items-center gap-1.5">
                <span
                    class="h-2 w-2 rounded-full"
                    :class="statusDotClass" />
                <span
                    class="tracking-wider uppercase"
                    :class="isNightMode ? 'text-neutral-500' : 'text-neutral-400'">
                    Danhs RPi
                </span>
            </div>
            <time
                id="date"
                class="inline-flex items-center gap-1">
                <span :class="weekdayClass">{{ weekday }},</span>
                <span :class="dateDetailClass">{{ dateDetail }}</span>
            </time>
        </header>

        <div
            role="button"
            tabindex="0"
            class="flex flex-1 cursor-pointer flex-col justify-center focus:outline-none"
            @click="handleViewToggle"
            @keydown.enter.prevent="handleViewToggle"
            @keydown.space.prevent="handleViewToggle">
            <component
                :is="currentSlide.component"
                :key="currentSlide.id"
                :weather="weather"
                :is-loading="isLoading"
                :has-error="hasError"
                :is-night-mode="isNightMode"
                :time-color-class="timeColorClass"
                :primary-text-class="primaryTextClass"
                :secondary-text-class="secondaryTextClass" />
        </div>

        <footer class="grid grid-cols-3 gap-2 text-center">
            <div
                class="rounded-lg border px-2 py-1.5"
                :class="cardSurfaceClass">
                <div class="text-[10px] tracking-wider text-neutral-500 uppercase">CPU Temp</div>
                <div
                    class="mt-0.5 font-mono text-xs font-semibold tabular-nums"
                    :class="cpuTempColorClass">
                    {{ stats.cpuTemp !== null ? `${stats.cpuTemp}°C` : '--' }}
                </div>
            </div>

            <div
                class="rounded-lg border px-2 py-1.5"
                :class="cardSurfaceClass">
                <div class="text-[10px] tracking-wider text-neutral-500 uppercase">Network</div>
                <div
                    class="mt-0.5 font-mono text-xs font-semibold"
                    :class="onlineStatusClass">
                    {{ isOnline ? 'Online' : 'Offline' }}
                </div>
            </div>

            <div
                class="rounded-lg border px-2 py-1.5"
                :class="cardSurfaceClass">
                <div class="text-[10px] tracking-wider text-neutral-500 uppercase">Uptime</div>
                <div
                    class="mt-0.5 font-mono text-xs font-semibold tabular-nums"
                    :class="isNightMode ? 'text-neutral-400' : 'text-neutral-200'">
                    {{ stats.uptime }}
                </div>
            </div>
        </footer>
    </main>
</template>
