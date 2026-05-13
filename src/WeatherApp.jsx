
import { useState, useCallback } from "react";

const API_KEY = "872952e361e5dc26a57658319fd2cef6";

const WEATHER_BACKGROUNDS = {
  Clear: "radial-gradient(ellipse at 30% 20%, #f59e0b22 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, #fb923c18 0%, transparent 60%)",
  Clouds: "radial-gradient(ellipse at 40% 30%, #64748b22 0%, transparent 60%), radial-gradient(ellipse at 60% 70%, #47556920 0%, transparent 60%)",
  Rain: "radial-gradient(ellipse at 20% 20%, #3b82f622 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, #1e40af18 0%, transparent 60%)",
  Drizzle: "radial-gradient(ellipse at 30% 40%, #60a5fa20 0%, transparent 60%), radial-gradient(ellipse at 70% 60%, #93c5fd15 0%, transparent 60%)",
  Thunderstorm: "radial-gradient(ellipse at 50% 30%, #7c3aed22 0%, transparent 60%), radial-gradient(ellipse at 50% 70%, #4c1d9520 0%, transparent 60%)",
  Snow: "radial-gradient(ellipse at 40% 20%, #e0f2fe22 0%, transparent 60%), radial-gradient(ellipse at 60% 80%, #bae6fd18 0%, transparent 60%)",
  Mist: "radial-gradient(ellipse at 50% 50%, #94a3b820 0%, transparent 70%)",
  default: "radial-gradient(ellipse at 30% 30%, #1e293b22 0%, transparent 60%)",
};

const WEATHER_ICONS = {
  "01d": "☀️", "01n": "🌙",
  "02d": "⛅", "02n": "☁️",
  "03d": "☁️", "03n": "☁️",
  "04d": "☁️", "04n": "☁️",
  "09d": "🌧️", "09n": "🌧️",
  "10d": "🌦️", "10n": "🌧️",
  "11d": "⛈️", "11n": "⛈️",
  "13d": "❄️", "13n": "❄️",
  "50d": "🌫️", "50n": "🌫️",
};

const QUICK_CITIES = ["Mumbai", "Delhi", "Bangalore", "Kolkata", "Chennai", "London", "Tokyo", "New York","Bhubaneswar", "Hyderabad", "Pune", "Ahmedabad", "Jaipur", "Surat", "Lucknow", "Kanpur"];

function StatCard({ label, value, unit }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.04)",
      border: "0.5px solid rgba(255,255,255,0.08)",
      borderRadius: 12,
      padding: "1rem",
      display: "flex",
      flexDirection: "column",
      gap: 6,
    }}>
      <span style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "#64748b", fontFamily: "'DM Mono', monospace" }}>{label}</span>
      <span style={{ fontSize: 22, fontWeight: 600, color: "#f1f5f9" }}>{value}<span style={{ fontSize: 13, color: "#64748b", marginLeft: 3 }}>{unit}</span></span>
    </div>
  );
}

export default function WeatherApp() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchWeather = useCallback(async (cityName) => {
    const name = cityName || city.trim();
    if (!name) return;
    setLoading(true);
    setError("");
    setWeather(null);
    setForecast([]);

    try {
      // Current weather
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(name)}&appid=${API_KEY}&units=metric`
      );
      if (!res.ok) throw new Error(res.status === 404 ? "City not found. Try another name." : "Something went wrong. Try again.");
      const data = await res.json();
      setWeather(data);

      // 5-day forecast
      const foreRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(name)}&appid=${API_KEY}&units=metric&cnt=40`
      );
      const foreData = await foreRes.json();

      // Get one entry per day (noon time)
      const days = {};
      foreData.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString("en-US", { weekday: "short" });
        const hour = date.getHours();
        if (!days[day] || Math.abs(hour - 12) < Math.abs(new Date(days[day].dt * 1000).getHours() - 12)) {
          days[day] = item;
        }
      });

      const todayKey = new Date().toLocaleDateString("en-US", { weekday: "short" });
      const nextDays = Object.entries(days)
        .filter(([key]) => key !== todayKey)
        .slice(0, 5)
        .map(([day, item]) => ({ day, item }));

      setForecast(nextDays);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [city]);

  const bg = weather ? (WEATHER_BACKGROUNDS[weather.weather[0].main] || WEATHER_BACKGROUNDS.default) : WEATHER_BACKGROUNDS.default;
  const icon = weather ? (WEATHER_ICONS[weather.weather[0].icon] || "🌡️") : null;

  const windDir = (deg) => {
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(deg / 45) % 8];
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=DM+Mono:wght@300;400&display=swap" rel="stylesheet" />
      <div style={{ minHeight: "100vh", background: "#080c12", fontFamily: "'Outfit', sans-serif", color: "#f1f5f9", padding: "2rem 1rem", position: "relative", overflow: "hidden" }}>

        {/* Ambient background */}
        <div style={{ position: "fixed", inset: 0, background: bg, transition: "background 1s ease", pointerEvents: "none", zIndex: 0 }} />
        <div style={{ position: "fixed", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.015) 1px, transparent 1px)", backgroundSize: "32px 32px", pointerEvents: "none", zIndex: 0 }} />

        <div style={{ maxWidth: 600, margin: "0 auto", position: "relative", zIndex: 1 }}>

          {/* Header */}
          <div style={{ marginBottom: "2.5rem", textAlign: "center" }}>
            <div style={{ fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "#3b82f6", fontFamily: "'DM Mono', monospace", marginBottom: 10 }}>— live weather</div>
            <h1 style={{ fontSize: "clamp(2rem, 6vw, 3rem)", fontWeight: 300, margin: 0, letterSpacing: "-0.02em", color: "#f8fafc" }}>
              What's the<br /><span style={{ fontWeight: 700, color: "#38bdf8" }}>weather like?</span>
            </h1>
          </div>

          {/* Search */}
          <div style={{ display: "flex", gap: 10, marginBottom: "1rem" }}>
            <input
              value={city}
              onChange={e => setCity(e.target.value)}
              onKeyDown={e => e.key === "Enter" && fetchWeather()}
              placeholder="Search any city..."
              style={{
                flex: 1, background: "rgba(255,255,255,0.05)", border: "0.5px solid rgba(255,255,255,0.1)",
                borderRadius: 12, padding: "14px 18px", fontSize: 15, color: "#f1f5f9",
                fontFamily: "'Outfit', sans-serif", outline: "none", transition: "border-color 0.2s",
              }}
              onFocus={e => e.target.style.borderColor = "rgba(56,189,248,0.5)"}
              onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
            <button
              onClick={() => fetchWeather()}
              disabled={loading}
              style={{
                background: "#38bdf8", border: "none", borderRadius: 12, padding: "14px 22px",
                fontSize: 15, color: "#080c12", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "'Outfit', sans-serif", opacity: loading ? 0.7 : 1, transition: "opacity 0.2s",
                whiteSpace: "nowrap",
              }}
            >
              {loading ? "..." : "Search"}
            </button>
          </div>

          {/* Quick cities */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: "2rem" }}>
            {QUICK_CITIES.map(c => (
              <button key={c} onClick={() => { setCity(c); fetchWeather(c); }}
                style={{
                  background: "rgba(255,255,255,0.04)", border: "0.5px solid rgba(255,255,255,0.08)",
                  borderRadius: 99, padding: "5px 14px", fontSize: 12, color: "#94a3b8",
                  cursor: "pointer", fontFamily: "'Outfit', sans-serif", transition: "all 0.2s",
                }}
                onMouseOver={e => { e.currentTarget.style.background = "rgba(56,189,248,0.1)"; e.currentTarget.style.color = "#38bdf8"; e.currentTarget.style.borderColor = "rgba(56,189,248,0.3)"; }}
                onMouseOut={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div style={{ background: "rgba(239,68,68,0.1)", border: "0.5px solid rgba(239,68,68,0.3)", borderRadius: 12, padding: "1rem 1.25rem", color: "#fca5a5", fontSize: 14, marginBottom: "1.5rem", textAlign: "center" }}>
              {error}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div style={{ textAlign: "center", padding: "3rem", color: "#38bdf8", fontSize: 14, fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em" }}>
              Fetching weather data...
            </div>
          )}

          {/* Weather Card */}
          {weather && !loading && (
            <div style={{ animation: "fadeUp 0.5s ease both" }}>

              {/* Main card */}
              <div style={{
                background: "rgba(255,255,255,0.04)", border: "0.5px solid rgba(255,255,255,0.1)",
                borderRadius: 20, padding: "2rem", marginBottom: "1rem",
                backdropFilter: "blur(20px)",
              }}>
                {/* City + country */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
                  <div>
                    <h2 style={{ fontSize: "clamp(1.5rem, 4vw, 2rem)", fontWeight: 600, margin: 0 }}>
                      {weather.name}
                    </h2>
                    <div style={{ fontSize: 13, color: "#64748b", marginTop: 4, fontFamily: "'DM Mono', monospace" }}>
                      {weather.sys.country} · {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                    </div>
                  </div>
                  <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "#38bdf8", background: "rgba(56,189,248,0.1)", padding: "4px 12px", borderRadius: 99 }}>
                    Live
                  </div>
                </div>

                {/* Temp + icon */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
                  <div>
                    <div style={{ fontSize: "clamp(4rem, 12vw, 6rem)", fontWeight: 700, lineHeight: 1, letterSpacing: "-0.04em" }}>
                      {Math.round(weather.main.temp)}°
                    </div>
                    <div style={{ fontSize: 16, color: "#94a3b8", marginTop: 6, textTransform: "capitalize" }}>
                      {weather.weather[0].description}
                    </div>
                    <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>
                      Feels like {Math.round(weather.main.feels_like)}° · H:{Math.round(weather.main.temp_max)}° L:{Math.round(weather.main.temp_min)}°
                    </div>
                  </div>
                  <div style={{ fontSize: "clamp(4rem, 12vw, 6rem)", lineHeight: 1 }}>{icon}</div>
                </div>

                {/* Stats grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
                  <StatCard label="Humidity" value={weather.main.humidity} unit="%" />
                  <StatCard label="Wind" value={`${Math.round(weather.wind.speed * 3.6)} ${windDir(weather.wind.deg)}`} unit="km/h" />
                  <StatCard label="Pressure" value={weather.main.pressure} unit="hPa" />
                  <StatCard label="Visibility" value={weather.visibility ? (weather.visibility / 1000).toFixed(1) : "N/A"} unit="km" />
                </div>
              </div>

              {/* Sunrise / Sunset */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: "1rem" }}>
                {[
                  { label: "Sunrise", time: weather.sys.sunrise, icon: "🌅" },
                  { label: "Sunset", time: weather.sys.sunset, icon: "🌇" },
                ].map(({ label, time, icon: ic }) => (
                  <div key={label} style={{ background: "rgba(255,255,255,0.04)", border: "0.5px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "1rem", textAlign: "center" }}>
                    <div style={{ fontSize: 24, marginBottom: 6 }}>{ic}</div>
                    <div style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "#64748b", fontFamily: "'DM Mono', monospace", marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 18, fontWeight: 600 }}>
                      {new Date(time * 1000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                ))}
              </div>

              {/* 5-day forecast */}
              {forecast.length > 0 && (
                <div style={{ background: "rgba(255,255,255,0.04)", border: "0.5px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "1.25rem" }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: "#64748b", fontFamily: "'DM Mono', monospace", marginBottom: "1rem" }}>5-day forecast</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {forecast.map(({ day, item }) => (
                      <div key={day} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span style={{ width: 40, fontSize: 13, color: "#94a3b8", fontFamily: "'DM Mono', monospace" }}>{day}</span>
                        <span style={{ fontSize: 20 }}>{WEATHER_ICONS[item.weather[0].icon] || "🌡️"}</span>
                        <span style={{ fontSize: 13, color: "#64748b", flex: 1, textAlign: "center", textTransform: "capitalize" }}>{item.weather[0].description}</span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9" }}>{Math.round(item.main.temp_max)}°</span>
                        <span style={{ fontSize: 13, color: "#475569", marginLeft: 6 }}>{Math.round(item.main.temp_min)}°</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Empty state */}
          {!weather && !loading && !error && (
            <div style={{ textAlign: "center", padding: "3rem 0", color: "#1e293b" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🌍</div>
              <div style={{ fontSize: 14, fontFamily: "'DM Mono', monospace", letterSpacing: "0.08em" }}>Search a city to get started</div>
            </div>
          )}

          {/* Footer */}
          <div style={{ textAlign: "center", marginTop: "2.5rem", fontSize: 12, color: "#1e293b", fontFamily: "'DM Mono', monospace", letterSpacing: "0.08em" }}>
            Built by <span style={{ color: "#38bdf8" }}>Rahul Prasad</span> · OpenWeatherMap API
          </div>
        </div>
      </div>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input::placeholder { color: #334155; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </>
  );
}
