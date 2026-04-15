# Project Brief: LinkedIn Scraping + IA Comparativa

> **Generado por:** NXT Analyst v3.8.0
> **Fecha:** 2026-04-05
> **Fase:** DESCUBRIR

---

## 1. Resumen Ejecutivo

LinkedIn Scraping es una aplicacion web que permite a reclutadores y profesionales de recursos humanos buscar perfiles de LinkedIn por puesto y ubicacion, obteniendo automaticamente un analisis comparativo impulsado por inteligencia artificial. La aplicacion combina SerpAPI para extraer perfiles publicos de LinkedIn con GPT-4o-mini de OpenAI para generar un perfil ideal del puesto y evaluar a cada candidato con un score de compatibilidad (0-100).

El producto resuelve la friccion del proceso manual de screening de candidatos en LinkedIn, donde los reclutadores deben revisar perfil por perfil y evaluar mentalmente la adecuacion. Con esta herramienta, obtienen una vista comparativa instantanea con criterios objetivos generados por IA.

El stack actual (Angular 19 + Express + Netlify/Railway) esta funcional y desplegable, con un enfoque en una unica feature core bien ejecutada.

---

## 2. Problema a Resolver

### Problema Principal
Los reclutadores y hiring managers dedican entre 2-4 horas diarias revisando perfiles de LinkedIn manualmente para evaluar candidatos. Este proceso es:

- **Lento**: Revisar 10-20 perfiles uno por uno consume tiempo considerable
- **Subjetivo**: Cada reclutador aplica criterios inconsistentes
- **Sin estructura**: No hay un framework de comparacion estandarizado
- **Repetitivo**: Las mismas evaluaciones se hacen para cada busqueda

### Evidencia
- Un reclutador promedio revisa ~50 perfiles para llenar una posicion
- El 67% del tiempo de sourcing se gasta en screening inicial (LinkedIn Talent Solutions, 2024)
- Las herramientas existentes (LinkedIn Recruiter) cuestan $8,999+/ano por licencia

---

## 3. Solucion Propuesta

Una aplicacion web ligera que:
1. Recibe un puesto y ubicacion como input
2. Busca automaticamente perfiles de LinkedIn via SerpAPI
3. Genera un "perfil ideal" del puesto usando GPT-4o-mini
4. Compara cada candidato encontrado contra el perfil ideal
5. Presenta resultados ordenados por score con criterios de cumplimiento/no cumplimiento

### Diferenciadores Clave
- **Velocidad**: Resultados en menos de 10 segundos (SerpAPI + OpenAI en paralelo)
- **Costo accesible**: SerpAPI ($50/mes) + OpenAI ($5-10/mes) vs LinkedIn Recruiter ($750+/mes)
- **Transparencia IA**: Muestra que cumple y que no se confirma por cada candidato
- **Disclaimer honesto**: Indica que el analisis es superficial sin CV completo

---

## 4. Usuarios Objetivo

| Persona | Descripcion | Necesidades |
|---------|-------------|-------------|
| Reclutador Independiente | Freelancer de RRHH que busca candidatos para multiples clientes | Herramienta rapida, barata, sin licencias enterprise |
| Hiring Manager en Startup | Lider tecnico que hace sus propias busquedas | Filtrado inteligente sin depender de RRHH |
| Agencia de Reclutamiento | Pequena agencia (2-10 personas) | Volumen de busquedas, comparacion rapida |

---

## 5. User Personas

### Persona 1: Laura - Reclutadora Independiente

**Rol:** Reclutadora IT freelance
**Edad:** 28-35
**Tech-savviness:** Medio-Alto

#### Objetivos
- Encontrar candidatos calificados rapidamente para sus clientes
- Presentar shortlists con justificacion clara
- Mantener costos operativos bajos

#### Frustraciones
- LinkedIn Recruiter es demasiado caro para freelancers
- Revisar perfiles manualmente es tedioso y lento
- Dificil justificar ante clientes por que un candidato es bueno o malo

#### Escenario de Uso
"Tengo que encontrar 5 desarrolladores frontend senior en Mexico para un cliente. Abro la app, busco 'desarrollador frontend senior' en 'Mexico' y en 10 segundos tengo 10 perfiles evaluados con score. Filtro los de score 60+ y envio el shortlist a mi cliente con los criterios de la IA."

#### Citas Clave
> "Necesito herramientas que me hagan parecer una agencia grande pero con presupuesto de freelancer."

---

### Persona 2: Carlos - CTO de Startup

**Rol:** Co-fundador y CTO
**Edad:** 30-40
**Tech-savviness:** Alto

#### Objetivos
- Contratar rapido para escalar el equipo
- Evaluar skills tecnicos sin ser experto en RRHH
- Tomar decisiones de contratacion basadas en datos

#### Frustraciones
- No tiene tiempo para hacer sourcing manual
- No confía en reclutadores externos que no entienden tech
- Los ATS son complejos y caros para su etapa

#### Escenario de Uso
"Necesito un DevOps en Colombia. Abro la herramienta, busco y veo inmediatamente quien tiene experiencia en Kubernetes y AWS. El score me da una primera impresion objetiva antes de invertir tiempo en entrevistas."

#### Citas Clave
> "No quiero un ATS enterprise. Quiero buscar, ver scores y decidir en 5 minutos."

---

### Persona 3: Maria - Coordinadora en Agencia de RRHH

**Rol:** Coordinadora de seleccion en agencia pequena
**Edad:** 25-30
**Tech-savviness:** Medio

#### Objetivos
- Procesar multiples vacantes simultaneamente
- Generar reportes para clientes con metricas objetivas
- Estandarizar el proceso de evaluacion inicial

#### Frustraciones
- Cada reclutador en la agencia evalua con criterios diferentes
- No hay forma de comparar candidatos de forma consistente
- Los clientes piden metricas y ella solo tiene "intuicion"

#### Escenario de Uso
"Para cada vacante, hago una busqueda y descargo los resultados. El perfil ideal generado por IA me sirve como benchmark. Los scores me dan un lenguaje comun para hablar con todo el equipo."

#### Citas Clave
> "Si la IA dice que cumple 7 de 10 criterios, eso es mas convincente que 'me parece buen candidato'."

---

## 6. Analisis de Mercado

### Competidores Principales

| Criterio | LinkedIn Scraping (Este proyecto) | LinkedIn Recruiter | Hiretual / hireEZ | PhantomBuster |
|----------|-----------------------------------|--------------------|--------------------|---------------|
| Precio | ~$60/mes (SerpAPI + OpenAI) | $8,999+/ano | $199-499/mes | $69-399/mes |
| Analisis IA | GPT-4o-mini con scoring | Basico (filtros) | IA propia | Sin analisis |
| Facilidad de uso | Muy simple (2 campos) | Complejo | Medio | Complejo |
| Perfil Ideal auto | Si (generado por IA) | No | Parcial | No |
| Comparativa visual | Si (scores + criterios) | No | Si | No |
| Datos accesibles | Solo publicos (snippets) | Completos | Completos | Scraping directo |
| Riesgo legal | Bajo (via SerpAPI) | Nulo (oficial) | Medio | Alto |

### Oportunidades Identificadas
- Nicho de reclutadores independientes y startups sin presupuesto enterprise
- Tendencia creciente de herramientas de IA para RRHH
- Pocos competidores ofrecen analisis comparativo transparente con IA
- Mercado LATAM desatendido por herramientas anglosajonas

### Riesgos del Mercado
- Dependencia de SerpAPI (si LinkedIn bloquea scraping)
- OpenAI puede cambiar precios o limitar acceso
- LinkedIn puede reforzar restricciones de acceso a datos publicos
- Regulaciones de privacidad (GDPR, LFPDPPP en Mexico) sobre scraping de perfiles

---

## 7. SWOT Analysis

### Fortalezas (Strengths)
- Costo operativo muy bajo comparado con competidores enterprise
- Interfaz extremadamente simple (2 campos, resultados inmediatos)
- Analisis IA transparente con criterios visibles (cumple/no cumple)
- Stack moderno y mantenible (Angular 19, Express, APIs gestionadas)
- Tiempo de respuesta optimizado (llamadas en paralelo)
- Design system propio "Forest" con dark mode

### Debilidades (Weaknesses)
- Solo accede a datos publicos de LinkedIn (snippets limitados)
- Sin autenticacion ni gestion de usuarios
- Sin historial de busquedas ni persistencia
- Sin tests automatizados
- Dependencia de 2 APIs externas (SerpAPI, OpenAI)
- Score maximo ~75/100 por limitacion de datos publicos
- Una sola vista/feature (sin dashboard, reportes, etc.)

### Oportunidades (Opportunities)
- Agregar historial de busquedas y candidatos guardados
- Implementar autenticacion para monetizar (freemium/SaaS)
- Exportar resultados a PDF/CSV para reportes
- Agregar mas fuentes de datos (GitHub, Stack Overflow)
- Integracion con ATS existentes (Greenhouse, Lever)
- Expansion a otros idiomas/mercados
- Bulk search (multiples busquedas automaticas)

### Amenazas (Threats)
- LinkedIn refuerza bloqueo de scraping via Google
- OpenAI aumenta precios o cambia politicas
- Competidores enterprise agregan features similares
- Regulaciones de privacidad de datos
- Rate limiting de SerpAPI limita escalabilidad
- Cambios en los resultados organicos de Google afectan calidad

---

## 8. Alcance Inicial

### Incluido (Estado Actual):
- Busqueda de perfiles LinkedIn por puesto + ubicacion
- Generacion automatica de perfil ideal con IA
- Comparativa de candidatos con scoring 0-100
- Visualizacion de criterios cumplidos/no confirmados
- Dark mode / light mode
- Rate limiting y proteccion basica
- Deploy automatizado en Netlify + Railway

### Excluido (No implementado):
- Autenticacion y cuentas de usuario
- Historial de busquedas
- Guardado de candidatos favoritos
- Exportacion de resultados (PDF/CSV)
- Busquedas guardadas/automatizadas
- Dashboard con metricas
- Multi-idioma
- App movil

---

## 9. Metricas de Exito

| Metrica | Objetivo | Medicion |
|---------|----------|----------|
| Tiempo de respuesta | < 10 segundos por busqueda | Monitoreo de API (health endpoint) |
| Tasa de error | < 5% de busquedas fallidas | Logs de servidor |
| Perfiles retornados | 5-10 por busqueda | Promedio de `total` en respuestas |
| Score promedio | 40-60 (distribucion normal) | Analisis de respuestas |
| Uptime | > 99% | Monitoring Netlify/Railway |
| Cobertura de tests | > 80% (objetivo futuro) | Karma + coverage reports |

---

## 10. Siguiente Fase

**Recomendacion:** Pasar a DEFINIR con **NXT PM** para crear el PRD completo, user stories con acceptance criteria, priorizacion MoSCoW y roadmap de producto.

**Prioridad:** P1 - El producto es funcional pero necesita planificacion formal para evolucionar de prototipo a producto viable.

**Nivel BMAD:** 2 (Estandar) - Las mejoras incrementales son de 1-8 horas cada una.

---

*NXT Analyst - Datos, No Suposiciones*
