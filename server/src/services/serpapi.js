// ===================================
// SerpAPI Search Service
// ===================================

import logger from '../utils/logger.js';
import { withCircuitBreaker } from '../utils/circuitBreaker.js';

const SERPAPI_KEY = process.env.SERPAPI_KEY;
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchSerpAPI(perfil, lugar, signal) {
  const url = new URL('https://serpapi.com/search');
  url.searchParams.set('q', `site:linkedin.com/in/ ${perfil} ${lugar}`);
  url.searchParams.set('api_key', SERPAPI_KEY);
  url.searchParams.set('num', '10');

  const response = await fetch(url.toString(), { signal });

  if (response.status === 401) {
    throw { status: 401, code: 'SERPAPI_AUTH_ERROR', message: 'API key de SerpAPI inválida' };
  }
  if (response.status === 429) {
    throw { status: 429, code: 'SERPAPI_RATE_LIMIT', message: 'Límite de SerpAPI alcanzado' };
  }
  if (response.status >= 500) {
    const err = new Error(`SerpAPI error ${response.status}`);
    err.status = response.status;
    err.code = 'SERPAPI_SERVER_ERROR';
    err.retryable = true;
    throw err;
  }
  if (!response.ok) {
    throw { status: response.status, code: 'SERPAPI_ERROR', message: `SerpAPI error ${response.status}` };
  }

  const data = await response.json();
  if (data.error) {
    throw { status: 400, code: 'SERPAPI_QUERY_ERROR', message: data.error };
  }

  return (data.organic_results || [])
    .filter(r => r.link?.includes('linkedin.com/in/'))
    .map(r => ({
      nombre: r.title?.replace(/\s*[\|\-–—]\s*LinkedIn.*$/i, '').replace(/\s*LinkedIn.*$/i, '').trim() || 'Sin nombre',
      url: r.link,
      snippet: r.snippet || '',
    }));
}

export async function searchSerpAPI(perfil, lugar, signal) {
  return withCircuitBreaker('serpapi', async () => {
    let lastError;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        return await fetchSerpAPI(perfil, lugar, signal);
      } catch (error) {
        lastError = error;

        if (error.retryable && attempt < MAX_RETRIES) {
          logger.warn(`SerpAPI attempt ${attempt + 1} failed, retrying in ${RETRY_DELAY_MS}ms`, {
            status: error.status,
          });
          await sleep(RETRY_DELAY_MS);
          continue;
        }

        throw error;
      }
    }

    throw lastError;
  });
}
