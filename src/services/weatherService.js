// to be handled by: Oladele Ogunyemi
import { env } from '../config/env.js';

// Current weather from OpenWeatherMap for the crisis warning

const URL = 'https://api.openweathermap.org/data/2.5/weather';
const CACHE_MS = 15 * 60 * 1000;

// Keyed by lowercase city, so users in the same city share one call
const cache = new Map();

// Never throws. Returns null when weather isn't available, and the check carries on without it.
export async function getCurrentWeather(city) {
  if (!env.openWeatherApiKey || !city?.trim()) return null;

  const key = city.trim().toLowerCase();
  const saved = cache.get(key);
  if (saved && Date.now() - saved.savedAt < CACHE_MS) return saved.weather;

  // ",NG" keeps the match to Nigerian cities
  const url = `${URL}?q=${encodeURIComponent(city.trim())},NG&units=metric&appid=${env.openWeatherApiKey}`;

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) {
      // Never log the URL, it has the key
      console.warn(`Weather unavailable for "${city}" (status ${response.status})`);
      return null;
    }

    const data = await response.json();
    const weather = {
      city: data.name,
      temperature_c: data.main.temp,
      feels_like_c: data.main.feels_like,
      humidity: data.main.humidity,
      description: data.weather?.[0]?.description ?? null,
    };
    cache.set(key, { weather, savedAt: Date.now() });
    return weather;
  } catch (err) {
    console.warn(`Weather unavailable for "${city}": ${err.message}`);
    return null;
  }
}

// For tests only
export function clearWeatherCache() {
  cache.clear();
}
