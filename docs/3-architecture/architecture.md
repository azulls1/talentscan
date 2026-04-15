# Arquitectura: LinkedIn Scraping Web App

> **Version:** 1.0.0
> **Fecha:** 2026-04-05
> **Autor:** NXT Architect
> **Estado:** Accepted

---

## 1. Vista General

### 1.1 Contexto (C4 Level 1)

El sistema permite a reclutadores y profesionales de RRHH buscar candidatos en LinkedIn mediante scraping indirecto (SerpAPI) y obtener un analisis comparativo generado por IA (OpenAI GPT-4o-mini).

```mermaid
graph TB
    U["Reclutador / Usuario Final"]
    S["LinkedIn Scraping App"]
    SERP["SerpAPI (Google Search)"]
    OAI["OpenAI API (GPT-4o-mini)"]
    LI["LinkedIn (perfiles publicos)"]

    U -->|"Busca candidatos por perfil y lugar"| S
    S -->|"Consulta perfiles LinkedIn via Google"| SERP
    S -->|"Genera perfil ideal + comparativa"| OAI
    SERP -->|"Resultados organicos de Google"| LI
```

**Actores:**
- **Reclutador / Usuario Final:** Persona que busca candidatos profesionales.
- **SerpAPI:** Servicio externo que provee resultados de busqueda de Google (scraping indirecto de LinkedIn).
- **OpenAI API:** Servicio de IA que genera perfiles ideales y analisis comparativos.
- **LinkedIn:** Fuente de perfiles publicos indexados por Google.

### 1.2 Contenedores (C4 Level 2)

```mermaid
graph TB
    subgraph "Cliente (Browser)"
        FE["Angular 19 SPA<br/>Standalone Components<br/>Tailwind CSS + Forest Theme"]
    end

    subgraph "Servidor Proxy"
        BE["Express.js API<br/>Node.js (ESM)<br/>Puerto 3000"]
    end

    subgraph "Servicios Externos"
        SERP["SerpAPI<br/>Google Search API"]
        OAI["OpenAI API<br/>GPT-4o-mini"]
    end

    subgraph "Hosting"
        NET["Netlify<br/>Static Hosting (SPA)"]
        RW["Railway / Render<br/>Node.js Hosting"]
    end

    FE -->|"POST /api/linkedin<br/>JSON over HTTPS"| BE
    BE -->|"GET /search<br/>query + api_key"| SERP
    BE -->|"POST /chat/completions<br/>Parallel: perfil ideal + comparativa"| OAI
    FE -.->|"Deployed on"| NET
    BE -.->|"Deployed on"| RW
```

### 1.3 Componentes (C4 Level 3 - Frontend)

```mermaid
graph TB
    subgraph "Angular 19 SPA"
        AC["AppComponent<br/>(root)"]
        SF["SearchFormComponent<br/>(feature)"]
        FT["FooterComponent<br/>(shared/ui)"]
        TT["ThemeToggleComponent<br/>(shared/ui)"]
    end

    subgraph "Core Services"
        LS["LinkedinService<br/>(core/http)"]
        TS["ThemeService<br/>(core/services)"]
        TI["httpTimeoutInterceptor<br/>(core/interceptors)"]
    end

    subgraph "Config"
        CFG["appConfig<br/>(providers)"]
        ENV["environment<br/>(dev/prod)"]
    end

    AC --> SF
    AC --> TT
    SF --> FT
    SF --> LS
    TT --> TS
    LS --> TI
    LS --> ENV
    CFG --> TI
```

### 1.4 Componentes (C4 Level 3 - Backend)

```mermaid
graph TB
    subgraph "Express.js API (server.js)"
        MW["Middlewares<br/>helmet, cors, rateLimit, json"]
        VAL["Validation Layer<br/>validateInput, sanitize"]
        RT["POST /api/linkedin<br/>Main Route"]
        HP["GET /health<br/>Health Check"]
        ERR["Error Handlers<br/>CORS, 404, 500"]
    end

    subgraph "Business Logic"
        SS["searchSerpAPI()<br/>Fetch + AbortController"]
        GIP["generateIdealProfile()<br/>OpenAI prompt"]
        CC["compareCandidate()<br/>OpenAI prompt"]
    end

    MW --> RT
    RT --> VAL
    RT --> SS
    RT --> GIP
    RT --> CC
    MW --> HP
    MW --> ERR
```

---

## 2. Tech Stack

| Capa | Tecnologia | Version | Justificacion |
|------|-----------|---------|---------------|
| **Frontend Framework** | Angular | 19.2.x | Framework enterprise-grade con TypeScript nativo, standalone components (sin NgModules), signals para reactividad, CLI robusta |
| **Frontend Styling** | Tailwind CSS | 3.4.x | Utility-first CSS, purging automatico en produccion, rapido prototipado, custom theme (Forest) |
| **Frontend Fonts** | Sora + DM Sans + JetBrains Mono | - | Tipografia moderna y legible para UI profesional |
| **Backend Runtime** | Node.js | 22.x | Mismo lenguaje que frontend (TypeScript/JS), ESM nativo, excelente para I/O async |
| **Backend Framework** | Express.js | 4.18.x | Minimalista, maduro, gran ecosistema de middleware |
| **Scraping** | SerpAPI | - | Scraping legal via Google Search API, evita bloqueos de LinkedIn, resultados consistentes |
| **IA / Analisis** | OpenAI GPT-4o-mini | - | Modelo rapido y economico para analisis de texto, buena relacion costo/calidad |
| **Seguridad** | Helmet + CORS + Rate Limiting | - | Proteccion de headers HTTP, control de origenes, proteccion contra abuso |
| **Frontend Hosting** | Netlify | - | Deploy automatico de SPAs, CDN global, headers de seguridad configurables |
| **Backend Hosting** | Railway / Render | - | PaaS para Node.js, variables de entorno seguras, auto-deploy |
| **Build Tool** | Angular CLI (esbuild) | 19.x | Build rapido con esbuild, tree-shaking, output hashing |

---

## 3. APIs

### 3.1 Endpoints

| Metodo | Endpoint | Descripcion | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/linkedin` | Buscar candidatos y generar analisis IA | No (rate-limited) |
| `GET` | `/health` | Health check del servidor | No |

### 3.2 Request: POST /api/linkedin

```json
{
  "perfil": "Desarrollador Frontend",
  "lugar": "Mexico"
}
```

**Validaciones:**
- `perfil`: requerido, string, max 100 caracteres, sin caracteres peligrosos
- `lugar`: requerido, string, max 100 caracteres, sin caracteres peligrosos

### 3.3 Response: POST /api/linkedin (200 OK)

```json
{
  "success": true,
  "profiles": [
    {
      "nombre": "Juan Perez",
      "lugar": "mexico",
      "url": "https://linkedin.com/in/juan-perez",
      "snippet": "Frontend Developer at Company...",
      "score": 72,
      "cumple": ["React", "TypeScript"],
      "no_cumple": ["GraphQL experience"],
      "resumen": "Desarrollador con experiencia en frontend..."
    }
  ],
  "total": 5,
  "analysis": {
    "perfilIdeal": {
      "titulo": "Desarrollador Frontend Senior",
      "experiencia": "3-5 anios",
      "habilidades": ["React", "TypeScript", "CSS"],
      "herramientas": ["VS Code", "Git", "Figma"],
      "descripcion": "Profesional enfocado en interfaces web modernas"
    },
    "disclaimer": "Analisis superficial basado en datos publicos de LinkedIn."
  }
}
```

### 3.4 Error Responses

| Status | Code | Descripcion |
|--------|------|-------------|
| 400 | `INVALID_BODY`, `MISSING_PERFIL`, `MISSING_LUGAR`, `INPUT_TOO_LONG`, `DANGEROUS_INPUT` | Error de validacion de input |
| 401 | `SERPAPI_AUTH_ERROR` | API key de SerpAPI invalida |
| 403 | `CORS_ERROR` | Origen no permitido |
| 429 | `RATE_LIMIT`, `SERPAPI_RATE_LIMIT` | Limite de peticiones alcanzado |
| 504 | `TIMEOUT` | Timeout en la peticion (25s) |
| 500 | `INTERNAL_ERROR` | Error interno del servidor |
| 503 | `CONNECTION_ERROR` | Error de conexion a servicios externos |

---

## 4. Modelo de Datos

No hay base de datos persistente. El sistema es stateless (request-response).

### 4.1 Flujo de Datos

```mermaid
flowchart LR
    INPUT["Input:<br/>perfil + lugar"] --> PARALLEL["Promise.all()"]
    PARALLEL --> SERP["SerpAPI Search<br/>10 resultados"]
    PARALLEL --> IDEAL["OpenAI: Perfil Ideal<br/>JSON estructurado"]
    SERP --> COMBINE["Combinar"]
    IDEAL --> COMBINE
    COMBINE --> COMPARE["OpenAI: Comparativa<br/>Score + analisis"]
    COMPARE --> OUTPUT["Output:<br/>profiles[] + analysis"]
```

### 4.2 Interfaces TypeScript (Frontend)

| Interface | Descripcion |
|-----------|-------------|
| `PerfilIdeal` | Perfil ideal generado por IA (titulo, experiencia, habilidades, herramientas) |
| `CandidateProfile` | Candidato con score, cumple/no_cumple, resumen |
| `Analysis` | Contenedor de perfilIdeal + disclaimer |
| `SearchResponse` | Respuesta completa del servidor (success, profiles[], total, analysis) |
| `SearchResult` | Subconjunto consumido por componentes (profiles[], analysis) |
| `ErrorCode` | Union type de todos los codigos de error posibles |

---

## 5. Patrones Arquitectonicos

### 5.1 Patron Principal: Monolito Modular (SPA + API Proxy)

**Justificacion:** Equipo pequenio (1 persona), MVP/herramienta interna, complejidad baja. No se justifica microservicios ni BFF.

### 5.2 Patrones Aplicados

| Patron | Donde | Descripcion |
|--------|-------|-------------|
| **Proxy/BFF** | Express server | El backend actua como proxy que oculta API keys y agrega logica de negocio |
| **Parallel Execution** | `Promise.all()` en server.js | SerpAPI y generacion de perfil ideal se ejecutan en paralelo |
| **Standalone Components** | Angular 19 | Sin NgModules, cada componente declara sus dependencias |
| **Feature-based Structure** | `src/app/features/` | Organizacion por features (search) en vez de por tipo |
| **Core/Shared/Features** | Estructura de carpetas | Separacion clara: core (servicios singleton), shared (UI reutilizable), features (funcionalidad de negocio) |
| **Functional Interceptor** | `httpTimeoutInterceptor` | Patron moderno de Angular 19 para interceptores HTTP |
| **Reactive State** | Signals (ThemeService) | Uso de Angular Signals para estado reactivo del tema |
| **Observable Pattern** | LinkedinService | RxJS Observables para comunicacion HTTP |
| **Environment Config** | `environment.ts` / `environment.prod.ts` | Configuracion por entorno via file replacement en build |

---

## 6. Consideraciones de Seguridad

| Area | Implementacion | Estado |
|------|---------------|--------|
| **API Keys** | Almacenadas en variables de entorno (.env), nunca expuestas al cliente | Implementado |
| **CORS** | Whitelist de origenes permitidos, configurable por entorno | Implementado |
| **Rate Limiting** | 50 peticiones por 15 minutos por IP | Implementado |
| **Input Validation** | Validacion de tipo, longitud (100 chars), XSS basico | Implementado |
| **Input Sanitization** | Trim, remocion de `<>`, truncado | Implementado |
| **HTTP Headers** | Helmet (CSP, X-Frame-Options, etc.) | Implementado |
| **Request Size** | Limite de 10kb en JSON body | Implementado |
| **Timeout** | AbortController en server (25s), interceptor en cliente (30s) | Implementado |
| **CSP (Netlify)** | Content-Security-Policy configurado en netlify.toml | Implementado |
| **Autenticacion** | No implementada (herramienta interna/personal) | No aplica |

---

## 7. Escalabilidad

### 7.1 Limitaciones Actuales

- **SerpAPI:** Plan gratuito tiene limite de busquedas mensuales.
- **OpenAI:** Costo por token, sin cache de respuestas.
- **Sin persistencia:** No hay cache de resultados anteriores.
- **Single instance:** El servidor Express es una sola instancia.

### 7.2 Estrategias de Escalado (si se necesita)

| Necesidad | Estrategia |
|-----------|-----------|
| Cache de busquedas | Agregar Redis/Upstash para cachear resultados por query (TTL 1h) |
| Mas usuarios | Horizontal scaling en Railway/Render (auto-scale) |
| Reducir costos OpenAI | Cache de perfiles ideales por puesto, batch processing |
| Historico de busquedas | Agregar PostgreSQL/Supabase para persistencia |
| Multi-usuario | Agregar autenticacion (JWT + OAuth) |

---

## 8. Diagrama de Despliegue

```mermaid
graph TB
    subgraph "Usuario"
        BR["Browser"]
    end

    subgraph "Netlify CDN"
        SPA["Angular SPA<br/>(dist/linkedin-n8n/browser)<br/>index.html + JS + CSS"]
    end

    subgraph "Railway / Render"
        API["Express.js API<br/>Node.js 22<br/>PORT 3000"]
        ENV[".env<br/>SERPAPI_KEY<br/>OPENAI_API_KEY<br/>ALLOWED_ORIGINS"]
    end

    subgraph "External APIs"
        SERP["serpapi.com"]
        OAI["api.openai.com"]
    end

    BR -->|"HTTPS"| SPA
    SPA -->|"HTTPS POST"| API
    API --> ENV
    API -->|"HTTPS"| SERP
    API -->|"HTTPS"| OAI
```

---

## 9. Estructura de Directorios

```
linkedin-n8n/
├── server/                          # Backend (Express proxy)
│   ├── server.js                    # Punto de entrada del API
│   ├── package.json                 # Dependencias del servidor
│   └── .env                         # Variables de entorno (no versionado)
├── src/                             # Frontend (Angular 19)
│   ├── app/
│   │   ├── core/                    # Servicios singleton, interceptores
│   │   │   ├── http/
│   │   │   │   └── linkedin.service.ts
│   │   │   ├── services/
│   │   │   │   └── theme.service.ts
│   │   │   └── interceptors/
│   │   │       └── http-timeout.interceptor.ts
│   │   ├── features/                # Funcionalidades de negocio
│   │   │   └── search/
│   │   │       └── search-form/
│   │   │           ├── search-form.component.ts
│   │   │           ├── search-form.component.html
│   │   │           └── search-form.component.css
│   │   ├── shared/                  # Componentes UI reutilizables
│   │   │   └── ui/
│   │   │       ├── footer/
│   │   │       └── theme-toggle/
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── assets/forest/               # Design system CSS (Forest theme)
│   ├── environments/                # Configuracion por entorno
│   └── styles.css                   # Estilos globales + Tailwind
├── angular.json                     # Configuracion Angular CLI
├── tailwind.config.js               # Configuracion Tailwind + tema custom
├── netlify.toml                     # Configuracion deploy Netlify
└── package.json                     # Dependencias frontend
```
