// Route ComfyUI calls through the Express proxy to avoid browser CORS blocks
const BASE_URL = '/api/comfyui';

// ─── Workflow template ────────────────────────────────────────────────────────

function buildWorkflow(sdPrompt, negativePrompt) {
  return {
    "3": {
      class_type: "KSampler",
      inputs: {
        seed: Math.floor(Math.random() * 999_999_999),
        steps: 8,
        cfg: 2,
        sampler_name: "dpmpp_sde",
        scheduler: "karras",
        denoise: 1,
        model: ["4", 0],
        positive: ["6", 0],
        negative: ["7", 0],
        latent_image: ["5", 0],
      },
    },
    "4": {
      class_type: "CheckpointLoaderSimple",
      inputs: { ckpt_name: "dreamshaperXL_lightningDPMSDE.safetensors" },
    },
    "5": {
      class_type: "EmptyLatentImage",
      inputs: { width: 1024, height: 1024, batch_size: 1 },
    },
    "6": {
      class_type: "CLIPTextEncode",
      inputs: { text: sdPrompt, clip: ["4", 1] },
    },
    "7": {
      class_type: "CLIPTextEncode",
      inputs: { text: negativePrompt, clip: ["4", 1] },
    },
    "8": {
      class_type: "VAEDecode",
      inputs: { samples: ["3", 0], vae: ["4", 2] },
    },
    "9": {
      class_type: "SaveImage",
      inputs: { filename_prefix: "playlist_cover", images: ["8", 0] },
    },
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function notRunningError() {
  return new Error(
    'ComfyUI is not running. Start it locally on port 8000 and try again.'
  );
}

async function comfyFetch(path, init) {
  try {
    return await fetch(`${BASE_URL}${path}`, init);
  } catch {
    throw notRunningError();
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Submit a txt2img workflow to ComfyUI.
 * Returns the prompt ID that can be passed to pollForResult().
 */
export async function generateImage(sdPrompt, negativePrompt) {
  const workflow = buildWorkflow(sdPrompt, negativePrompt);

  const res = await comfyFetch('/prompt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: workflow }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`ComfyUI rejected the workflow (${res.status}): ${text}`);
  }

  const data = await res.json();

  if (!data.prompt_id) {
    throw new Error('ComfyUI did not return a prompt_id. Response: ' + JSON.stringify(data));
  }

  return data.prompt_id;
}

/**
 * Poll /history/{promptId} every 2 s until the job is complete.
 * Returns the image descriptor: { filename, subfolder, type }
 *
 * Throws after ~2 minutes (60 attempts) if still not done.
 */
export async function pollForResult(promptId, { maxAttempts = 150, intervalMs = 3000 } = {}) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await new Promise((r) => setTimeout(r, intervalMs));

    const res = await comfyFetch(`/history/${promptId}`);

    if (!res.ok) {
      // 404 simply means the job isn't in history yet — keep polling
      if (res.status === 404) continue;
      throw new Error(`ComfyUI history error (${res.status})`);
    }

    const history = await res.json();
    const job = history[promptId];

    if (!job) continue; // not queued yet

    const { status } = job;

    if (status?.status_str === 'error') {
      const msgs = status.messages ?? [];
      throw new Error('ComfyUI generation failed: ' + (msgs.at(-1)?.[1] ?? 'unknown error'));
    }

    if (!status?.completed) continue; // still running

    // Find the SaveImage node output (node "9" in our workflow)
    const saveNodeOutput = job.outputs?.['9'];
    const image = saveNodeOutput?.images?.[0];

    if (!image?.filename) {
      throw new Error('Generation finished but no image filename found in ComfyUI history.');
    }

    return image; // { filename, subfolder, type }
  }

  throw new Error(
    `ComfyUI generation timed out after ${(maxAttempts * intervalMs) / 1000} s. The model may still be loading — try again in a moment.`
  );
}

/**
 * Fetch the generated image from ComfyUI's /view endpoint and return a blob URL.
 * The caller is responsible for calling URL.revokeObjectURL() when done.
 *
 * @param {{ filename: string, subfolder?: string, type?: string }} image
 */
export async function fetchImageBlob({ filename, subfolder = '', type = 'output' }) {
  const params = new URLSearchParams({ filename, subfolder, type });
  const res = await comfyFetch(`/view?${params}`);

  if (!res.ok) {
    throw new Error(`Could not fetch image from ComfyUI (${res.status})`);
  }

  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
