// The Business Profile's star rating and review count, straight from Google (Places API, refreshed hourly).
// Until GOOGLE_PLACES_KEY and GOOGLE_PLACE_ID are set on Vercel it uses the last numbers read by hand.
export const MIN_REVIEWS = 5 // the live site shows the stars from this many reviews on (Spiegel: the lift comes with the first five)
const LAST = { rating: 5, count: 2 } // Dec 14, 2026; one of the two is the Maria Rangel test review

export async function googleRating(): Promise<{ rating: number; count: number }> {
  const key = process.env.GOOGLE_PLACES_KEY, id = process.env.GOOGLE_PLACE_ID
  if (!key || !id) return LAST
  try {
    const r = await fetch(`https://places.googleapis.com/v1/places/${id}`, { headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount' }, next: { revalidate: 3600 } })
    const j = r.ok ? await r.json() : null
    return j?.userRatingCount ? { rating: j.rating, count: j.userRatingCount } : LAST
  } catch { return LAST }
}
