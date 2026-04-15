import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
});

/**
 * Analyze a playlist with Claude and return structured creative direction.
 *
 * @param {string} playlistName
 * @param {Array<{name: string, artists: string[]}>} tracks  — up to 20 items
 * @returns {Promise<{
 *   mood: string,
 *   style: string,
 *   palette: string[],
 *   sdPrompt: string,
 *   negativePrompt: string,
 * }>}
 */
export async function analyzePlaylist(playlistName, tracks) {
  const trackList = tracks
    .slice(0, 20)
    .map((t) => `${t.name} - ${t.artists.join(', ')}`)
    .join('\n');

  const prompt = `You are a creative director specializing in album and playlist artwork.

Here is a Spotify playlist called "${playlistName}":
${trackList}

Analyze the mood, themes, and aesthetic of this playlist. Then return a JSON object with exactly these fields:
{
  "mood": "2-3 sentence description of the playlist's overall feeling and energy",
  "style": "one art style label e.g. 'lo-fi collage', 'dark romantic oil painting', 'neon cyberpunk', 'soft watercolor'",
  "palette": ["#hex1", "#hex2", "#hex3", "#hex4"],
  "sdPrompt": "A detailed Stable Diffusion image prompt for a 1:1 square album cover. Be specific about composition, lighting, color, mood, and style. Do not include any text or lettering in the image. Make it visually striking and suitable as a Spotify playlist cover.",
  "negativePrompt": "text, letters, words, watermark, signature, blurry, low quality, ugly, distorted"
}

Return only valid JSON. No markdown, no explanation.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });

  const raw = response.content.find((b) => b.type === 'text')?.text ?? '';

  // Strip markdown code fences if Claude wrapped the JSON in ```json ... ```
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new Error(
      `Claude returned invalid JSON. Raw response:\n${raw.slice(0, 300)}`
    );
  }
}
