# TalentScan - LinkedIn Profile Search & AI Analysis

Plataforma de busqueda inteligente de perfiles profesionales en LinkedIn con analisis comparativo impulsado por inteligencia artificial.

> **Live:** [talentscan.iagentek.com.mx](https://talentscan.iagentek.com.mx) | **API:** [talentscan-api.iagentek.com.mx](https://talentscan-api.iagentek.com.mx)

## Que hace

TalentScan permite a reclutadores buscar candidatos por puesto y ubicacion. El sistema:

1. Busca perfiles publicos de LinkedIn via Google (SerpAPI)
2. Genera un perfil ideal del candidato con GPT-4o-mini
3. Compara cada candidato contra el perfil ideal
4. Muestra puntuaciones, habilidades detectadas y resumenes por candidato

## Stack

| Capa | Tecnologia |
|------|------------|
| Frontend | Angular 19, Tailwind CSS, Forest Design System |
| Backend | Express.js, Node.js 22 (ESM) |
| IA | OpenAI GPT-4o-mini |
| Busqueda | SerpAPI (Google Search) |
| Infraestructura | Docker, Traefik, Docker Swarm |
| SSL | Let's Encrypt (automatico via Traefik) |

## Arquitectura

```
Usuario
  |
  v
[Frontend Angular]  -- talentscan.iagentek.com.mx
  |
  v  POST /api/linkedin
[Backend Express]   -- talentscan-api.iagentek.com.mx
  |         |
  v         v
SerpAPI   OpenAI
(busqueda)  (analisis IA)
```

El frontend nunca accede directamente a las APIs externas. El backend actua como proxy seguro con autenticacion, rate limiting y circuit breaker.

## Inicio rapido

### Requisitos

- Node.js >= 22
- npm >= 10

### Instalacion

```bash
# Frontend
npm install

# Backend
cd server && npm install
```

### Variables de entorno

Crear `server/.env`:

```env
PORT=5700
NODE_ENV=development
SERPAPI_KEY=tu_clave_serpapi
OPENAI_API_KEY=tu_clave_openai
ALLOWED_ORIGINS=http://localhost:5710
API_SECRET_KEY=tu_clave_secreta
```

### Ejecutar en desarrollo

```bash
# Terminal 1: Backend (puerto 5700)
npm run server:dev

# Terminal 2: Frontend (puerto 5710)
npm start
```

### Ejecutar con Docker

```bash
docker compose up --build -d
```

- Frontend: http://localhost:5710
- Backend: http://localhost:5700
- Health check: http://localhost:5700/health

## API

### `POST /api/linkedin`

```bash
curl -X POST http://localhost:5700/api/linkedin \
  -H "Content-Type: application/json" \
  -H "x-api-key: tu_clave_secreta" \
  -d '{"perfil": "Desarrollador Frontend", "lugar": "Mexico"}'
```

### `GET /health`

```bash
curl http://localhost:5700/health
```

Retorna estado del servidor, circuit breakers y uso de memoria.

## Estructura del proyecto

```
talentscan/
├── src/                          # Frontend Angular
│   ├── app/
│   │   ├── core/
│   │   │   ├── http/             # LinkedinService
│   │   │   ├── interceptors/     # Timeout HTTP
│   │   │   └── services/         # ThemeService
│   │   ├── features/
│   │   │   └── search/           # SearchFormComponent
│   │   └── shared/
│   │       └── ui/               # Footer, ThemeToggle
│   └── environments/             # Dev / Prod configs
├── server/                       # Backend Express
│   ├── src/
│   │   ├── middleware/           # CORS, auth, rate-limit, security, logger
│   │   ├── routes/              # /api/linkedin
│   │   ├── services/            # search, serpapi, openai
│   │   ├── utils/               # circuitBreaker, logger
│   │   └── validators/          # Input validation
│   └── server.js                # Entry point
├── docker-compose.yml
├── Dockerfile.frontend
└── nginx.conf
```

## Seguridad

- **Autenticacion**: API key con `crypto.timingSafeEqual()` (timing-safe)
- **Rate limiting**: 50 peticiones / 15 minutos por IP
- **CORS**: Whitelist configurable de origenes permitidos
- **Headers**: Helmet.js (X-Frame-Options, X-Content-Type-Options, CSP)
- **Validacion**: Sanitizacion de inputs, deteccion de XSS
- **Circuit breaker**: Proteccion ante fallos de APIs externas
- **Logging**: UUIDs por request, logs estructurados JSON

## Puertos (desarrollo)

| Servicio | Puerto |
|----------|--------|
| Backend Express | 5700 |
| Frontend Angular | 5710 |

## Scripts

```bash
# Frontend
npm start              # Dev server (puerto 5710)
npm run build:prod     # Build produccion
npm test               # Tests con Karma
npm run lint           # ESLint

# Backend
npm run server:dev     # Dev con auto-reload
npm run server:start   # Produccion

# Docker
npm run docker:up      # Levantar contenedores
npm run docker:down    # Bajar contenedores
```

## Licencia

MIT - Samael Hernandez / [IAgentek](https://iagentek.com.mx)
