/**
 * SearchBar.jsx
 *
 * Controlled search input with:
 *  - Recent city history (up to MAX_RECENT entries) persisted to localStorage.
 *  - Dropdown suggestions shown on focus, hidden on outside click.
 *  - Empty-input guard: trims whitespace before triggering a search.
 */

import React, { useState, useEffect, useRef } from 'react';

/** localStorage key for persisting recent city searches */
const RECENT_KEY = 'skycast_recent_cities';
/** Maximum number of recent entries displayed */
const MAX_RECENT = 5;

/**
 * SearchBar component.
 * @param {{ onSearch: (city: string) => void }} props
 */
const SearchBar = ({ onSearch }) => {
  const [query, setQuery]                   = useState('');
  const [recentCities, setRecentCities]     = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Ref attached to the wrapper div — used to detect outside clicks
  const wrapperRef = useRef(null);

  /** Hydrate recent-city list from localStorage on first render only. */
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      setRecentCities(stored);
    } catch {
      // Corrupted storage entry — start fresh
      setRecentCities([]);
    }
  }, []); // ← runs once; no dependencies needed

  /**
   * Close the dropdown when the user clicks anywhere outside the search wrapper.
   * The listener is registered once and cleaned up on unmount.
   */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []); // ← stable ref, no re-registration needed

  /**
   * Prepend a city to the recent list (deduplicating case-insensitively)
   * and persist the updated list to localStorage.
   * @param {string} city
   */
  const saveToRecent = (city) => {
    const updated = [
      city,
      ...recentCities.filter((c) => c.toLowerCase() !== city.toLowerCase()),
    ].slice(0, MAX_RECENT);

    setRecentCities(updated);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  };

  /** Form submit handler — guards against empty / whitespace-only input. */
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return; // ← empty-input guard
    saveToRecent(trimmed);
    onSearch(trimmed);
    setQuery('');
    setShowSuggestions(false);
  };

  /** Suggestion click — treat the same as a normal search submission. */
  const handleSuggestionClick = (city) => {
    saveToRecent(city);
    onSearch(city);
    setQuery('');
    setShowSuggestions(false);
  };

  /** Clear all stored recent cities. stopPropagation prevents dropdown toggle. */
  const handleClearRecent = (e) => {
    e.stopPropagation();
    setRecentCities([]);
    localStorage.removeItem(RECENT_KEY);
  };

  return (
    <div className="w-full max-w-xl mx-auto mb-10" ref={wrapperRef}>
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Search for a city..."
          aria-label="City search"
          className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-weather-accent/50 transition-all duration-300"
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-weather-accent text-slate-900 rounded-xl hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer font-bold"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>

        {/* Recent-searches dropdown — only visible when focused and history exists */}
        {showSuggestions && recentCities.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800/90 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50">
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <span className="text-xs text-white/40 uppercase tracking-widest font-semibold">
                Recent Searches
              </span>
              <button
                type="button"
                onClick={handleClearRecent}
                className="text-xs text-white/30 hover:text-red-400 transition-colors"
              >
                Clear all
              </button>
            </div>

            {recentCities.map((city, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSuggestionClick(city)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/10 text-left transition-colors group"
              >
                {/* Clock icon */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white/30 group-hover:text-weather-accent transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-white/80 group-hover:text-white transition-colors">{city}</span>
              </button>
            ))}
          </div>
        )}
      </form>
    </div>
  );
};

export default SearchBar;
