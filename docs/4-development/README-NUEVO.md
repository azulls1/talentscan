# LinkedIn Scraping + AI Analysis

> Busca perfiles de LinkedIn por puesto y ubicacion, y obtiene un analisis comparativo automatico con IA (GPT-4o-mini).

## Inicio Rapido

```bash
# 1. Clonar el repositorio
git clone <repo-url>
cd linkedin-n8n

# 2. Instalar dependencias del frontend
npm install

# 3. Instalar dependencias del servidor
npm run server:install

# 4. Configurar variables de entorno
cp server/.env.example server/.env
# Editar server/.env con tus API keys

# 5. Iniciar el servidor Express (terminal 1)
npm run server:dev

# 6. Iniciar el frontend Angular (terminal 2)
npm start
```

La app se abre en `http://localhost:4200`. El servidor corre en `http://localhost:3000`.

## Caracteristicas

- **Busqueda de perfiles** - Busca perfiles de LinkedIn via SerpAPI por puesto y ubicacion
- **Perfil ideal con IA** - GPT-4o-mini genera automaticamente el perfil ideal para el puesto buscado
- **Scoring de candidatos** - Cada candidato recibe un score (0-100) basado en coincidencia con el perfil ideal
- **Analisis detallado** - Muestra que habilidades cumple y cuales no se pueden confirmar
- **Ejecucion en paralelo** - SerpAPI y generacion de perfil ideal se ejecutan simultaneamente para menor latencia
- **Seguridad** - Helmet, CORS configurado, rate limiting, validacion de input, sanitizacion XSS

## Stack Tecnologico

| Capa | Tecnologia |
|------|------------|
| Frontend | Angular 19 + TailwindCSS 3 |
| Backend | Express 4 (Node.js) |
| Busqueda | SerpAPI (Google Search) |
| IA | OpenAI GPT-4o-mini |
| Deploy Frontend | Netlify |
| Deploy Backend | Railway / Render |

## Requisitos

- Node.js >= 22
- npm >= 10
- API Key de [SerpAPI](https://serpapi.com/)
- API Key de [OpenAI](https://platform.openai.com/)

## Estructura del Proyecto

```
linkedin-n8n/
├── src/                          # Frontend Angular
│   ├── app/
│   │   ├── core/http/            # LinkedinService (HTTP client)
│   │   ├── features/search/      # SearchFormComponent
│   │   └── shared/ui/            # Componentes compartidos
│   └── environments/             # Configuracion por ambiente
├── server/                       # Backend Express
│   ├── server.js                 # API principal
│   ├── package.json              # Dependencias del servidor
│   └── .env                      # Variables de entorno (no versionado)
├── netlify.toml                  # Configuracion de deploy Netlify
├── package.json                  # Dependencias del frontend
└── docs/                         # Documentacion del proyecto
```

## Variables de Entorno

Crear archivo `server/.env`:

```env
SERPAPI_KEY=tu_clave_serpapi
OPENAI_API_KEY=tu_clave_openai
PORT=3000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:4200
```

| Variable | Requerida | Descripcion |
|----------|-----------|-------------|
| `SERPAPI_KEY` | Si | API key de SerpAPI para busquedas en Google |
| `OPENAI_API_KEY` | Si | API key de OpenAI para GPT-4o-mini |
| `PORT` | No | Puerto del servidor (default: 3000) |
| `NODE_ENV` | No | Ambiente: development o production (default: development) |
| `ALLOWED_ORIGINS` | No | Origenes CORS separados por coma (default: http://localhost:4200) |

## Scripts Disponibles

### Frontend (raiz)

| Script | Descripcion |
|--------|-------------|
| `npm start` | Inicia Angular dev server en localhost:4200 |
| `npm run build` | Build de desarrollo |
| `npm run build:prod` | Build de produccion |
| `npm test` | Ejecuta tests unitarios con Karma |
| `npm run lint` | Linter del proyecto |

### Backend (server/)

| Script | Descripcion |
|--------|-------------|
| `npm run server:start` | Inicia el servidor Express |
| `npm run server:dev` | Inicia con --watch (hot reload) |
| `npm run server:install` | Instala dependencias del servidor |

## Documentacion

| Recurso | Descripcion |
|---------|-------------|
| [API Docs](api-docs.md) | Endpoints, request/response, error codes |
| [Contributing](contributing.md) | Como contribuir al proyecto |
| [Test Plan](../5-qa/test-plan.md) | Plan de pruebas |
| [Deploy Runbook](../6-devops/deploy-runbook.md) | Guia de deploy a produccion |

## Deploy

### Frontend (Netlify)

El frontend se despliega automaticamente en Netlify. La configuracion esta en `netlify.toml`.

1. Conectar el repositorio en Netlify Dashboard
2. Build command: `npm run build:prod`
3. Publish directory: `dist/linkedin-n8n/browser`

### Backend (Railway)

1. Crear nuevo proyecto en Railway
2. Conectar repositorio, seleccionar directorio `server/`
3. Configurar variables de entorno (SERPAPI_KEY, OPENAI_API_KEY, ALLOWED_ORIGINS)
4. Deploy automatico en cada push

Despues de desplegar ambos:
- Actualizar `ALLOWED_ORIGINS` en Railway con la URL de Netlify
- Actualizar `environment.prod.ts` con la URL de Railway

## Licencia

MIT
