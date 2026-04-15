# Product Roadmap: LinkedIn Scraping + IA Comparativa

> **Generado por:** NXT PM v3.8.0
> **Fecha:** 2026-04-05
> **Horizonte:** 4 Quarters (Q2 2026 - Q1 2027)

---

## Resumen Visual

```
Q2 2026          Q3 2026          Q4 2026          Q1 2027
FOUNDATION       GROWTH           MONETIZATION     SCALE
────────────     ────────────     ────────────     ────────────
Tests + QA       Auth + DB        Freemium/SaaS    ATS Integ.
Export CSV       Historial        Planes de pago   API publica
Dark mode fix    Favoritos        Dashboard        Multi-idioma
Filtros basicos  Export PDF       Analytics        Bulk search
```

---

## Q2 2026 - Foundation (Sprint 1-4)

**Objetivo:** Estabilizar el producto existente, agregar tests y features de calidad de vida.

| Feature | Story | Prioridad | RICE Score | Sprint | Esfuerzo |
|---------|-------|-----------|------------|--------|----------|
| Suite de tests completa | US-007 | Should | 72 | 1-2 | 5 SP |
| Exportar CSV | US-009 | Could | 65 | 2 | 2 SP |
| Toggle dark mode visible | US-011 | Could | 40 | 2 | 1 SP |
| Filtros avanzados de busqueda | US-010 | Could | 58 | 3-4 | 5 SP |
| URL de produccion correcta | Bug fix | Must | 90 | 1 | 1 SP |
| Limpiar env.example desactualizado | Tech debt | Must | 45 | 1 | 0.5 SP |

**Milestone:** Producto estable con > 80% cobertura de tests y export basico.

### RICE Scoring Detalle (Q2)

| Feature | Reach | Impact | Confidence | Effort | Score |
|---------|-------|--------|------------|--------|-------|
| Tests | 10 (todos) | 2 (mantenibilidad) | 100% | 2.8 | 72 |
| CSV Export | 7 | 2 | 80% | 1.0 | 65 (R*I*C/E) |
| Filtros | 6 | 2 | 80% | 1.5 | 58 (R*I*C/E) |

---

## Q3 2026 - Growth (Sprint 5-8)

**Objetivo:** Agregar persistencia de datos, autenticacion y features que habiliten retencion de usuarios.

| Feature | Story | Prioridad | RICE Score | Sprint | Esfuerzo |
|---------|-------|-----------|------------|--------|----------|
| Base de datos (PostgreSQL) | Infraestructura | Must | 85 | 5 | 3 SP |
| Autenticacion (registro/login) | US-004 | Should | 80 | 5-6 | 8 SP |
| Historial de busquedas | US-005 | Should | 75 | 6-7 | 5 SP |
| Candidatos favoritos | US-006 | Should | 70 | 7-8 | 5 SP |
| Exportar PDF | US-008 | Could | 60 | 8 | 3 SP |

**Milestone:** Usuarios pueden registrarse, guardar busquedas y candidatos favoritos.

### Dependencias Q3
```
[PostgreSQL] → [Auth (US-004)] → [Historial (US-005)]
                                → [Favoritos (US-006)]
```

---

## Q4 2026 - Monetization (Sprint 9-12)

**Objetivo:** Convertir el producto en SaaS con planes de pago y metricas de uso.

| Feature | Prioridad | Sprint | Esfuerzo |
|---------|-----------|--------|----------|
| Planes freemium (free: 10 busquedas/mes, pro: ilimitado) | Must | 9 | 5 SP |
| Integracion de pagos (Stripe) | Must | 9-10 | 8 SP |
| Dashboard de usuario (busquedas, favoritos, uso) | Should | 10-11 | 5 SP |
| Analytics de uso (mixpanel/posthog) | Should | 11 | 3 SP |
| Landing page de marketing | Should | 12 | 3 SP |
| Cache de resultados (Redis) | Could | 12 | 3 SP |

**Milestone:** Producto monetizable con al menos 2 planes de precio.

---

## Q1 2027 - Scale (Sprint 13-16)

**Objetivo:** Escalar el producto con integraciones, API publica y expansion de mercado.

| Feature | Prioridad | Sprint | Esfuerzo |
|---------|-----------|--------|----------|
| Integracion con ATS (Greenhouse, Lever) | US-012 | 13-14 | 13 SP |
| API publica para terceros | Could | 14-15 | 8 SP |
| Multi-idioma (EN/ES/PT) | Could | 15 | 5 SP |
| Bulk search (multiples busquedas automaticas) | Could | 15-16 | 5 SP |
| Fuentes adicionales (GitHub, Stack Overflow) | Could | 16 | 8 SP |

**Milestone:** Plataforma con integraciones y listo para expansion.

---

## Resumen de Sprints

| Sprint | Periodo | Features Principales | Story Points |
|--------|---------|---------------------|--------------|
| 1 | Abr 2026 | Tests + tech debt cleanup | 6.5 |
| 2 | May 2026 | CSV export + dark mode fix + tests | 8 |
| 3-4 | Jun-Jul 2026 | Filtros avanzados | 5 |
| 5 | Ago 2026 | PostgreSQL + Auth (parte 1) | 6 |
| 6 | Sep 2026 | Auth (parte 2) + Historial (parte 1) | 7 |
| 7 | Oct 2026 | Historial + Favoritos (parte 1) | 6 |
| 8 | Nov 2026 | Favoritos + PDF Export | 8 |
| 9-10 | Dic 2026-Ene 2027 | Freemium + Stripe | 13 |
| 11-12 | Feb-Mar 2027 | Dashboard + Analytics + Landing + Cache | 14 |
| 13-16 | Abr-Jul 2027 | ATS + API + i18n + Bulk + Fuentes | 39 |

---

## KPIs por Quarter

| Quarter | KPI | Target |
|---------|-----|--------|
| Q2 2026 | Cobertura de tests | > 80% |
| Q2 2026 | Tiempo de respuesta | < 10s |
| Q3 2026 | Usuarios registrados | 50+ |
| Q3 2026 | Busquedas guardadas | 200+ |
| Q4 2026 | Usuarios de pago | 10+ |
| Q4 2026 | MRR | $500+ |
| Q1 2027 | Integraciones activas | 2+ ATS |
| Q1 2027 | Usuarios totales | 500+ |

---

## Riesgos del Roadmap

| Riesgo | Impacto en Roadmap | Mitigacion |
|--------|-------------------|------------|
| Complejidad de auth retrasa Q3 | Historial y favoritos se posponen | Usar auth-as-a-service (Auth0, Supabase Auth) |
| Stripe integracion compleja | Q4 monetizacion se retrasa | Empezar con Stripe Checkout (mas simple) |
| SerpAPI limita escala | Q1 2027 bulk search no viable | Evaluar planes superiores o alternativas |
| Desarrollador solo (1 persona) | Todo el roadmap se duplica en tiempo | Priorizar features de mayor impacto primero |

---

## Siguiente Paso

Pasar a **NXT Architect** (`/nxt/architect`) para disenar la arquitectura tecnica que soporte el roadmap: base de datos, autenticacion, capa de cache y estructura de la API REST.

---

*NXT PM - De la Vision al Backlog, del Backlog al Valor*
