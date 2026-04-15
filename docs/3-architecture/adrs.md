# Architecture Decision Records (ADRs)

> **Proyecto:** LinkedIn Scraping Web App
> **Fecha:** 2026-04-05
> **Autor:** NXT Architect

---

## ADR-001: SerpAPI sobre scraping directo de LinkedIn

**Fecha:** 2026-04-05
**Estado:** Accepted
**Deciders:** Samael Hernandez

### Contexto

Se necesita obtener perfiles de LinkedIn que coincidan con un puesto y ubicacion dados. LinkedIn no ofrece una API publica para busqueda de perfiles y tiene protecciones agresivas contra scraping directo (CAPTCHAs, bloqueo de IPs, rate limiting estricto, deteccion de bots).

Las opciones son:
1. Scraping directo con Puppeteer/Playwright contra linkedin.com
2. Usar SerpAPI para buscar perfiles LinkedIn indexados en Google
3. Usar la LinkedIn API oficial (requiere partner program)

### Decision

Usar **SerpAPI** como intermediario para buscar perfiles de LinkedIn indexados en Google mediante el operador `site:linkedin.com/in/`.

### Alternativas Consideradas

| Opcion | Pros | Contras |
|--------|------|---------|
| **SerpAPI (elegida)** | Legal, confiable, sin bloqueos, API simple, resultados consistentes | Costo por busqueda, datos limitados al snippet de Google |
| **Scraping directo (Puppeteer)** | Datos completos del perfil, sin costo de API | Riesgo legal (ToS de LinkedIn), bloqueos frecuentes, mantenimiento alto, CAPTCHAs |
| **LinkedIn API oficial** | Datos completos, legal, soporte oficial | Requiere aprobacion de partner program, proceso largo, restricciones de uso |

### Consecuencias

- **Positivas:**
  - Cumplimiento legal (solo datos publicos indexados por Google)
  - Sin mantenimiento de scrapers ni manejo de CAPTCHAs
  - API estable y documentada
  - Resultados rapidos (~1-2 segundos)

- **Negativas:**
  - Datos limitados a nombre, URL y snippet (no perfil completo)
  - Costo por busqueda (plan gratuito tiene limite mensual)
  - Dependencia de un servicio tercero

- **Riesgos:**
  - Si SerpAPI cambia precios o cierra, se necesita alternativa
  - Los snippets de Google pueden no tener informacion suficiente para analisis profundo

---

## ADR-002: OpenAI GPT-4o-mini para analisis de candidatos

**Fecha:** 2026-04-05
**Estado:** Accepted
**Deciders:** Samael Hernandez

### Contexto

Se quiere agregar valor al simple listado de perfiles de LinkedIn mediante un analisis inteligente que:
1. Genere un "perfil ideal" para el puesto buscado
2. Compare cada candidato contra ese perfil ideal
3. Asigne un score y resuma fortalezas/debilidades

### Decision

Usar **OpenAI GPT-4o-mini** con dos prompts estructurados:
1. **Perfil ideal:** Genera un JSON con titulo, experiencia, habilidades y herramientas
2. **Comparativa:** Evalua candidatos contra el perfil ideal, asignando score 0-100

Ambas llamadas se optimizan con `Promise.all()` para el perfil ideal (en paralelo con SerpAPI) y la comparativa se ejecuta despues de tener ambos resultados.

### Alternativas Consideradas

| Opcion | Pros | Contras |
|--------|------|---------|
| **GPT-4o-mini (elegida)** | Rapido (~1-3s), economico, buena calidad para analisis de texto | Costo por token, respuestas pueden variar |
| **GPT-4o** | Mayor calidad de analisis | 10-30x mas caro, mas lento |
| **Claude 3.5 Sonnet** | Excelente en analisis estructurado | SDK menos maduro al momento, migracion de prompts |
| **Modelo local (Ollama/LLaMA)** | Sin costo por uso, privacidad | Requiere GPU, lento en hardware modesto, calidad inferior |
| **Sin IA (solo listado)** | Simple, sin costo | Sin valor diferenciador, solo enlaces |

### Consecuencias

- **Positivas:**
  - Valor agregado significativo: analisis automatico de candidatos
  - GPT-4o-mini es rapido y economico para este uso
  - Respuestas JSON estructuradas facilitan integracion
  - Ejecucion paralela minimiza latencia total

- **Negativas:**
  - Costo acumulativo por uso (tokens de entrada y salida)
  - Analisis limitado a snippets publicos (no CV completo)
  - Score maximo ~75 sin acceso a CV completo (documentado en disclaimer)

- **Riesgos:**
  - Alucinaciones de la IA pueden generar evaluaciones incorrectas
  - Cambios en pricing de OpenAI
  - Respuestas JSON malformadas (mitigado con `try/catch` y `.replace()` de backticks)

---

## ADR-003: Express.js como proxy server (patron BFF)

**Fecha:** 2026-04-05
**Estado:** Accepted
**Deciders:** Samael Hernandez

### Contexto

La SPA de Angular necesita comunicarse con SerpAPI y OpenAI, pero ambos servicios requieren API keys que no deben exponerse en el cliente. Se necesita un intermediario que:
1. Oculte las API keys del navegador
2. Valide y sanitice inputs
3. Agregue rate limiting
4. Orqueste las llamadas paralelas a multiples APIs
5. Combine y transforme respuestas

### Decision

Usar un **servidor Express.js** como proxy/BFF (Backend For Frontend) que encapsula toda la logica de integracion con servicios externos.

### Alternativas Consideradas

| Opcion | Pros | Contras |
|--------|------|---------|
| **Express.js proxy (elegida)** | Simple, mismo lenguaje que frontend, bajo overhead, control total | Requiere hosting separado, servidor a mantener |
| **Netlify Functions (serverless)** | Sin servidor, deploy junto con frontend | Cold starts, limite de 10s ejecucion (free tier), dificil debug local |
| **Cloudflare Workers** | Edge computing, rapido, economico | API diferente, limitaciones de runtime, vendor lock-in |
| **Next.js API Routes** | Frontend + backend unificado | Cambiaria el framework frontend, overhead innecesario |
| **n8n workflows** | Visual, sin codigo backend | Latencia alta, limite de ejecuciones, dificil customizar logica compleja |

### Consecuencias

- **Positivas:**
  - API keys completamente ocultas del cliente
  - Validacion y sanitizacion centralizada
  - Rate limiting por IP
  - Orquestacion de llamadas paralelas (Promise.all)
  - Headers de seguridad (Helmet)
  - Health check endpoint

- **Negativas:**
  - Requiere hosting separado (Railway/Render)
  - Dos deploys independientes a coordinar
  - Costo adicional de hosting (aunque minimo en tier gratuito)

- **Riesgos:**
  - CORS mal configurado puede bloquear el frontend
  - Si el proxy cae, toda la funcionalidad se pierde (single point of failure)

---

## ADR-004: Angular Standalone Components sobre NgModules

**Fecha:** 2026-04-05
**Estado:** Accepted
**Deciders:** Samael Hernandez

### Contexto

Angular 19 soporta completamente standalone components como patron principal, eliminando la necesidad de NgModules. El proyecto es una app nueva (greenfield) y se debe decidir si usar el patron modular tradicional o el patron standalone moderno.

### Decision

Usar **standalone components** exclusivamente. Cada componente declara sus dependencias via el array `imports` del decorador `@Component`. La aplicacion se bootstrapea con `appConfig` (providers funcionales) sin `AppModule`.

### Alternativas Consideradas

| Opcion | Pros | Contras |
|--------|------|---------|
| **Standalone Components (elegida)** | Patron recomendado por Angular 19, menos boilerplate, tree-shaking mejorado, imports explicitos | Algunos desarrolladores aun no estan familiarizados |
| **NgModules tradicionales** | Documentacion abundante, familiar para devs Angular | Mas boilerplate, imports implicitos, patron legacy |
| **Hibrido (Standalone + Modules)** | Flexibilidad | Inconsistencia, confusion sobre cuando usar cual |

### Consecuencias

- **Positivas:**
  - Menos boilerplate (sin archivos `.module.ts`)
  - Dependencias explicitas por componente (facil de razonar)
  - Mejor tree-shaking en produccion
  - Alineado con la direccion futura de Angular
  - Configuracion funcional en `app.config.ts` (mas limpia)
  - Interceptores funcionales (`HttpInterceptorFn`)

- **Negativas:**
  - Cada componente debe importar explicitamente `CommonModule`, `ReactiveFormsModule`, etc.
  - Equipo debe conocer el patron standalone

- **Riesgos:**
  - Minimos, ya que es el patron recomendado oficialmente por Angular

---

## Diagrama de Secuencia: Flujo Principal de Busqueda

```mermaid
sequenceDiagram
    actor U as Reclutador
    participant FE as Angular SPA
    participant INT as httpTimeoutInterceptor
    participant LS as LinkedinService
    participant API as Express Proxy
    participant SERP as SerpAPI
    participant OAI as OpenAI

    U->>FE: Ingresa perfil + lugar, click "Buscar"
    FE->>FE: Validar formulario (Reactive Forms)
    FE->>LS: search(perfil, lugar)
    LS->>INT: POST /api/linkedin {perfil, lugar}
    INT->>INT: Iniciar timeout (30s)
    INT->>API: HTTP POST con body JSON

    API->>API: validateInput() + sanitize()

    par Ejecucion Paralela (Promise.all)
        API->>SERP: GET /search?q=site:linkedin.com/in/ {perfil} {lugar}
        SERP-->>API: organic_results[]
    and
        API->>OAI: POST /chat/completions (perfil ideal)
        OAI-->>API: JSON {titulo, habilidades, herramientas...}
    end

    API->>API: Filtrar resultados LinkedIn

    alt Hay candidatos
        API->>OAI: POST /chat/completions (comparativa)
        OAI-->>API: JSON [{i, s, c, nc, r}]
        API->>API: Combinar candidatos + scores, ordenar por score
    end

    API-->>INT: 200 {success, profiles[], analysis}
    INT->>INT: Log duracion (solo en dev)
    INT-->>LS: Response
    LS->>LS: map(response) + catchError
    LS-->>FE: SearchResult {profiles, analysis}
    FE->>FE: state = 'success', renderizar cards
    FE-->>U: Mostrar candidatos con scores y analisis
```

### Flujo de Error (Timeout)

```mermaid
sequenceDiagram
    actor U as Reclutador
    participant FE as Angular SPA
    participant INT as httpTimeoutInterceptor
    participant API as Express Proxy
    participant SERP as SerpAPI

    U->>FE: Click "Buscar"
    FE->>INT: POST /api/linkedin
    INT->>API: HTTP POST

    API->>SERP: GET /search (lento...)

    Note over INT: 30s timeout alcanzado
    INT-->>FE: TimeoutError

    Note over API: 25s AbortController timeout
    API->>API: Abort request

    FE->>FE: state = 'error', errorCode = 'TIMEOUT'
    FE-->>U: "La busqueda tardo demasiado. Intenta de nuevo."
    FE-->>U: Mostrar boton "Reintentar"
```
