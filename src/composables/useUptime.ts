import { ref, onMounted, onUnmounted } from 'vue';

interface UptimeResponse {
    seconds: number;
    formatted: string;
}

export function useUptime(endpoint = '/uptime.json') {
    const uptime = ref<string>('--');
    let timerId: number | undefined;

    async function fetchUptime(): Promise<void> {
        try {
            const response = await fetch(`${endpoint}?t=${Date.now()}`, {
                cache: 'no-store',
            });
            if (!response.ok) return;
            const data: UptimeResponse = await response.json();
            uptime.value = data.formatted;
        } catch {
            // Keep previous value on transient read error
        }
    }

    onMounted(() => {
        void fetchUptime();
        timerId = window.setInterval(() => {
            void fetchUptime();
        }, 60 * 1000);
    });

    onUnmounted(() => {
        if (timerId !== undefined) {
            clearInterval(timerId);
        }
    });

    return {
        uptime,
    };
}
