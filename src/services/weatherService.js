// to be handled by: Oladele Ogunyemi
// Current weather for a city from OpenWeatherMap, used by the crisis warning.
//
// Task: build getCurrentWeather(city).
//   - GET https://api.openweathermap.org/data/2.5/weather?q=<city>,NG&units=metric&appid=<key>
//     (key in env.openWeatherApiKey). Use encodeURIComponent on the city.
//   - Return { city, temperature_c, feels_like_c, humidity, description }.
//   - Use AbortSignal.timeout(8000) so a slow weather API can't hang the request.
//   - Never throw. If there's no key, no city, or the call fails, return null: the risk check
//     still works from symptoms alone, it just skips the weather points.
//   - Optional: keep results in a Map for 15 minutes per city, so many users in Lagos share one
//     call (the free plan allows 60 calls a minute).
//
// Spec: proposal sections 6 and 7
export async function getCurrentWeather(city) {
  return null;
}
