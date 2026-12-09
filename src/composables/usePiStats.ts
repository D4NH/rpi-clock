import { ref, onMounted, onUnmounted } from 'vue';

export interface PiStats {
    uptime: string;
    cpuTemp: number | null;
    memPct: number | null;
    localIp: string;
}

export function usePiStats(endpoint = '/pi-stats.json') {
    const stats = ref<PiStats>({
        uptime: '--',
        cpuTemp: null,
        memPct: null,
        localIp: '--',
    });
    const isOnline = ref<boolean>(navigator.onLine);
    let timerId: number | undefined;

    function updateOnlineStatus(): void {
        isOnline.value = navigator.onLine;
    }

    async function fetchStats(): Promise<void> {
        try {
            const response = await fetch(`${endpoint}?t=${Date.now()}`, {
                cache: 'no-store',
            });
            if (!response.ok) return;
            const data: PiStats = await response.json();
            stats.value = data;
        } catch {
            // Retain previous stats on transient read failure
        }
    }

    onMounted(() => {
        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);

        void fetchStats();
        timerId = window.setInterval(() => {
            void fetchStats();
        }, 60 * 1000);
    });

    onUnmounted(() => {
        window.removeEventListener('online', updateOnlineStatus);
        window.removeEventListener('offline', updateOnlineStatus);

        if (timerId !== undefined) {
            clearInterval(timerId);
        }
    });

    return {
        stats,
        isOnline,
    };
}
