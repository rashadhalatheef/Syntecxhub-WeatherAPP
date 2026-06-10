import React from 'react';

const UnitToggle = ({ unit, onToggle }) => {
  return (
    <div className="flex items-center justify-center mb-8">
      <div className="inline-flex items-center gap-1 p-1 bg-white/5 border border-white/10 rounded-xl">
        <button
          onClick={() => onToggle('metric')}
          className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
            unit === 'metric'
              ? 'bg-weather-accent text-slate-900 shadow-md'
              : 'text-white/50 hover:text-white'
          }`}
        >
          °C
        </button>
        <button
          onClick={() => onToggle('imperial')}
          className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
            unit === 'imperial'
              ? 'bg-weather-accent text-slate-900 shadow-md'
              : 'text-white/50 hover:text-white'
          }`}
        >
          °F
        </button>
      </div>
    </div>
  );
};

export default UnitToggle;
