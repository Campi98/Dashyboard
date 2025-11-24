import { WeatherData } from "../types";

export const fetchWeatherData = async (lat: number, lon: number): Promise<WeatherData | null> => {
  try {
    // Request 8 days to ensure we have a full week of data
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=8`;
    
    const response = await fetch(url);
    if (!response.ok) {
      const errText = await response.text();
      console.error("Open-Meteo API Error:", errText);
      throw new Error(`Weather fetch failed: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // Find the index in hourly data that corresponds to the current hour (start of forecast)
    const currentLocalTime = data.current.time; // ISO format e.g., "2023-10-27T10:15"
    const currentHourPrefix = currentLocalTime.slice(0, 13); // Match "YYYY-MM-DDTHH"
    
    let startIndex = data.hourly.time.findIndex((t: string) => t.startsWith(currentHourPrefix));
    if (startIndex === -1) startIndex = 0;

    return {
      current: {
        temp: data.current.temperature_2m,
        code: data.current.weather_code
      },
      // Slice 24 hours starting from the current hour index
      hourly: data.hourly.time.slice(startIndex, startIndex + 24).map((time: string, index: number) => ({
        time,
        temp: data.hourly.temperature_2m[startIndex + index],
        code: data.hourly.weather_code[startIndex + index]
      })),
      daily: data.daily.time.map((time: string, index: number) => ({
        date: time,
        max: data.daily.temperature_2m_max[index],
        min: data.daily.temperature_2m_min[index],
        code: data.daily.weather_code[index]
      }))
    };
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const searchCity = async (query: string): Promise<Array<{ name: string, lat: number, lon: number, country: string }>> => {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();
    if (!data.results) return [];
    
    return data.results.map((r: any) => ({
      name: r.name,
      lat: r.latitude,
      lon: r.longitude,
      country: r.country
    }));
  } catch (e) {
    console.error("Geocoding error", e);
    return [];
  }
};

export const getWeatherIcon = (code: number) => {
  // Simplified WMO code mapping
  if (code === 0) return 'Sun';
  if (code >= 1 && code <= 3) return 'CloudSun';
  if (code >= 45 && code <= 48) return 'CloudFog';
  if (code >= 51 && code <= 67) return 'CloudRain';
  if (code >= 71 && code <= 77) return 'CloudSnow';
  if (code >= 80 && code <= 82) return 'CloudRainWind';
  if (code >= 95) return 'CloudLightning';
  return 'Cloud';
};