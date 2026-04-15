# Servidor API - LinkedIn Scraping + IA Comparativa

## Descripcion

Servidor Express que busca perfiles de LinkedIn via SerpAPI y los analiza con OpenAI (GPT-4o-mini). Genera un perfil ideal para el puesto, compara candidatos y devuelve puntuaciones de compatibilidad.

## Instalacion

```bash
cd server
npm install
cp env.example .env
# Edita .env con tus API keys reales
```

## Ejecucion

```bash
# Produccion
npm start

# Desarrollo (auto-reload)
npm run dev
```

El servidor se inicia en `http://localhost:3000` (o el puerto definido en `PORT`).

## Endpoints

### POST `/api/linkedin`

Busca perfiles en LinkedIn y devuelve analisis comparativo.

**Request:**
```json
{
  "perfil": "Desarrollador Frontend",
  "lugar": "Madrid, Espana"
}
```

**Response:**
```json
{
  "success": true,
  "profiles": [
    {
      "nombre": "Juan Perez",
      "lugar": "Madrid, Espana",
      "url": "https://linkedin.com/in/juanperez",
      "snippet": "Frontend Developer at ...",
      "score": 72,
      "cumple": ["React", "TypeScript"],
      "no_cumple": ["No confirmado: anos de experiencia"],
      "resumen": "Perfil con experiencia relevante en frontend"
    }
  ],
  "total": 1,
  "analysis": {
    "perfilIdeal": {
      "titulo": "Desarrollador Frontend Senior",
      "experiencia": "3-5 anos",
      "habilidades": ["React", "TypeScript", "CSS"],
      "herramientas": ["VS Code", "Git", "Figma"],
      "descripcion": "Desarrollador con experiencia en SPAs modernas"
    },
    "disclaimer": "Analisis basado en datos publicos de LinkedIn."
  }
}
```

### GET `/health`

Health check del servidor.

## Variables de entorno

| Variable | Descripcion | Requerida |
|---|---|---|
| `PORT` | Puerto del servidor (default: 3000) | No |
| `SERPAPI_KEY` | API key de SerpAPI | Si |
| `OPENAI_API_KEY` | API key de OpenAI | Si |
| `ALLOWED_ORIGINS` | Dominios CORS permitidos (separados por coma) | No |
| `NODE_ENV` | Entorno: development o production | No |

## Troubleshooting

- **Cannot find module 'express'**: Ejecuta `npm install` dentro de `/server`.
- **El servidor no arranca**: Verifica que `SERPAPI_KEY` y `OPENAI_API_KEY` estan definidas en `.env`.
- **Error CORS**: Agrega tu dominio a `ALLOWED_ORIGINS` en `.env`.
- **Timeout (504)**: El timeout es de 25 segundos. Verifica tu conexion y que las APIs externas respondan.
