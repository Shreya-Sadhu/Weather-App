const $ = id => document.getElementById(id);

function weatherType(code, day) {
    if (code === 0) return [day ? '☀️' : '🌙', 'Clear sky'];
    if (code <= 2) return ['🌤️', 'Partly cloudy'];
    if (code === 3) return ['☁️', 'Cloudy'];
    if (code <= 48) return ['🌫️', 'Foggy'];
    if (code <= 67) return ['🌧️', 'Rain or drizzle'];
    if (code <= 77) return ['❄️', 'Snow'];
    if (code <= 82) return ['🌧️', 'Rain showers'];
    if (code <= 86) return ['❄️', 'Snow showers'];
    return ['⛈️', 'Thunderstorm'];
}

async function getWeather(city) {
    $('status').textContent = 'Loading weather...';
    $('weather').hidden = true;
    $('search').querySelector('button').disabled = true;
    try {
        const geo = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&name=' + encodeURIComponent(city));
        if (!geo.ok) throw new Error('Unable to search. Try again.');
        const data = await geo.json();
        if (!data.results?.length) throw new Error('City not found. Try another name.');
        const p = data.results[0];
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Weather unavailable. Try again.');
        const result = await response.json();
        const w = result.current;
        const [symbol, condition] = weatherType(w.weather_code, w.is_day);
        $('place').textContent = [p.name, p.admin1, p.country].filter(Boolean).join(', ');
        $('symbol').textContent = symbol;
        $('temp').textContent = Math.round(w.temperature_2m) + '°C';
        $('condition').textContent = condition;
        $('humidity').textContent = w.relative_humidity_2m + '%';
        $('wind').textContent = w.wind_speed_10m + ' km/h';
        $('feels').textContent = Math.round(w.apparent_temperature) + '°C';
        $('range').textContent = Math.round(result.daily.temperature_2m_max[0]) + '° / ' + Math.round(result.daily.temperature_2m_min[0]) + '°';
        $('weather').hidden = false;
        $('status').textContent = '';
    } catch (error) {
        $('status').textContent = error instanceof TypeError ? 'Check your internet connection and try again.' : error.message;
    } finally {
        $('search').querySelector('button').disabled = false;
    }
}

$('search').addEventListener('submit', event => {
    event.preventDefault();
    const city = $('city').value.trim();
    if (city) getWeather(city);
});

getWeather('Kolkata');
