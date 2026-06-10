import React from 'react';

const Forecast = ({ data, unit }) => {
  if (!data || data.length === 0) return null;

  const unitLabel = unit === 'metric' ? '°C' : '°F';

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h3 className="text-sm font-semibold text-white/40 mb-4 uppercase tracking-widest">5-Day Forecast</h3>
      <div className="glass-card overflow-hidden">
        {data.map((item, index) => {
          const date = new Date(item.dt * 1000);
          const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
          const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

          return (
            <div
              key={index}
              className={`flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-colors group ${
                index < data.length - 1 ? 'border-b border-white/5' : ''
              }`}
            >
              <div className="w-28">
                <p className="text-white font-semibold">{dayName}</p>
                <p className="text-white/40 text-sm">{monthDay}</p>
              </div>

              <div className="flex items-center gap-2">
                <img
                  src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
                  alt={item.weather[0].description}
                  className="w-10 h-10 group-hover:scale-110 transition-transform"
                />
                <span className="text-white/60 text-sm capitalize w-32 hidden md:block">
                  {item.weather[0].description}
                </span>
              </div>

              <div className="flex items-center gap-3 text-right">
                <span className="text-white/40 text-sm">{Math.round(item.main.temp_min)}°</span>
                {/* Temperature bar */}
                <div className="w-16 h-1.5 bg-white/10 rounded-full hidden md:block overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-weather-accent to-orange-400 rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(10, ((item.main.temp - item.main.temp_min) / (item.main.temp_max - item.main.temp_min || 1)) * 100))}%`
                    }}
                  />
                </div>
                <span className="text-white font-bold">{Math.round(item.main.temp_max)}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Forecast;
