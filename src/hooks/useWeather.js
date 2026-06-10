/**
 * useWeather.js
 *
 * Custom React hook that encapsulates all weather API logic for SkyCast.
 *
 * Data-Fetching Flow:
 *  1. Guard: reject empty city names and missing API keys early.
 *  2. Set `isLoading = true` and clear any previous data / errors.
 *  3. Parallel-friendly sequential fetch:
 *       a. GET /weather  → current conditions for the city.
 *       b. GET /forecast → 3-hourly data for 5 days; filtered to midday (12:00)
 *          readings to derive one representative entry per day.
 *  4. On success: populate `weatherData` and `forecastData`.
 *  5. On failure: classify the error (404, 401, 5xx, network) and store a
 *     human-readable message in `error`.
 *  6. `finally`: always clear `isLoading`.
 *
 * The `unit` parameter ('metric' | 'imperial') is forwarded directly to the
 * OpenWeatherMap API so temperature values arrive pre-converted — no
 * client-side maths required.
 */

import { useState, useCallback } from 'react';

// Read env vars once at module level — safe because Vite inlines them at
// build time and they never change at runtime.
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = import.meta.env.VITE_OPENWEATHER_BASE_URL;

export const useWeather = () => {
  const [weatherData, setWeatherData]   = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [isLoading, setIsLoading]       = useState(false);
  const [error, setError]               = useState(null);

  /**
   * fetchWeather
   * @param {string} city  - City name to query (e.g. "London").
   * @param {string} unit  - 'metric' (°C, km/h) | 'imperial' (°F, mph).
   *
   * Wrapped in `useCallback` with an empty dependency array because all
   * values it closes over (API_KEY, BASE_URL, and the state setters) are
   * stable references that never change — preventing unnecessary re-renders
   * in consumer components.
   */
  const fetchWeather = useCallback(async (city, unit = 'metric') => {
    // ── Guard: empty input ──────────────────────────────────────────────────
    if (!city || city.trim() === '') return;

    // ── Guard: missing / placeholder API key ───────────────────────────────
    if (!API_KEY || API_KEY === 'your_api_key_here') {
      setError('Please provide a valid OpenWeatherMap API key in the .env file.');
      return;
    }

    // ── Reset state before fetch ────────────────────────────────────────────
    setIsLoading(true);
    setError(null);
    setWeatherData(null);
    setForecastData(null);

    try {
      // ── Step 1: Current weather ─────────────────────────────────────────
      const weatherRes = await fetch(
        `${BASE_URL}/weather?q=${encodeURIComponent(city)}&units=${unit}&appid=${API_KEY}`
      );

      // HTTP-level error handling — each status maps to a user-friendly message
      if (!weatherRes.ok) {
        if (weatherRes.status === 404) throw new Error('City not found. Please try another name.');
        if (weatherRes.status === 401) throw new Error('Invalid API Key. Please check your .env configuration.');
        if (weatherRes.status >= 500)  throw new Error('Weather service is currently down. Please try again later.');
        throw new Error(`Unexpected error: ${weatherRes.statusText}`);
      }

      const weatherJson = await weatherRes.json();

      // ── Step 2: 5-day / 3-hourly forecast ──────────────────────────────
      const forecastRes = await fetch(
        `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&units=${unit}&appid=${API_KEY}`
      );

      if (!forecastRes.ok) throw new Error('Could not load forecast data. Please try again.');

      const forecastJson = await forecastRes.json();

      // Filter to one reading per day (midday reading gives representative temps)
      const dailyForecast = forecastJson.list.filter((item) =>
        item.dt_txt.includes('12:00:00')
      );

      // ── Step 3: Commit successful data to state ─────────────────────────
      setWeatherData(weatherJson);
      setForecastData(dailyForecast);

    } catch (err) {
      // ── Error classification ────────────────────────────────────────────
      // `TypeError: Failed to fetch` → browser-level network failure (offline, CORS, etc.)
      if (err instanceof TypeError && err.message === 'Failed to fetch') {
        setError('Network error. Please check your internet connection.');
      } else {
        // Covers HTTP errors thrown above + any other runtime errors
        setError(err.message || 'An unexpected error occurred.');
      }
      // Ensure stale data is cleared when an error occurs
      setWeatherData(null);
      setForecastData(null);
    } finally {
      // Always runs — ensures the spinner disappears even if fetch throws
      setIsLoading(false);
    }
  }, []); // ← stable: API_KEY / BASE_URL are module-level constants; setters are stable

  return { weatherData, forecastData, isLoading, error, fetchWeather };
};
