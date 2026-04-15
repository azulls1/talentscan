# PRD: LinkedIn Scraping + IA Comparativa

> **Generado por:** NXT PM v3.8.0
> **Fecha:** 2026-04-05
> **Fase:** DEFINIR
> **Version del producto:** 3.1.0 (actual)

---

## 1. Vision del Producto

Ser la herramienta de sourcing con IA mas accesible y transparente para reclutadores independientes y startups en LATAM, permitiendo evaluar candidatos de LinkedIn en segundos con criterios objetivos generados por inteligencia artificial, a una fraccion del costo de las soluciones enterprise.

---

## 2. Objetivos

| ID | Objetivo | Metrica | Target |
|----|----------|---------|--------|
| O1 | Reducir el tiempo de screening inicial | Tiempo promedio por busqueda | < 10 segundos |
| O2 | Proveer evaluaciones consistentes con IA | Score reproducible para mismos criterios | Varianza < 10% |
| O3 | Mantener costos operativos bajos | Costo mensual de APIs | < $100/mes |
| O4 | Asegurar disponibilidad del servicio | Uptime mensual | > 99% |
| O5 | Crear base para producto SaaS monetizable | Features para freemium | Auth + historial + limites |

---

## 3. Requisitos Funcionales

### RF-001: Busqueda de Perfiles LinkedIn
- **Descripcion**: El usuario ingresa un puesto deseado y una ubicacion; el sistema busca perfiles publicos de LinkedIn que coincidan.
- **Prioridad**: Must (P0)
- **Estado**: Implementado
- **Criterios de Aceptacion**:
  - [x] Formulario con campos "Puesto Deseado" y "Lugar" con validacion
  - [x] Busqueda via SerpAPI con query `site:linkedin.com/in/ {perfil} {lugar}`
  - [x] Retorno de hasta 10 perfiles con nombre, URL y snippet
  - [x] Sanitizacion de inputs contra XSS

### RF-002: Generacion de Perfil Ideal con IA
- **Descripcion**: El sistema genera automaticamente un perfil ideal para el puesto buscado usando GPT-4o-mini.
- **Prioridad**: Must (P0)
- **Estado**: Implementado
- **Criterios de Aceptacion**:
  - [x] Perfil ideal incluye: titulo, experiencia, habilidades, herramientas, descripcion
  - [x] Generacion en paralelo con la busqueda de SerpAPI
  - [x] Formato JSON parseado y mostrado en UI
  - [x] Fallback graceful si OpenAI falla (muestra perfiles sin analisis)

### RF-003: Analisis Comparativo con Scoring
- **Descripcion**: Cada candidato es evaluado contra el perfil ideal con un score 0-100 y criterios de cumplimiento.
- **Prioridad**: Must (P0)
- **Estado**: Implementado
- **Criterios de Aceptacion**:
  - [x] Score 0-100 por candidato (max ~75 sin CV)
  - [x] Lista de criterios que cumple
  - [x] Lista de criterios no confirmados
  - [x] Resumen corto por candidato
  - [x] Resultados ordenados por score descendente
  - [x] Indicador visual de score (verde/amarillo/rojo)

### RF-004: Autenticacion de Usuarios
- **Descripcion**: Sistema de login/registro para identificar usuarios y habilitar features personalizadas.
- **Prioridad**: Should (P1)
- **Estado**: No implementado
- **Criterios de Aceptacion**:
  - [ ] Registro con email/password
  - [ ] Login con sesion persistente (JWT)
  - [ ] Opcion de login social (Google)
  - [ ] Middleware de autenticacion en backend
  - [ ] Rutas protegidas en frontend

### RF-005: Historial de Busquedas
- **Descripcion**: Los usuarios autenticados pueden ver sus busquedas anteriores y resultados.
- **Prioridad**: Should (P1)
- **Estado**: No implementado
- **Criterios de Aceptacion**:
  - [ ] Guardar cada busqueda con fecha, parametros y resultados
  - [ ] Vista de historial con paginacion
  - [ ] Opcion de repetir una busqueda anterior
  - [ ] Opcion de eliminar busquedas del historial

### RF-006: Candidatos Favoritos
- **Descripcion**: Los usuarios pueden guardar candidatos de interes para acceso rapido.
- **Prioridad**: Should (P1)
- **Estado**: No implementado
- **Criterios de Aceptacion**:
  - [ ] Boton de "guardar" en cada card de candidato
  - [ ] Vista de candidatos guardados con filtros
  - [ ] Notas personales por candidato
  - [ ] Opcion de eliminar de favoritos

### RF-007: Exportacion de Resultados
- **Descripcion**: Exportar los resultados de una busqueda a PDF o CSV.
- **Prioridad**: Could (P2)
- **Estado**: No implementado
- **Criterios de Aceptacion**:
  - [ ] Boton de exportar en vista de resultados
  - [ ] Formato PDF con branding y tabla de candidatos
  - [ ] Formato CSV con datos tabulares
  - [ ] Incluir perfil ideal y scores en el reporte

### RF-008: Busquedas Avanzadas
- **Descripcion**: Filtros adicionales para refinar busquedas (industria, experiencia, skills).
- **Prioridad**: Could (P2)
- **Estado**: No implementado
- **Criterios de Aceptacion**:
  - [ ] Campo opcional de industria
  - [ ] Rango de experiencia deseado
  - [ ] Skills obligatorios
  - [ ] Los filtros se integran en la query de SerpAPI y el prompt de IA

---

## 4. Requisitos No Funcionales

### Rendimiento
- Tiempo de respuesta < 10 segundos para busqueda completa (SerpAPI + OpenAI)
- Frontend First Contentful Paint < 1.5 segundos
- Bundle size < 500KB (budget configurado en angular.json)
- Timeout de 30 segundos con abort controller

### Seguridad
- CORS configurado con whitelist de origenes
- Helmet para headers de seguridad HTTP
- Rate limiting: 50 requests / 15 minutos por IP
- Sanitizacion de inputs contra XSS e inyeccion
- CSP headers en Netlify
- API keys solo en servidor (nunca en frontend)

### Escalabilidad
- Backend stateless (escalable horizontalmente)
- Sin base de datos actualmente (limitacion para persistencia)
- Rate limiting de SerpAPI: ~100 busquedas/mes en plan basico

### Accesibilidad
- Labels en formularios con indicadores de campo requerido
- Atributos aria-invalid, aria-live, role="alert"
- Navegacion por teclado en formulario
- Contraste de colores en tema Forest

### Compatibilidad
- Navegadores: Chrome, Firefox, Safari, Edge (ultimas 2 versiones)
- Responsive: Mobile, Tablet, Desktop
- Dark mode + Light mode

---

## 5. Fuera de Alcance (Won't - V1)

- App movil nativa (iOS/Android)
- Scraping directo de LinkedIn (solo via SerpAPI)
- Integracion con ATS (Greenhouse, Lever, etc.)
- Notificaciones push o email
- Multi-tenancy
- API publica para terceros
- Procesamiento de CVs adjuntos
- Chat con IA sobre candidatos

---

## 6. Dependencias

| Dependencia | Tipo | Riesgo | Mitigacion |
|-------------|------|--------|------------|
| SerpAPI | API externa | Cambio de precios o limites | Evaluar alternativas (ScraperAPI, Bright Data) |
| OpenAI GPT-4o-mini | API externa | Cambio de modelo o precios | Abstraer capa de IA para cambiar proveedor |
| Netlify | Hosting | Limites de bandwidth gratuito | Migrar a Vercel o Cloudflare Pages |
| Railway | Hosting | Limites de plan gratuito | Migrar a Fly.io o Render |
| LinkedIn | Fuente de datos | Bloqueo de scraping via Google | No hay mitigacion directa |

---

## 7. Riesgos

| Riesgo | Probabilidad | Impacto | Mitigacion |
|--------|--------------|---------|------------|
| LinkedIn bloquea scraping via SerpAPI | Media | Critico | Monitorear calidad de resultados, tener plan B |
| OpenAI aumenta precios de GPT-4o-mini | Baja | Alto | Evaluar Anthropic Claude, Mistral, modelos locales |
| Datos insuficientes en snippets publicos | Alta | Medio | Disclaimer claro, score max ~75 |
| Problemas legales por scraping de perfiles | Baja | Critico | Solo datos publicos via Google, disclaimer |
| Rate limiting impide escalabilidad | Media | Alto | Upgrade plan SerpAPI, cache de resultados |
| Falta de tests causa regresiones | Alta | Medio | Implementar test suite antes de features nuevas |

---

*NXT PM - De la Vision al Backlog, del Backlog al Valor*
