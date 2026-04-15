/**
 * Extract a Spotify playlist ID from any common URL / URI format.
 *
 * Supported inputs:
 *   https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M
 *   https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M?si=abc123
 *   spotify:playlist:37i9dQZF1DXcBWIGoYBM5M
 *   37i9dQZF1DXcBWIGoYBM5M   ← bare ID passed directly
 *
 * Returns the 22-character playlist ID, or null if nothing valid is found.
 */
export function extractPlaylistId(input) {
  if (!input || typeof input !== 'string') return null;

  const trimmed = input.trim();

  // spotify:playlist:<id>
  const uriMatch = trimmed.match(/^spotify:playlist:([A-Za-z0-9]{22})$/);
  if (uriMatch) return uriMatch[1];

  // https://open.spotify.com/playlist/<id>
  const urlMatch = trimmed.match(/open\.spotify\.com\/playlist\/([A-Za-z0-9]{22})/);
  if (urlMatch) return urlMatch[1];

  // bare 22-char Base62 ID
  if (/^[A-Za-z0-9]{22}$/.test(trimmed)) return trimmed;

  return null;
}

/**
 * Fetch playlist data from the local Express proxy.
 *
 * Returns:
 *   { name, description, imageUrl, tracks: [{ name, artists, album }] }
 *
 * Throws with a human-readable message on any error.
 */
export async function fetchPlaylist(playlistId) {
  let res;
  try {
    res = await fetch(`/playlist?id=${playlistId}`);
  } catch {
    throw new Error('Cannot reach the proxy server. Is it running on port 3001?');
  }

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(body.error ?? `Proxy returned ${res.status}`);
  }

  return body;
}
