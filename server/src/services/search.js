// ===================================
// Search Orchestration Service
// ===================================

import logger from '../utils/logger.js';
import { searchSerpAPI } from './serpapi.js';
import { generateIdealProfile, compareCandidate } from './openai.js';

const REQUEST_TIMEOUT = 25000;

export async function executeSearch(perfil, lugar, requestId) {
  const start = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    logger.debug(`Starting search: "${perfil}" in "${lugar}"`, { requestId });

    // SerpAPI + Ideal Profile in PARALLEL
    const [candidates, perfilIdeal] = await Promise.all([
      searchSerpAPI(perfil, lugar, controller.signal),
      generateIdealProfile(perfil).catch(err => {
        logger.warn('Ideal profile generation failed, continuing without it', {
          requestId,
          error: err.message || String(err),
        });
        return null;
      }),
    ]);

    logger.debug(`Parallel phase completed in ${Date.now() - start}ms`, { requestId });

    if (candidates.length === 0) {
      return {
        success: true,
        profiles: [],
        total: 0,
        analysis: perfilIdeal
          ? {
              perfilIdeal,
              disclaimer: 'Análisis basado en datos públicos de LinkedIn. Se requiere CV para una evaluación completa.',
            }
          : null,
      };
    }

    // Candidate comparison
    let comparisons = null;
    if (perfilIdeal) {
      try {
        comparisons = await compareCandidate(perfilIdeal, candidates);
      } catch (e) {
        logger.warn('Comparison failed, returning profiles without scores', {
          requestId,
          error: e.message || String(e),
        });
      }
    }

    logger.debug(`Total search time: ${Date.now() - start}ms`, { requestId });

    // Combine results
    const profiles = candidates.map((candidate, i) => {
      const ai = comparisons?.find(c => c.i === i);
      return {
        nombre: candidate.nombre,
        lugar,
        url: candidate.url,
        snippet: candidate.snippet,
        score: ai?.s ?? null,
        cumple: ai?.c ?? [],
        no_cumple: ai?.nc ?? [],
        resumen: ai?.r ?? '',
      };
    });

    profiles.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));

    return {
      success: true,
      profiles,
      total: profiles.length,
      analysis: perfilIdeal
        ? {
            perfilIdeal,
            disclaimer: 'Análisis superficial basado en datos públicos de LinkedIn. Se requiere CV para una evaluación completa.',
          }
        : null,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
