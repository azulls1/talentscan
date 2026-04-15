# API Documentation

> **Base URL:** `http://localhost:3000` (development) | `https://tu-proxy.railway.app` (production)
> **Version:** 3.1.0

## Endpoints

### POST /api/linkedin

Busca perfiles de LinkedIn por puesto y ubicacion, genera un perfil ideal con IA y compara cada candidato.

#### Request

```
POST /api/linkedin
Content-Type: application/json
```

**Body:**

```json
{
  "perfil": "Desarrollador Frontend",
  "lugar": "Mexico"
}
```

| Campo | Tipo | Requerido | Validacion |
|-------|------|-----------|------------|
| `perfil` | string | Si | No vacio, max 100 chars, sin tags HTML/JS |
| `lugar` | string | Si | No vacio, max 100 chars, sin tags HTML/JS |

#### Response - Exito con resultados (200)

```json
{
  "success": true,
  "profiles": [
    {
      "nombre": "Juan Perez",
      "lugar": "mexico",
      "url": "https://www.linkedin.com/in/juan-perez",
      "snippet": "Frontend Developer at Company X. React, Angular...",
      "score": 72,
      "cumple": ["Experiencia en Angular", "Conoce TypeScript"],
      "no_cumple": ["No se confirma experiencia en testing"],
      "resumen": "Perfil con experiencia relevante en frontend"
    }
  ],
  "total": 1,
  "analysis": {
    "perfilIdeal": {
      "titulo": "Desarrollador Frontend Senior",
      "experiencia": "3-5 anos",
      "habilidades": ["Angular", "TypeScript", "HTML/CSS", "REST APIs"],
      "herramientas": ["VS Code", "Git", "Figma", "Jira"],
      "descripcion": "Desarrollador frontend con experiencia en frameworks modernos"
    },
    "disclaimer": "Analisis superficial basado en datos publicos de LinkedIn. Se requiere CV para una evaluacion completa."
  }
}
```

#### Response - Exito sin resultados (200)

```json
{
  "success": true,
  "profiles": [],
  "total": 0,
  "analysis": {
    "perfilIdeal": { "..." : "..." },
    "disclaimer": "..."
  }
}
```

#### Response Schemas

**Profile Object:**

| Campo | Tipo | Descripcion |
|-------|------|-------------|
| `nombre` | string | Nombre del candidato extraido de LinkedIn |
| `lugar` | string | Ubicacion buscada |
| `url` | string | URL del perfil de LinkedIn |
| `snippet` | string | Extracto del resultado de Google |
| `score` | number \| null | Puntuacion de coincidencia 0-100 (null si IA no disponible) |
| `cumple` | string[] | Habilidades/experiencia detectadas que coinciden |
| `no_cumple` | string[] | Habilidades que no se pudieron confirmar |
| `resumen` | string | Resumen corto generado por IA |

**PerfilIdeal Object:**

| Campo | Tipo | Descripcion |
|-------|------|-------------|
| `titulo` | string | Titulo del puesto ideal |
| `experiencia` | string | Rango de anos de experiencia |
| `habilidades` | string[] | 5-8 habilidades clave |
| `herramientas` | string[] | 4-6 herramientas principales |
| `descripcion` | string | Descripcion en una linea |

---

### GET /health

Health check del servidor.

#### Response (200)

```json
{
  "status": "ok",
  "environment": "development",
  "uptime": 123.456,
  "version": "3.1.0"
}
```

---

## Error Codes

Todas las respuestas de error siguen esta estructura:

```json
{
  "success": false,
  "error": "Mensaje descriptivo del error",
  "code": "ERROR_CODE"
}
```

### Errores de Validacion (400)

| Code | HTTP Status | Descripcion |
|------|-------------|-------------|
| `INVALID_BODY` | 400 | El body de la peticion no es un objeto valido |
| `MISSING_PERFIL` | 400 | El campo `perfil` esta vacio o ausente |
| `MISSING_LUGAR` | 400 | El campo `lugar` esta vacio o ausente |
| `INPUT_TOO_LONG` | 400 | Alguno de los campos excede 100 caracteres |
| `DANGEROUS_INPUT` | 400 | Se detectaron caracteres potencialmente peligrosos (XSS) |

### Errores de SerpAPI (4xx/5xx)

| Code | HTTP Status | Descripcion |
|------|-------------|-------------|
| `SERPAPI_AUTH_ERROR` | 401 | API key de SerpAPI invalida o expirada |
| `SERPAPI_RATE_LIMIT` | 429 | Limite de peticiones de SerpAPI alcanzado |
| `SERPAPI_QUERY_ERROR` | 400 | Error en la query enviada a SerpAPI |
| `SERPAPI_ERROR` | variable | Error generico de SerpAPI |

### Errores del Servidor

| Code | HTTP Status | Descripcion |
|------|-------------|-------------|
| `RATE_LIMIT` | 429 | Limite de 50 peticiones por 15 minutos alcanzado |
| `TIMEOUT` | 504 | La peticion tardo mas de 25 segundos |
| `CONNECTION_ERROR` | 503 | No se pudo conectar con servicios externos |
| `CORS_ERROR` | 403 | El origen de la peticion no esta en la lista de permitidos |
| `NOT_FOUND` | 404 | Endpoint no existe |
| `INTERNAL_ERROR` | 500 | Error interno no manejado |

---

## Rate Limiting

El servidor implementa rate limiting con las siguientes reglas:

- **Ventana:** 15 minutos
- **Maximo:** 50 peticiones por IP
- **Headers:** Se incluyen headers estandar (`RateLimit-*`)
- **Reset:** Automatico despues de 15 minutos

---

## CORS

Origenes permitidos se configuran via la variable de entorno `ALLOWED_ORIGINS` (separados por coma).

- En desarrollo: `http://localhost:4200` (default)
- En produccion: la URL de Netlify

Peticiones sin header `Origin` son aceptadas solo en modo `development`.

---

## Flujo de la Peticion

```
Cliente (Angular)
    │
    ▼
POST /api/linkedin { perfil, lugar }
    │
    ├──► Validacion de input
    │
    ├──► [PARALELO]
    │     ├── SerpAPI: buscar "site:linkedin.com/in/ {perfil} {lugar}"
    │     └── OpenAI: generar perfil ideal para "{perfil}"
    │
    ├──► Si hay candidatos + perfil ideal:
    │     └── OpenAI: comparar candidatos vs perfil ideal
    │
    ├──► Combinar resultados + ordenar por score
    │
    └──► Response JSON
```

---

## Ejemplo con cURL

```bash
curl -X POST http://localhost:3000/api/linkedin \
  -H "Content-Type: application/json" \
  -d '{"perfil":"ingeniero de datos","lugar":"Madrid"}'
```
