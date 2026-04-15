# Sprint 1 Plan

> **Fecha:** 2026-04-05
> **Duracion:** 1 semana (2026-04-06 al 2026-04-12)

## Sprint Goal

Estabilizar la aplicacion actual para produccion: corregir bugs criticos, agregar tests unitarios al backend y frontend, configurar CI/CD y desplegar la primera version funcional.

## Capacidad

| Recurso | Horas disponibles |
|---------|-------------------|
| Developer (1 persona) | 30h |
| **Total** | **30h** |

Estimacion usando niveles BMAD:
- Nivel 1 (simple): ~2h
- Nivel 2 (estandar): ~4h
- Nivel 3 (complejo): ~8h

## Stories Comprometidas

| ID | Story | Nivel | Estimacion | Prioridad |
|----|-------|-------|------------|-----------|
| S-1 | Corregir URL de produccion en environment.prod.ts | 1 | 1h | P1 |
| S-2 | Agregar validacion maxLength en frontend | 1 | 2h | P2 |
| S-3 | Fix retry() para que funcione con formulario reseteado | 2 | 3h | P2 |
| S-4 | Agregar clearTimeout en bloque finally del endpoint | 1 | 1h | P3 |
| S-5 | Crear tests unitarios para server.js (validacion, sanitize) | 2 | 4h | P1 |
| S-6 | Crear tests unitarios para LinkedinService | 2 | 4h | P1 |
| S-7 | Crear tests unitarios para SearchFormComponent | 2 | 4h | P1 |
| S-8 | Configurar GitHub Actions CI pipeline (lint, test, build) | 2 | 3h | P1 |
| S-9 | Crear Dockerfile para el servidor Express | 2 | 3h | P2 |
| S-10 | Desplegar frontend en Netlify + backend en Railway | 2 | 4h | P1 |
| **Total** | | | **29h** | |

## Sprint Backlog (Tareas detalladas)

### S-1: Corregir URL de produccion
| Tarea | Estimacion | Status |
|-------|------------|--------|
| Desplegar servidor en Railway y obtener URL | 30min | TODO |
| Actualizar `environment.prod.ts` con URL real | 15min | TODO |
| Verificar build de produccion | 15min | TODO |

### S-2: Validacion maxLength en frontend
| Tarea | Estimacion | Status |
|-------|------------|--------|
| Agregar `Validators.maxLength(100)` al FormGroup | 30min | TODO |
| Agregar mensajes de error en template HTML | 30min | TODO |
| Agregar atributo `maxlength="100"` en inputs | 15min | TODO |
| Test unitario para la validacion | 45min | TODO |

### S-3: Fix retry()
| Tarea | Estimacion | Status |
|-------|------------|--------|
| Guardar ultimos valores de busqueda en variable | 1h | TODO |
| Modificar retry() para usar valores guardados | 1h | TODO |
| No resetear form si la siguiente busqueda falla | 30min | TODO |
| Test unitario del flujo retry | 30min | TODO |

### S-5: Tests unitarios backend
| Tarea | Estimacion | Status |
|-------|------------|--------|
| Configurar Jest para ES Modules | 1h | TODO |
| Tests para `validateInput()` (8 casos) | 1.5h | TODO |
| Tests para `sanitize()` | 30min | TODO |
| Tests de integracion para POST /api/linkedin con mocks | 1h | TODO |

### S-6: Tests unitarios LinkedinService
| Tarea | Estimacion | Status |
|-------|------------|--------|
| Configurar HttpClientTestingModule | 30min | TODO |
| Test happy path (respuesta exitosa) | 1h | TODO |
| Test error handling (400, 429, 504, network error) | 1.5h | TODO |
| Test de mapeo de respuesta | 1h | TODO |

### S-7: Tests unitarios SearchFormComponent
| Tarea | Estimacion | Status |
|-------|------------|--------|
| Setup TestBed con dependencias | 30min | TODO |
| Test validacion de formulario | 1h | TODO |
| Test estado loading/success/error/empty | 1.5h | TODO |
| Test getScoreColor/getScoreLabel | 1h | TODO |

### S-8: GitHub Actions CI
| Tarea | Estimacion | Status |
|-------|------------|--------|
| Crear `.github/workflows/ci.yml` | 1h | TODO |
| Configurar jobs: lint, test, build | 1h | TODO |
| Probar pipeline con push | 1h | TODO |

### S-10: Deploy a produccion
| Tarea | Estimacion | Status |
|-------|------------|--------|
| Crear proyecto en Railway, configurar env vars | 1h | TODO |
| Verificar health check en produccion | 30min | TODO |
| Conectar repo con Netlify | 1h | TODO |
| Actualizar ALLOWED_ORIGINS con URL de Netlify | 30min | TODO |
| Smoke test end-to-end en produccion | 1h | TODO |

## Riesgos Identificados

| Riesgo | Probabilidad | Impacto | Mitigacion |
|--------|--------------|---------|------------|
| SerpAPI key no tiene creditos suficientes | Media | Alto | Verificar creditos antes de deploy |
| Railway free tier tiene limites | Baja | Medio | Tener Render como alternativa |
| Tests de Angular fallan por dependencias faltantes | Media | Medio | Resolver en las primeras horas del sprint |

## Dependencias

- [x] API keys de SerpAPI y OpenAI disponibles
- [ ] Cuenta en Railway creada
- [ ] Repositorio en GitHub (para CI y Netlify)

## Definition of Done

- [ ] Codigo implementado y revisado
- [ ] Tests unitarios escritos y pasando (>= 80% coverage del codigo nuevo)
- [ ] Linting sin errores
- [ ] Build de produccion exitoso
- [ ] Documentacion actualizada si el cambio lo requiere
- [ ] Desplegado en staging o produccion

---

# Product Backlog (Priorizado)

El backlog esta ordenado por prioridad. Sprint 1 cubre los items marcados.

## Prioridad Alta (Sprint 1)

| ID | Story | Tipo | Notas |
|----|-------|------|-------|
| S-1 | Configurar URL de produccion real | Bug fix | BUG-003 |
| S-5 | Tests unitarios backend | Testing | Cobertura de validacion y endpoints |
| S-6 | Tests unitarios LinkedinService | Testing | Cobertura del servicio HTTP |
| S-7 | Tests unitarios SearchFormComponent | Testing | Cobertura del componente principal |
| S-8 | GitHub Actions CI pipeline | DevOps | Lint + test + build automatico |
| S-10 | Deploy a produccion (Netlify + Railway) | DevOps | Primera version en linea |

## Prioridad Media (Sprint 2)

| ID | Story | Tipo | Notas |
|----|-------|------|-------|
| S-2 | Validacion maxLength en frontend | Bug fix | BUG-001 |
| S-3 | Fix retry() con formulario reseteado | Bug fix | BUG-002 |
| S-9 | Dockerfile multi-stage para servidor | DevOps | Containerizacion |
| B-1 | Agregar paginacion de resultados | Feature | Mostrar mas de 10 resultados |
| B-2 | Agregar filtro por industria/experiencia | Feature | Refinar busquedas |
| B-3 | Exportar resultados a CSV/PDF | Feature | Descarga de datos |

## Prioridad Baja (Sprint 3+)

| ID | Story | Tipo | Notas |
|----|-------|------|-------|
| S-4 | clearTimeout en bloque finally | Bug fix | BUG-004 |
| B-4 | Historial de busquedas (localStorage) | Feature | UX improvement |
| B-5 | Dark mode / tema personalizable | Feature | Ya hay CSS variables |
| B-6 | Tests E2E con Playwright | Testing | Happy path + error paths |
| B-7 | Caching de resultados (Redis) | Performance | Reducir llamadas a SerpAPI |
| B-8 | Autenticacion de usuarios | Feature | Login, historial por usuario |
| B-9 | Dashboard de metricas de uso | Feature | Analytics de busquedas |
| B-10 | Internacionalizacion (i18n) | Feature | Soporte ingles/espanol |
| B-11 | Mejorar accesibilidad (WCAG 2.1 AA) | Mejora | Audit + fixes |
| B-12 | Tests de performance con k6 | Testing | Carga y estres |
