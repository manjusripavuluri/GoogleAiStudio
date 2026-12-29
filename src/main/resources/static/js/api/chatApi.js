import { API_ENDPOINTS } from '../config.js';

/**
 * Safely parses JSON from a fetch Response, falling back to null if empty/invalid.
 */
async function readJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Sends a validated user prompt to POST /chat and returns the AI reply text.
 * Throws an Error with a user-readable message for HTTP 400 / 502 / 500 or network failures.
 *
 * @param {string} text
 * @returns {Promise<string>}
 */
export async function sendChatMessage(text) {
  let response;

  try {
    response = await fetch(API_ENDPOINTS.chat, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ text }),
    });
  } catch {
    throw new Error('Could not reach the server. Check that the Spring Boot app is running.');
  }

  const data = await readJsonSafe(response);

  if (!response.ok) {
    const serverMessage =
      data && typeof data.error === 'string' && data.error.trim().length > 0
        ? data.error.trim()
        : `Request failed with status ${response.status}.`;
    throw new Error(serverMessage);
  }

  if (!data || typeof data.reply !== 'string') {
    throw new Error('The server returned an unexpected response format.');
  }

  return data.reply;
}

/**
 * Checks Spring Boot actuator health endpoint so the header badge reflects live status.
 *
 * @returns {Promise<'online' | 'offline'>}
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(API_ENDPOINTS.health, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      return 'offline';
    }

    const data = await readJsonSafe(response);
    return data && data.status === 'UP' ? 'online' : 'offline';
  } catch {
    return 'offline';
  }
}
