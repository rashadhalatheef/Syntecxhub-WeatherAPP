import React from 'react';

const WeatherCard = ({ data, unit }) => {
  if (!data) return null;

  const { name, main, weather, wind, dt, sys } = data;
  const date = new Date(dt * 1000).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const unitLabel = unit === 'metric' ? 'C' : 'F';
  const windUnit = unit === 'metric' ? 'km/h' : 'mph';
  const windSpeed = unit === 'metric'
    ? Math.round(wind.speed * 3.6)
    : Math.round(wind.speed);

  // Sunrise / Sunset
  const formatTime = (unix) =>
    new Date(unix * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="w-full max-w-2xl mx-auto p-8 glass-card mb-2 overflow-hidden relative">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-weather-accent/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
        <div className="text-center md:text-left">
          <div className="flex items-center gap-2 justify-center md:justify-start mb-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-weather-accent" viewBox="0 0 24 24" fill="currentColor">
              <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-2.099 3.35-4.61 3.35-7.83a6.75 6.75 0 00-13.5 0c0 3.22 1.406 5.73 3.35 7.83a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.144.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
            </svg>
            <h2 className="text-4xl font-bold text-white">{name}, {sys?.country}</h2>
          </div>
          <p className="text-lg text-white/50">{date}</p>
          <div className="mt-6">
            <span className="text-8xl font-black text-white leading-none">
              {Math.round(main.temp)}°
            </span>
            <span className="text-3xl text-white/40 align-top ml-1">{unitLabel}</span>
          </div>
          <p className="text-white/50 mt-1">
            Feels like {Math.round(main.feels_like)}° · H:{Math.round(main.temp_max)}° L:{Math.round(main.temp_min)}°
          </p>
        </div>

        <div className="flex flex-col items-center">
          <img
            src={`https://openweathermap.org/img/wn/${weather[0].icon}@4x.png`}
            alt={weather[0].description}
            className="w-36 h-36 drop-shadow-lg"
          />
          <p className="text-2xl font-semibold text-white capitalize">
            {weather[0].description}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10 pt-8 border-t border-white/10">
        <StatItem label="Humidity" value={`${main.humidity}%`} icon="💧" />
        <StatItem label="Wind" value={`${windSpeed} ${windUnit}`} icon="🌬️" />
        <StatItem label="Sunrise" value={formatTime(sys?.sunrise)} icon="🌅" />
        <StatItem label="Sunset" value={formatTime(sys?.sunset)} icon="🌇" />
      </div>
    </div>
  );
};

const StatItem = ({ label, value, icon }) => (
  <div className="text-center p-3 rounded-xl hover:bg-white/5 transition-colors">
    <span className="text-2xl">{icon}</span>
    <p className="text-white/40 text-xs mt-1 mb-0.5 uppercase tracking-wider">{label}</p>
    <p className="text-white font-semibold text-sm">{value}</p>
  </div>
);

export default WeatherCard;
