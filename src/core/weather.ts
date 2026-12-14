export interface WeatherInfo {
  city: string;
  temperatureC: number;
  conditionCode: number;
  conditionLabelRu: string;
  conditionLabelEn: string;
}

const CITY_COORDS: Record<string, { lat: number; lon: number; labelRu: string; labelEn: string }> = {
  Москва: { lat: 55.7558, lon: 37.6173, labelRu: 'Москва', labelEn: 'Moscow' },
  Moscow: { lat: 55.7558, lon: 37.6173, labelRu: 'Москва', labelEn: 'Moscow' },
  'Санкт-Петербург': { lat: 59.9343, lon: 30.3351, labelRu: 'Санкт-Петербург', labelEn: 'Saint Petersburg' },
  Лондон: { lat: 51.5072, lon: -0.1276, labelRu: 'Лондон', labelEn: 'London' },
  London: { lat: 51.5072, lon: -0.1276, labelRu: 'Лондон', labelEn: 'London' },
  Берлин: { lat: 52.52, lon: 13.405, labelRu: 'Берлин', labelEn: 'Berlin' },
  Berlin: { lat: 52.52, lon: 13.405, labelRu: 'Берлин', labelEn: 'Berlin' },
  Токио: { lat: 35.6762, lon: 139.6503, labelRu: 'Токио', labelEn: 'Tokyo' },
  Tokyo: { lat: 35.6762, lon: 139.6503, labelRu: 'Токио', labelEn: 'Tokyo' },
  'Нью-Йорк': { lat: 40.7128, lon: -74.006, labelRu: 'Нью-Йорк', labelEn: 'New York' },
  'New York': { lat: 40.7128, lon: -74.006, labelRu: 'Нью-Йорк', labelEn: 'New York' },
};

function describeWmoCode(code: number): { ru: string; en: string } {
  if (code === 0) return { ru: 'Ясно', en: 'Clear' };
  if (code <= 3) return { ru: 'Переменная облачность', en: 'Partly Cloudy' };
  if (code <= 48) return { ru: 'Туман', en: 'Fog' };
  if (code <= 67) return { ru: 'Дождь', en: 'Rain' };
  if (code <= 77) return { ru: 'Снег', en: 'Snow' };
  if (code <= 82) return { ru: 'Ливень', en: 'Showers' };
  return { ru: 'Гроза', en: 'Thunderstorm' };
}

export async function fetchLiveWeather(
  cityInput: string,
  signal?: AbortSignal
): Promise<WeatherInfo | null> {
  const trimmed = cityInput.trim() || 'Москва';
  try {
    let lat: number | null = null;
    let lon: number | null = null;
    let resolvedCity = trimmed;

    const known = CITY_COORDS[trimmed];
    if (known) {
      lat = known.lat;
      lon = known.lon;
      resolvedCity = known.labelRu;
    } else {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&language=ru&format=json`,
        { signal }
      );
      if (geoRes.ok) {
        const geoJson = (await geoRes.json()) as {
          results?: Array<{ latitude: number; longitude: number; name: string }>;
        };
        if (geoJson.results && geoJson.results.length > 0) {
          lat = geoJson.results[0].latitude;
          lon = geoJson.results[0].longitude;
          resolvedCity = geoJson.results[0].name;
        }
      }
    }

    if (lat === null || lon === null) return null;

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`,
      { signal }
    );
    if (!weatherRes.ok) return null;

    const weatherJson = (await weatherRes.json()) as {
      current?: { temperature_2m?: number; weather_code?: number };
    };
    if (!weatherJson.current || typeof weatherJson.current.temperature_2m !== 'number') {
      return null;
    }

    const code = weatherJson.current.weather_code ?? 0;
    const desc = describeWmoCode(code);

    return {
      city: resolvedCity,
      temperatureC: Math.round(weatherJson.current.temperature_2m),
      conditionCode: code,
      conditionLabelRu: desc.ru,
      conditionLabelEn: desc.en,
    };
  } catch {
    return null;
  }
}
