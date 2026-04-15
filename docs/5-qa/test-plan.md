# Test Plan: LinkedIn Scraping Web App v3.1

> **Fecha:** 2026-04-05
> **Version:** 3.1.0
> **Autor:** NXT QA Agent

## 1. Alcance

### En scope
- Endpoint `POST /api/linkedin` (busqueda + analisis IA)
- Endpoint `GET /health` (health check)
- Validacion de entrada (perfil, lugar)
- Integracion con SerpAPI (busqueda de perfiles)
- Integracion con OpenAI GPT-4o-mini (perfil ideal + comparativa)
- Manejo de errores del servidor (timeout, rate limit, CORS, 4xx, 5xx)
- Frontend Angular: formulario de busqueda, estados (idle, loading, success, empty, error)
- Servicio `LinkedinService` (llamadas HTTP, manejo de errores)
- Componente `SearchFormComponent` (validacion de formulario, renderizado de resultados)

### Fuera de scope
- Tests de carga / performance (se haran en sprint posterior)
- Tests de seguridad avanzados (penetration testing)
- Tests de accesibilidad WCAG completa

## 2. Estrategia de Testing

| Tipo | Cobertura | Herramienta |
|------|-----------|-------------|
| Unit (Backend) | 80% | Jest + Supertest |
| Unit (Frontend) | 80% | Jasmine + Karma |
| Integration | Flujos criticos | Supertest (API), TestBed (Angular) |
| E2E | Happy path + error paths | Playwright |
| Manual | Exploratorio | Checklist |

### Niveles de Prioridad
| Prioridad | Descripcion |
|-----------|-------------|
| P1 | Happy path: busqueda exitosa con resultados + analisis IA |
| P2 | Error paths: campos vacios, errores de API, timeout |
| P3 | Edge cases: caracteres especiales, inputs largos, XSS |
| P4 | UI/UX: responsive, animaciones, estados visuales |

## 3. Criterios de Entrada

- [x] Codigo del servidor (`server.js`) completo
- [x] Codigo del frontend (componente + servicio) completo
- [x] Endpoint documentado con request/response schemas
- [ ] Variables de entorno configuradas (SERPAPI_KEY, OPENAI_API_KEY)
- [ ] Servidor ejecutandose en localhost:3000
- [ ] Frontend ejecutandose en localhost:4200

## 4. Criterios de Salida

- [ ] Todos los test cases P1 y P2 ejecutados y pasando
- [ ] 0 bugs criticos o altos abiertos
- [ ] Cobertura >= 80% en unit tests
- [ ] Tests E2E del happy path pasando
- [ ] Bug reports documentados para issues encontrados

## 5. Riesgos de Testing

| Riesgo | Probabilidad | Impacto | Mitigacion |
|--------|--------------|---------|------------|
| SerpAPI key invalida en CI | Alta | Alto | Mock de SerpAPI en tests |
| OpenAI rate limit en tests | Media | Alto | Mock de OpenAI en tests |
| Respuestas no-deterministicas de GPT | Alta | Medio | Validar estructura JSON, no contenido exacto |
| Timeout en tests por latencia real | Media | Medio | Timeouts generosos + mocks para unit tests |

## 6. Ambiente de Testing

| Componente | Tecnologia | Version |
|------------|------------|---------|
| Frontend | Angular | 19.2.x |
| Backend | Express (Node.js) | 4.18.x |
| Runtime | Node.js | 22.x |
| Test Runner (FE) | Karma + Jasmine | 6.4 / 5.6 |
| Test Runner (BE) | Jest | latest |
| E2E | Playwright | latest |
| CI | GitHub Actions | ubuntu-latest |
