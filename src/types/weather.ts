import type { Component } from 'vue';
import {
    Sun,
    CloudSun,
    Cloud,
    CloudFog,
    CloudDrizzle,
    CloudRain,
    CloudSnow,
    CloudLightning,
} from 'lucide-vue-next';

export interface WeatherVisual {
    icon: Component;
    colorClass: string;
    conditionText: string;
}

export interface DailyForecast {
    date: string;
    relativeLabel: string;
    tempMax: number;
    tempMin: number;
    weatherCode: number;
}

export interface WeatherState {
    temperature: number;
    weatherCode: number;
    conditionText: string;
    humidity: number;
    windSpeed: number;
    isRaining: boolean;
    forecast: DailyForecast[];
}

export interface OpenMeteoResponse {
    current: {
        temperature_2m: number;
        relative_humidity_2m: number;
        wind_speed_10m: number;
        precipitation: number;
        weather_code: number;
    };
    daily: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
    };
}

export function isRainCode(code: number): boolean {
    return (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 95 && code <= 99);
}

export function resolveWeatherVisual(code: number): WeatherVisual {
    if (code === 0) {
        return { icon: Sun, colorClass: 'text-amber-400', conditionText: 'Clear Sky' };
    }
    if (code >= 1 && code <= 2) {
        return { icon: CloudSun, colorClass: 'text-amber-300', conditionText: 'Partly Cloudy' };
    }
    if (code === 3) {
        return { icon: Cloud, colorClass: 'text-slate-300', conditionText: 'Overcast' };
    }
    if (code === 45 || code === 48) {
        return { icon: CloudFog, colorClass: 'text-zinc-400', conditionText: 'Foggy' };
    }
    if (code >= 51 && code <= 57) {
        return { icon: CloudDrizzle, colorClass: 'text-sky-400', conditionText: 'Drizzle' };
    }
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
        return { icon: CloudRain, colorClass: 'text-blue-400', conditionText: 'Raining' };
    }
    if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
        return { icon: CloudSnow, colorClass: 'text-cyan-200', conditionText: 'Snowing' };
    }
    if (code >= 95 && code <= 99) {
        return {
            icon: CloudLightning,
            colorClass: 'text-purple-400',
            conditionText: 'Thunderstorm',
        };
    }
    return { icon: Cloud, colorClass: 'text-slate-300', conditionText: 'Cloudy' };
}

export function shortenCondition(text: string): string {
    const map: Record<string, string> = {
        'Partly Cloudy': 'Ptly Cloudy',
        Thunderstorm: 'T-Storm',
    };
    return map[text] ?? text;
}
