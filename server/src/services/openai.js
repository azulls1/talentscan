// ===================================
// OpenAI Service (Ideal Profile + Comparison)
// ===================================

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import OpenAI from 'openai';
import logger from '../utils/logger.js';
import { withCircuitBreaker } from '../utils/circuitBreaker.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load prompts from files at startup
const idealProfilePrompt = readFileSync(
  join(__dirname, '..', 'prompts', 'idealProfile.txt'),
  'utf-8'
).replace(/^#.*\n/gm, '').trim();

const comparisonPrompt = readFileSync(
  join(__dirname, '..', 'prompts', 'comparison.txt'),
  'utf-8'
).replace(/^#.*\n/gm, '').trim();

let openaiClient = null;

function getClient() {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

// Allow injecting a mock client for tests
export function setClient(client) {
  openaiClient = client;
}

function parseJSON(content) {
  return JSON.parse(content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim());
}

async function callWithRetry(fn, retries = 1) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (error.status === 429 && attempt < retries) {
        logger.warn('OpenAI rate limited, retrying...', { attempt: attempt + 1 });
        await new Promise(r => setTimeout(r, 1000));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export async function generateIdealProfile(perfil) {
  return withCircuitBreaker('openai', async () => {
    return callWithRetry(async () => {
      const prompt = idealProfilePrompt.replace('{{perfil}}', perfil);
      const client = getClient();

      const completion = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
        max_tokens: 300,
      });

      const content = completion.choices[0]?.message?.content || '';
      return parseJSON(content);
    });
  });
}

export async function compareCandidate(perfilIdeal, candidates) {
  return withCircuitBreaker('openai', async () => {
    return callWithRetry(async () => {
      const list = candidates.map((c, i) => `${i}|${c.nombre}|${c.snippet}`).join('\n');

      const prompt = comparisonPrompt
        .replace('{{titulo}}', perfilIdeal.titulo)
        .replace('{{habilidades}}', perfilIdeal.habilidades.join(', '))
        .replace('{{candidatos}}', list);

      const client = getClient();

      const completion = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
        max_tokens: 1200,
      });

      const content = completion.choices[0]?.message?.content || '';
      return parseJSON(content);
    });
  });
}
