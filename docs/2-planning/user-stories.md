# User Stories: LinkedIn Scraping + IA Comparativa

> **Generado por:** NXT PM v3.8.0
> **Fecha:** 2026-04-05
> **Priorizacion:** MoSCoW

---

## Priorizacion MoSCoW

| Prioridad | Stories | Porcentaje |
|-----------|---------|------------|
| **Must** | US-001, US-002, US-003 | 25% (ya implementadas) |
| **Should** | US-004, US-005, US-006, US-007 | 33% |
| **Could** | US-008, US-009, US-010, US-011 | 33% |
| **Won't (V1)** | US-012 | 9% |

---

## Must Have (Implementadas)

### US-001: Buscar Perfiles por Puesto y Ubicacion

**Como** reclutador
**Quiero** buscar perfiles de LinkedIn ingresando un puesto y una ubicacion
**Para** encontrar candidatos relevantes sin navegar LinkedIn manualmente

#### Criterios de Aceptacion
- [x] Dado que estoy en la pagina principal, cuando veo el formulario, entonces hay campos "Puesto Deseado" y "Lugar" con validacion required
- [x] Dado que ingreso datos validos y presiono "Buscar y Analizar", cuando el sistema procesa, entonces veo un spinner con "Analizando con IA..."
- [x] Dado que la busqueda tiene resultados, cuando se muestran, entonces veo cards con nombre, ubicacion y link a LinkedIn
- [x] Dado que dejo un campo vacio e intento enviar, cuando valido, entonces veo mensaje "El perfil/lugar es requerido y no puede estar vacio"

#### Definicion de Done
- [x] Codigo implementado y funcionando
- [x] Validacion de formulario con ReactiveFormsModule
- [x] Sanitizacion de inputs en backend
- [x] Manejo de estados (idle, loading, success, empty, error)

#### Notas Tecnicas
- Componente: `SearchFormComponent`
- Servicio: `LinkedinService.search()`
- Endpoint: `POST /api/linkedin`
- Estimacion: Completado
- Sprint: 1 (completado)

---

### US-002: Ver Perfil Ideal Generado por IA

**Como** reclutador
**Quiero** ver un perfil ideal generado automaticamente para el puesto que busco
**Para** tener un benchmark claro de que buscar en los candidatos

#### Criterios de Aceptacion
- [x] Dado que la busqueda fue exitosa, cuando veo los resultados, entonces hay una card "Perfil Ideal" con titulo, experiencia, habilidades y herramientas
- [x] Dado que OpenAI falla, cuando se muestran resultados, entonces los perfiles se muestran sin la seccion de perfil ideal (fallback graceful)
- [x] Dado que veo el perfil ideal, cuando reviso las habilidades, entonces se muestran como tags individuales

#### Definicion de Done
- [x] Generacion via GPT-4o-mini implementada
- [x] Ejecucion en paralelo con SerpAPI
- [x] UI con card destacada (borde accent)

#### Notas Tecnicas
- Funcion: `generateIdealProfile()` en server.js
- Modelo: gpt-4o-mini, temperature 0.2, max_tokens 300
- Estimacion: Completado

---

### US-003: Ver Score y Analisis Comparativo por Candidato

**Como** reclutador
**Quiero** ver un score de compatibilidad y criterios de evaluacion por cada candidato
**Para** priorizar a quien contactar primero basandome en datos objetivos

#### Criterios de Aceptacion
- [x] Dado que hay resultados con analisis, cuando veo un candidato, entonces tiene un score circular (0-100) con color segun rango
- [x] Dado que el score es >= 70, cuando lo veo, entonces es verde con label "Alto"
- [x] Dado que el score es 40-69, cuando lo veo, entonces es amarillo con label "Medio"
- [x] Dado que el score es < 40, cuando lo veo, entonces es rojo con label "Bajo"
- [x] Dado que hay criterios evaluados, cuando veo el detalle, entonces hay listas "Se detecta" (verde) y "No confirmado" (amarillo)
- [x] Dado que hay resultados, cuando se muestran, entonces estan ordenados por score descendente

#### Definicion de Done
- [x] Comparativa via GPT-4o-mini implementada
- [x] Score circular SVG responsive
- [x] Colores y labels por rango
- [x] Ordenamiento por score

#### Notas Tecnicas
- Funcion: `compareCandidate()` en server.js
- Metodos UI: `getScoreColor()`, `getScoreLabel()`
- Estimacion: Completado

---

## Should Have (Proxima Iteracion)

### US-004: Registrarme e Iniciar Sesion

**Como** reclutador
**Quiero** crear una cuenta y autenticarme
**Para** guardar mis busquedas y tener una experiencia personalizada

#### Criterios de Aceptacion
- [ ] Dado que no tengo cuenta, cuando accedo a la pagina de registro, entonces puedo registrarme con email y password
- [ ] Dado que tengo cuenta, cuando ingreso mis credenciales, entonces inicio sesion y veo mi nombre en el header
- [ ] Dado que estoy autenticado, cuando cierro el navegador y vuelvo, entonces mi sesion persiste (JWT)
- [ ] Dado que no estoy autenticado, cuando intento acceder a features protegidas, entonces soy redirigido al login

#### Definicion de Done
- [ ] Backend: endpoint de registro, login, middleware JWT
- [ ] Frontend: componentes de login/registro, guards de ruta
- [ ] Tests unitarios para auth service
- [ ] Documentacion de endpoints de auth

#### Notas Tecnicas
- Dependencias nuevas: bcrypt, jsonwebtoken (backend), base de datos
- Requiere: Base de datos (PostgreSQL o MongoDB)
- Estimacion: 8 story points
- Sprint: 2

---

### US-005: Ver Historial de Busquedas

**Como** reclutador autenticado
**Quiero** ver mis busquedas anteriores con sus resultados
**Para** revisar candidatos encontrados sin repetir busquedas

#### Criterios de Aceptacion
- [ ] Dado que hago una busqueda, cuando obtengo resultados, entonces la busqueda se guarda automaticamente en mi historial
- [ ] Dado que accedo al historial, cuando hay busquedas previas, entonces veo una lista con fecha, puesto, ubicacion y cantidad de resultados
- [ ] Dado que selecciono una busqueda del historial, cuando la abro, entonces veo los resultados originales con scores
- [ ] Dado que quiero limpiar el historial, cuando presiono eliminar en una busqueda, entonces se borra con confirmacion

#### Definicion de Done
- [ ] Modelo de datos para busquedas en DB
- [ ] Endpoint CRUD de historial
- [ ] Vista de historial en frontend
- [ ] Tests de integracion

#### Notas Tecnicas
- Dependencia: US-004 (autenticacion)
- Requiere: Base de datos
- Estimacion: 5 story points
- Sprint: 3

---

### US-006: Guardar Candidatos Favoritos

**Como** reclutador autenticado
**Quiero** marcar candidatos como favoritos
**Para** crear un shortlist rapido de los mejores candidatos

#### Criterios de Aceptacion
- [ ] Dado que veo un candidato en resultados, cuando presiono el icono de favorito, entonces se guarda en mi lista
- [ ] Dado que accedo a mis favoritos, cuando hay candidatos guardados, entonces veo sus datos con el score original
- [ ] Dado que quiero agregar una nota, cuando edito un favorito, entonces puedo escribir una nota personal
- [ ] Dado que quiero eliminar un favorito, cuando presiono eliminar, entonces se remueve con confirmacion

#### Definicion de Done
- [ ] Modelo de datos para favoritos en DB
- [ ] Endpoints CRUD de favoritos
- [ ] Componente de lista de favoritos
- [ ] Icono de favorito en cards de resultados

#### Notas Tecnicas
- Dependencia: US-004 (autenticacion)
- Estimacion: 5 story points
- Sprint: 3

---

### US-007: Implementar Suite de Tests

**Como** desarrollador
**Quiero** tener tests automatizados para componentes y servicios
**Para** evitar regresiones al agregar nuevas features

#### Criterios de Aceptacion
- [ ] Dado que ejecuto `ng test`, cuando los tests corren, entonces pasan todos sin errores
- [ ] Dado que el servicio LinkedIn hace una busqueda, cuando lo testo con mock, entonces el flujo completo funciona
- [ ] Dado que el SearchFormComponent se renderiza, cuando verifico estados, entonces idle/loading/success/error funcionan
- [ ] Dado que verifico cobertura, cuando ejecuto coverage, entonces es > 80% en servicios y > 60% en componentes

#### Definicion de Done
- [ ] Tests unitarios para LinkedinService
- [ ] Tests unitarios para SearchFormComponent
- [ ] Tests unitarios para ThemeService
- [ ] Tests para httpTimeoutInterceptor
- [ ] Reporte de cobertura configurado

#### Notas Tecnicas
- Framework: Karma + Jasmine (ya configurado)
- Estimacion: 5 story points
- Sprint: 2

---

## Could Have (Mejoras Futuras)

### US-008: Exportar Resultados a PDF

**Como** reclutador
**Quiero** exportar los resultados de una busqueda a PDF
**Para** compartir el shortlist con clientes o hiring managers

#### Criterios de Aceptacion
- [ ] Dado que tengo resultados, cuando presiono "Exportar PDF", entonces se descarga un PDF con la tabla de candidatos
- [ ] Dado que el PDF se genera, cuando lo abro, entonces incluye perfil ideal, candidatos con scores y disclaimer
- [ ] Dado que exporto, cuando reviso el PDF, entonces tiene formato profesional con el branding Forest

#### Definicion de Done
- [ ] Libreria de generacion PDF integrada
- [ ] Template de PDF con branding
- [ ] Boton de exportar en UI

#### Notas Tecnicas
- Opciones: jsPDF, pdfmake, o Puppeteer (server-side)
- Estimacion: 3 story points
- Sprint: 4

---

### US-009: Exportar Resultados a CSV

**Como** reclutador
**Quiero** exportar los resultados a CSV
**Para** importarlos en Excel o Google Sheets para analisis adicional

#### Criterios de Aceptacion
- [ ] Dado que tengo resultados, cuando presiono "Exportar CSV", entonces se descarga un archivo .csv
- [ ] Dado que abro el CSV en Excel, cuando reviso los datos, entonces estan las columnas: nombre, ubicacion, url, score, cumple, no_cumple, resumen

#### Definicion de Done
- [ ] Funcion de generacion CSV en frontend
- [ ] Boton de exportar en UI

#### Notas Tecnicas
- Sin dependencias externas (generacion client-side)
- Estimacion: 2 story points
- Sprint: 4

---

### US-010: Filtros Avanzados de Busqueda

**Como** reclutador
**Quiero** agregar filtros opcionales a mi busqueda (industria, experiencia, skills)
**Para** obtener resultados mas relevantes

#### Criterios de Aceptacion
- [ ] Dado que veo el formulario, cuando expando "Filtros Avanzados", entonces veo campos opcionales de industria, experiencia y skills
- [ ] Dado que agrego filtros, cuando busco, entonces los resultados son mas especificos
- [ ] Dado que no uso filtros, cuando busco, entonces funciona igual que antes (retrocompatible)

#### Definicion de Done
- [ ] Campos opcionales en formulario
- [ ] Integracion de filtros en query SerpAPI
- [ ] Ajuste del prompt de IA para incluir filtros

#### Notas Tecnicas
- Estimacion: 5 story points
- Sprint: 5

---

### US-011: Modo Dark/Light Persistente

**Como** usuario
**Quiero** que mi preferencia de tema se mantenga entre sesiones
**Para** no tener que cambiar el tema cada vez que entro

#### Criterios de Aceptacion
- [x] Dado que cambio el tema a dark, cuando cierro y abro el navegador, entonces el tema sigue siendo dark
- [x] Dado que no he elegido tema, cuando entro por primera vez, entonces se usa la preferencia del sistema operativo
- [ ] Dado que hay un toggle visible, cuando lo presiono, entonces el tema cambia con animacion suave

#### Definicion de Done
- [x] ThemeService con localStorage
- [x] Deteccion de preferencia del OS
- [ ] Toggle visible en header/navbar (componente existe pero no se confirma su uso en app.component)

#### Notas Tecnicas
- Parcialmente implementado (servicio listo, falta verificar integracion del toggle)
- Estimacion: 1 story point
- Sprint: 2

---

## Won't Have (V1)

### US-012: Integracion con ATS

**Como** agencia de reclutamiento
**Quiero** enviar candidatos seleccionados directamente a mi ATS (Greenhouse, Lever)
**Para** no duplicar datos entre herramientas

#### Criterios de Aceptacion
- [ ] Dado que tengo un ATS configurado, cuando selecciono un candidato, entonces puedo enviarlo como applicant al ATS
- [ ] Dado que el candidato se envio, cuando reviso el ATS, entonces aparece con score y notas

#### Notas Tecnicas
- Requiere: OAuth con cada ATS, mapeo de campos, plan enterprise
- Estimacion: 13+ story points
- Sprint: Futuro (V2+)

---

*NXT PM - De la Vision al Backlog, del Backlog al Valor*
