import { ref, onMounted, onUnmounted } from 'vue';
import type { Ref } from 'vue';
import type { WeatherState, OpenMeteoResponse, DailyForecast } from '@/types/weather';
import { isRainCode, resolveWeatherVisual } from '@/types/weather';

const NORMAL_POLL_MS = 15 * 60 * 1000;
const RETRY_POLL_MS = 15 * 1000;

function getRelativeDayLabel(isoDate: string, offsetDays: number): string {
    if (offsetDays === 1) return 'Tomorrow';

    const [year, month, day] = isoDate.split('-').map(Number);
    const dateObj = new Date(year ?? 2026, (month ?? 1) - 1, day ?? 1);
    return new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(dateObj);
}

function buildDailyForecast(data: OpenMeteoResponse): DailyForecast[] {
    const futureDays: DailyForecast[] = [];

    for (let i = 1; i <= 3; i++) {
        const dateStr = data.daily.time[i];
        const code = data.daily.weather_code[i];
        const max = data.daily.temperature_2m_max[i];
        const min = data.daily.temperature_2m_min[i];

        if (dateStr !== undefined && code !== undefined && max !== undefined && min !== undefined) {
            futureDays.push({
                date: dateStr,
                relativeLabel: getRelativeDayLabel(dateStr, i),
                tempMax: Math.round(max),
                tempMin: Math.round(min),
                weatherCode: code,
            });
        }
    }

    return futureDays;
}

export function useWeather(latitude = -7.7956, longitude = 110.3695) {
    const weather: Ref<WeatherState | null> = ref(null);
    const isLoading: Ref<boolean> = ref(true);
    const hasError: Ref<boolean> = ref(false);

    let pollTimeout: number | undefined;
    let isDisposed = false;
    let isFetching = false;

    function clearPollTimer(): void {
        if (pollTimeout !== undefined) {
            window.clearTimeout(pollTimeout);
            pollTimeout = undefined;
        }
    }

    function scheduleNextPoll(delayMs: number): void {
        clearPollTimer();
        if (isDisposed) return;

        pollTimeout = window.setTimeout(() => {
            void fetchWeather();
        }, delayMs);
    }

    async function fetchWeather(): Promise<void> {
        if (isFetching || isDisposed) return;
        isFetching = true;

        try {
            const url = new URL('https://api.open-meteo.com/v1/forecast');
            url.searchParams.set('latitude', String(latitude));
            url.searchParams.set('longitude', String(longitude));
            url.searchParams.set(
                'current',
                'temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code'
            );
            url.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min');
            url.searchParams.set('wind_speed_unit', 'kmh');
            url.searchParams.set('timezone', 'auto');
            url.searchParams.set('forecast_days', '4');

            const response = await fetch(url.toString());
            if (!response.ok) throw new Error('Weather fetch failed');

            const data: OpenMeteoResponse = await response.json();
            const currentCode = data.current.weather_code;
            const visual = resolveWeatherVisual(currentCode);
            const raining = data.current.precipitation > 0 || isRainCode(currentCode);

            weather.value = {
                temperature: Math.round(data.current.temperature_2m),
                weatherCode: currentCode,
                conditionText:
                    raining && visual.conditionText !== 'Thunderstorm'
                        ? 'Raining'
                        : visual.conditionText,
                humidity: Math.round(data.current.relative_humidity_2m),
                windSpeed: Math.round(data.current.wind_speed_10m),
                isRaining: raining,
                forecast: buildDailyForecast(data),
            };
            hasError.value = false;
            scheduleNextPoll(NORMAL_POLL_MS);
        } catch {
            hasError.value = true;
            scheduleNextPoll(RETRY_POLL_MS);
        } finally {
            isFetching = false;
            isLoading.value = false;
        }
    }

    onMounted(() => {
        void fetchWeather();
    });

    onUnmounted(() => {
        isDisposed = true;
        clearPollTimer();
    });

    return {
        weather,
        isLoading,
        hasError,
    };
}
