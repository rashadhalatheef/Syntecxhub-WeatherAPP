/**
 * App.jsx — Root application component for SkyCast.
 *
 * Responsibilities:
 *  - Owns the `unit` state ('metric' | 'imperial') since it governs both
 *    the API fetch and how WeatherCard / Forecast render values.
 *  - Tracks the last-searched city in a `ref` (not state) so that toggling
 *    the unit can re-fetch the same city without triggering an extra render.
 *  - Delegates all API logic to the `useWeather` hook.
 *  - Renders three mutually exclusive UI states:
 *      1. Loading spinner (isLoading)
 *      2. Error card     (!isLoading && error)
 *      3. Weather data   (!isLoading && !error)
 */

import React, { useEffect, useRef, useState } from 'react';
import SearchBar  from './components/SearchBar/SearchBar';
import WeatherCard from './components/WeatherCard/WeatherCard';
import Forecast   from './components/Forecast/Forecast';
import UnitToggle from './components/UnitToggle/UnitToggle';
import { useWeather } from './hooks/useWeather';

const DEFAULT_CITY = 'London';

function App() {
  const { weatherData, forecastData, isLoading, error, fetchWeather } = useWeather();

  // Temperature unit — drives both the API request and display labels
  const [unit, setUnit] = useState('metric');

  // Ref (not state) avoids re-renders when only tracking the last city name
  const lastCityRef = useRef(DEFAULT_CITY);

  /**
   * On first render, fetch the default city.
   * `fetchWeather` is stable (memoised with useCallback), so this effect
   * runs exactly once — no ESLint exhaustive-deps issue.
   */
  useEffect(() => {
    fetchWeather(DEFAULT_CITY, 'metric');
  }, [fetchWeather]); // ← including fetchWeather satisfies the linter; it is stable

  /** Called by SearchBar when the user submits a city name. */
  const handleSearch = (city) => {
    lastCityRef.current = city;
    fetchWeather(city, unit);
  };

  /**
   * Called by UnitToggle when the user switches °C ↔ °F.
   * Short-circuits if the same unit is clicked twice to avoid a redundant fetch.
   */
  const handleUnitToggle = (newUnit) => {
    if (newUnit === unit) return;
    setUnit(newUnit);
    fetchWeather(lastCityRef.current, newUnit);
  };

  return (
    <div className="min-h-screen py-10 px-4">
      {/* ── Header ───────────────────────────────────────────────────────── */}
      <header className="text-center mb-10">
        <h1 className="text-5xl md:text-7xl font-black text-white mb-2 tracking-tight">
          SKY<span className="text-weather-accent">CAST</span>
        </h1>
        <p className="text-white/30 text-sm tracking-widest uppercase">
          Modern Weather Forecasting
        </p>
      </header>

      <main className="max-w-2xl mx-auto">
        {/* Search + unit toggle are always visible */}
        <SearchBar  onSearch={handleSearch} />
        <UnitToggle unit={unit} onToggle={handleUnitToggle} />

        {/* ── State 1: Loading ─────────────────────────────────────────── */}
        {isLoading && (
          <div className="flex flex-col justify-center items-center py-24 gap-4">
            <div className="relative w-16 h-16">
              {/* Static outer ring */}
              <div className="absolute inset-0 rounded-full border-2 border-white/10" />
              {/* Spinning accent ring */}
              <div className="absolute inset-0 rounded-full border-2 border-t-weather-accent animate-spin" />
            </div>
            <p className="text-white/40 text-sm animate-pulse">Fetching weather data…</p>
          </div>
        )}

        {/* ── State 2: Error ───────────────────────────────────────────── */}
        {!isLoading && error && (
          <div className="p-8 glass-card border border-red-500/20 text-center mb-6">
            <div className="w-14 h-14 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 text-red-400"
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Something went wrong</h3>
            <p className="text-white/40 text-sm mb-6">{error}</p>
            {/* Fallback CTA — resets to the default city */}
            <button
              onClick={() => {
                lastCityRef.current = DEFAULT_CITY;
                fetchWeather(DEFAULT_CITY, unit);
              }}
              className="inline-flex items-center gap-2 px-5 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors border border-white/10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Try {DEFAULT_CITY}
            </button>
          </div>
        )}

        {/* ── State 3: Successful data ─────────────────────────────────── */}
        {!isLoading && !error && (
          <div className="space-y-4">
            {weatherData  && <WeatherCard data={weatherData}  unit={unit} />}
            {forecastData && <Forecast    data={forecastData} unit={unit} />}
          </div>
        )}
      </main>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="mt-16 text-center text-white/15 text-xs tracking-widest uppercase">
        <p>© 2026 SkyCast · Powered by OpenWeatherMap</p>
      </footer>
    </div>
  );
}

export default App;
