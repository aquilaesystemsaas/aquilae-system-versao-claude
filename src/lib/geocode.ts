/** Geocodifica um endereço brasileiro com o Nominatim (OpenStreetMap). Falhas retornam null; o mapa simplesmente não aparece. */
export async function geocode(parts: { street?: string | null; number?: string | null; neighborhood?: string | null; city?: string | null; state?: string | null }) {
  if (!parts.city) return null;
  const attempts = [
    [parts.street && `${parts.street}${parts.number ? ", " + parts.number : ""}`, parts.neighborhood, parts.city, parts.state],
    [parts.neighborhood, parts.city, parts.state],
    [parts.city, parts.state],
  ].map((a) => a.filter(Boolean).join(", "));
  for (const q of [...new Set(attempts)]) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(q)}`;
      const r = await fetch(url, { headers: { "User-Agent": "AquilaeSystem/1.0 (cadastro de imoveis)" }, signal: AbortSignal.timeout(4000) });
      if (!r.ok) continue;
      const j = (await r.json()) as { lat: string; lon: string }[];
      if (j[0]) return { latitude: Number(j[0].lat), longitude: Number(j[0].lon) };
    } catch { /* tenta a próxima */ }
  }
  return null;
}
