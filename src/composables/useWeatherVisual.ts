import type { Component } from 'vue';
import {
    Sun,
    Moon,
    CloudSun,
    CloudMoon,
    Cloud,
    CloudFog,
    CloudDrizzle,
    CloudRain,
    CloudLightning,
    Snowflake,
} from 'lucide-vue-next';

export interface WeatherVisual {
    icon: Component;
    colorClass: string;
}

export function getWeatherVisual(rawCondition: string, isNight = false): WeatherVisual {
    const text = rawCondition.toLowerCase();

    if (text.includes('thunder') || text.includes('storm')) {
        return { icon: CloudLightning, colorClass: 'text-yellow-300' };
    }
    if (text.includes('drizzle')) {
        return { icon: CloudDrizzle, colorClass: 'text-sky-300' };
    }
    if (text.includes('rain') || text.includes('shower')) {
        return { icon: CloudRain, colorClass: 'text-sky-400' };
    }
    if (text.includes('snow') || text.includes('sleet') || text.includes('ice')) {
        return { icon: Snowflake, colorClass: 'text-cyan-200' };
    }
    if (text.includes('fog') || text.includes('mist') || text.includes('haze')) {
        return { icon: CloudFog, colorClass: 'text-tn-muted' };
    }
    if (text.includes('partly') || text.includes('pt cloudy') || text.includes('fair')) {
        return isNight
            ? { icon: CloudMoon, colorClass: 'text-slate-300' }
            : { icon: CloudSun, colorClass: 'text-amber-300' };
    }
    if (text.includes('cloud') || text.includes('overcast')) {
        return { icon: Cloud, colorClass: 'text-tn-muted' };
    }
    if (text.includes('clear') || text.includes('sunny')) {
        return isNight
            ? { icon: Moon, colorClass: 'text-slate-200' }
            : { icon: Sun, colorClass: 'text-amber-400' };
    }

    return { icon: Cloud, colorClass: 'text-tn-muted' };
}
