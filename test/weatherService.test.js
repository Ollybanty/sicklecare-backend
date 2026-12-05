// fetch is faked, so no real call goes out
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { env } from '../src/config/env.js';
import { getCurrentWeather, clearWeatherCache } from '../src/services/weatherService.js';

const realFetch = globalThis.fetch;
const realKey = env.openWeatherApiKey;
let calls;

function fakeFetch(respond) {
  calls = [];
  globalThis.fetch = async (url) => {
    calls.push(url);
    return respond(url);
  };
}
const ok = (body) => ({ ok: true, status: 200, json: async () => body });
const lagos = {
  name: 'Lagos',
  main: { temp: 31.2, feels_like: 36, humidity: 74 },
  weather: [{ description: 'few clouds' }],
};

beforeEach(() => {
  env.openWeatherApiKey = 'test-key';
  clearWeatherCache();
});
afterEach(() => {
  globalThis.fetch = realFetch;
  env.openWeatherApiKey = realKey;
});

test('returns the weather in our own shape', async () => {
  fakeFetch(() => ok(lagos));
  const w = await getCurrentWeather('Lagos');
  assert.deepEqual(w, {
    city: 'Lagos',
    temperature_c: 31.2,
    feels_like_c: 36,
    humidity: 74,
    description: 'few clouds',
  });
  assert.match(calls[0], /q=Lagos,NG&units=metric/);
});

test('encodes the city name in the URL', async () => {
  fakeFetch(() => ok(lagos));
  await getCurrentWeather('Port Harcourt');
  assert.match(calls[0], /q=Port%20Harcourt,NG/);
});

test('a second call for the same city (any case) uses the cache', async () => {
  fakeFetch(() => ok(lagos));
  await getCurrentWeather('Lagos');
  await getCurrentWeather(' lagos ');
  assert.equal(calls.length, 1);
});

test('no key or no city: null, and no call is made', async () => {
  fakeFetch(() => ok(lagos));
  assert.equal(await getCurrentWeather(null), null);
  assert.equal(await getCurrentWeather('  '), null);
  env.openWeatherApiKey = '';
  assert.equal(await getCurrentWeather('Lagos'), null);
  assert.equal(calls.length, 0);
});

test('city not found (404): null, and it is not cached', async () => {
  fakeFetch(() => ({ ok: false, status: 404, json: async () => ({}) }));
  assert.equal(await getCurrentWeather('Nowhere'), null);
  await getCurrentWeather('Nowhere');
  assert.equal(calls.length, 2);
});

test('network error or timeout: null, never throws', async () => {
  fakeFetch(() => {
    throw new Error('The operation was aborted due to timeout');
  });
  assert.equal(await getCurrentWeather('Lagos'), null);
});
