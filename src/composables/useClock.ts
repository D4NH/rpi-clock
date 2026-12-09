import { ref, computed, onMounted, onUnmounted } from 'vue';
import type { ComputedRef, Ref } from 'vue';

export interface UseClockReturn {
    formattedTime: ComputedRef<string>;
    weekday: ComputedRef<string>;
    dateDetail: ComputedRef<string>;
    formattedDate: ComputedRef<string>;
    currentHour: ComputedRef<number>;
}

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
});

const DATE_PARTS_FORMATTER = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
});

function formatPaddedDateDetail(date: Date): string {
    const parts = DATE_PARTS_FORMATTER.formatToParts(date);
    const map = new Map<string, string>();

    for (const part of parts) {
        if (part.type !== 'literal') {
            map.set(part.type, part.value);
        }
    }

    const day = String(date.getDate()).padStart(2, '0');
    const month = map.get('month') ?? '';
    const year = map.get('year') ?? '';

    return `${day} ${month} ${year}`.trim();
}

export function useClock(): UseClockReturn {
    const now: Ref<Date> = ref(new Date());
    let timerId: number | undefined;

    const formattedTime: ComputedRef<string> = computed(() => {
        const hours = String(now.value.getHours()).padStart(2, '0');
        const minutes = String(now.value.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    });

    const dayStamp: ComputedRef<string> = computed(() => {
        const d = now.value;
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    });

    const weekday: ComputedRef<string> = computed(() => {
        void dayStamp.value;
        return WEEKDAY_FORMATTER.format(now.value);
    });

    const dateDetail: ComputedRef<string> = computed(() => {
        void dayStamp.value;
        return formatPaddedDateDetail(now.value);
    });

    const formattedDate: ComputedRef<string> = computed(() => {
        return `${weekday.value}, ${dateDetail.value}`;
    });

    const currentHour: ComputedRef<number> = computed(() => now.value.getHours());

    function syncClock(): void {
        const current = new Date();
        if (current.getMinutes() !== now.value.getMinutes()) {
            now.value = current;
        }
    }

    onMounted(() => {
        now.value = new Date();
        timerId = window.setInterval(syncClock, 1000);
    });

    onUnmounted(() => {
        if (timerId !== undefined) {
            clearInterval(timerId);
        }
    });

    return {
        formattedTime,
        weekday,
        dateDetail,
        formattedDate,
        currentHour,
    };
}
