/**
 * Generate a playlist cover via the Express → fal.ai pipeline.
 * Returns a direct HTTPS CDN URL — no blob, no cleanup needed.
 */
export async function generateImage(sdPrompt, negativePrompt) {
  let res
  try {
    res = await fetch('/generate-image', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ prompt: sdPrompt, negativePrompt }),
    })
  } catch {
    throw new Error('Cannot reach the proxy server. Is it running on port 3001?')
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? `Image generation failed (${res.status})`)
  }

  const { imageUrl } = await res.json()
  return imageUrl
}
