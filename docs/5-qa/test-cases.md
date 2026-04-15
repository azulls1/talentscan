# Test Cases: LinkedIn Scraping Web App

> **Fecha:** 2026-04-05
> **Version:** 3.1.0

---

## TC-001: Happy Path - Busqueda exitosa con resultados y analisis IA

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P1 |
| Tipo | Funcional / E2E |

### Descripcion
Verificar que una busqueda con perfil y lugar validos retorna perfiles de LinkedIn con scoring de IA.

### Precondiciones
- Servidor corriendo en localhost:3000
- Frontend corriendo en localhost:4200
- SERPAPI_KEY y OPENAI_API_KEY configuradas y validas

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Abrir la app en el navegador | Se muestra el formulario con campos "Puesto Deseado" y "Lugar" |
| 2 | Escribir "Desarrollador Frontend" en Puesto Deseado | Campo acepta texto |
| 3 | Escribir "Mexico" en Lugar | Campo acepta texto |
| 4 | Click en "Buscar y Analizar" | Boton cambia a "Analizando con IA..." con spinner |
| 5 | Esperar respuesta (max 25s) | Se muestra card de "Perfil Ideal" con titulo, experiencia, habilidades, herramientas |
| 6 | Verificar lista de candidatos | Se muestran cards con nombre, lugar, URL de LinkedIn, score circular (0-100), cumple/no_cumple |
| 7 | Verificar ordenamiento | Candidatos ordenados por score descendente |
| 8 | Verificar disclaimer | Se muestra disclaimer al final sobre analisis superficial |

### Estado
- [ ] Pendiente

---

## TC-002: Happy Path - API response structure

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P1 |
| Tipo | Integration (API) |

### Descripcion
Verificar que `POST /api/linkedin` retorna la estructura correcta.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Enviar POST a `/api/linkedin` con `{"perfil":"ingeniero","lugar":"Madrid"}` | Status 200 |
| 2 | Verificar campo `success` | `true` |
| 3 | Verificar campo `profiles` | Array de objetos con: nombre, lugar, url, snippet, score, cumple, no_cumple, resumen |
| 4 | Verificar campo `total` | Numero >= 0 |
| 5 | Verificar campo `analysis.perfilIdeal` | Objeto con: titulo, experiencia, habilidades (array), herramientas (array), descripcion |
| 6 | Verificar `analysis.disclaimer` | String no vacio |

### Estado
- [ ] Pendiente

---

## TC-003: Bad Path - Campos vacios

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | Funcional (Frontend + Backend) |

### Descripcion
Verificar validacion cuando los campos estan vacios.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Dejar ambos campos vacios y hacer click en "Buscar y Analizar" | Boton permanece deshabilitado (`[disabled]="searchForm.invalid"`) |
| 2 | Se muestran mensajes de validacion | "El perfil es requerido y no puede estar vacio" y "El lugar es requerido y no puede estar vacio" |
| 3 | Enviar POST directo a API con `{"perfil":"","lugar":""}` | Status 400, code `MISSING_PERFIL` |
| 4 | Enviar POST con `{"perfil":"dev","lugar":""}` | Status 400, code `MISSING_LUGAR` |
| 5 | Enviar POST con body vacio `{}` | Status 400, code `MISSING_PERFIL` |

### Estado
- [ ] Pendiente

---

## TC-004: Bad Path - Solo espacios en blanco

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | Funcional |

### Descripcion
Verificar que inputs con solo espacios en blanco son rechazados.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Escribir "   " (solo espacios) en Puesto Deseado | Validador `noWhitespaceValidator` marca campo invalido |
| 2 | Intentar submit | Boton deshabilitado, form no se envia |
| 3 | Enviar POST a API con `{"perfil":"   ","lugar":"  "}` | Status 400, code `MISSING_PERFIL` (server-side trim + check) |

### Estado
- [ ] Pendiente

---

## TC-005: Bad Path - Input demasiado largo (>100 chars)

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P3 |
| Tipo | Funcional (Backend) |

### Descripcion
Verificar que inputs de mas de 100 caracteres son rechazados por el backend.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Enviar POST con perfil de 101 caracteres | Status 400, code `INPUT_TOO_LONG`, error "Maximo 100 caracteres" |
| 2 | Enviar POST con lugar de 101 caracteres | Status 400, code `INPUT_TOO_LONG` |

### Nota
El frontend NO tiene validacion de maxlength. Ver BUG-001.

### Estado
- [ ] Pendiente

---

## TC-006: Bad Path - Input con XSS / caracteres peligrosos

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | Seguridad |

### Descripcion
Verificar que inputs con scripts o HTML peligroso son rechazados.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Enviar POST con perfil `<script>alert(1)</script>` | Status 400, code `DANGEROUS_INPUT` |
| 2 | Enviar POST con perfil `javascript:void(0)` | Status 400, code `DANGEROUS_INPUT` |
| 3 | Enviar POST con perfil `<img onerror=alert(1)>` | Status 400, code `DANGEROUS_INPUT` |

### Estado
- [ ] Pendiente

---

## TC-007: Bad Path - Error de SerpAPI (401 - Auth Error)

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | Integration |

### Descripcion
Verificar manejo de error cuando la API key de SerpAPI es invalida.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Configurar SERPAPI_KEY invalida y reiniciar servidor | Servidor inicia normalmente |
| 2 | Enviar busqueda valida | Status 401, code `SERPAPI_AUTH_ERROR`, error "API key de SerpAPI invalida" |
| 3 | En el frontend | Se muestra alerta tipo "danger" con mensaje de error |

### Estado
- [ ] Pendiente

---

## TC-008: Bad Path - Error de SerpAPI (429 - Rate Limit)

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | Integration |

### Descripcion
Verificar manejo cuando SerpAPI retorna 429.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Simular/mock respuesta 429 de SerpAPI | Status 429, code `SERPAPI_RATE_LIMIT` |
| 2 | En el frontend | Se muestra alerta tipo "warning" con mensaje |

### Estado
- [ ] Pendiente

---

## TC-009: Bad Path - Error de OpenAI

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | Integration |

### Descripcion
Verificar que si OpenAI falla, la busqueda aun retorna resultados (sin analisis).

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Simular fallo de `generateIdealProfile` | `perfilIdeal` es null (`.catch(() => null)` en Promise.all) |
| 2 | Verificar respuesta | Profiles se retornan sin score, analysis es null |
| 3 | Verificar que `compareCandidate` no se ejecuta si `perfilIdeal` es null | No hay error, comparisons es null |

### Estado
- [ ] Pendiente

---

## TC-010: Bad Path - Timeout (25 segundos)

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | Funcional |

### Descripcion
Verificar manejo de timeout cuando la respuesta tarda mas de 25s.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Simular latencia > 25s en SerpAPI | AbortController cancela la peticion |
| 2 | Verificar respuesta | Status 504, code `TIMEOUT`, error "Timeout. Intenta de nuevo." |
| 3 | En el frontend | Alerta tipo "warning", boton "Reintentar" visible |

### Estado
- [ ] Pendiente

---

## TC-011: Bad Path - Rate Limit del servidor Express (50 req / 15 min)

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | Funcional |

### Descripcion
Verificar que el rate limiter bloquea despues de 50 peticiones.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Enviar 51 peticiones POST en menos de 15 minutos | Las primeras 50 responden normalmente |
| 2 | La peticion 51 | Status 429, code `RATE_LIMIT`, error "Demasiadas busquedas. Espera 15 minutos." |
| 3 | En el frontend | Alerta tipo "warning" |

### Estado
- [ ] Pendiente

---

## TC-012: Bad Path - Error CORS (origen no permitido)

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | Seguridad |

### Descripcion
Verificar que peticiones desde origenes no autorizados son bloqueadas.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Enviar peticion desde `http://malicious-site.com` | Status 403, code `CORS_ERROR`, error "Acceso CORS denegado" |
| 2 | Enviar peticion desde `http://localhost:4200` | Peticion aceptada normalmente |
| 3 | Enviar peticion sin header Origin en development | Peticion aceptada (development mode) |

### Estado
- [ ] Pendiente

---

## TC-013: Bad Path - Sin resultados de LinkedIn

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | Funcional |

### Descripcion
Verificar el estado "empty" cuando SerpAPI no retorna perfiles de LinkedIn.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Buscar algo que no existe en LinkedIn, ej: "xyzabc123" en "zzznoexiste" | API retorna `profiles: [], total: 0` |
| 2 | En el frontend | Estado cambia a `empty`, se muestra alerta "Sin resultados" |
| 3 | Verificar que analysis aun puede tener perfilIdeal | Si OpenAI funciono, analysis tiene perfilIdeal |

### Estado
- [ ] Pendiente

---

## TC-014: Bad Path - Endpoint no encontrado (404)

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P3 |
| Tipo | Funcional |

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | GET `/api/nonexistent` | Status 404, code `NOT_FOUND` |
| 2 | POST `/api/nonexistent` | Status 404, code `NOT_FOUND` |

### Estado
- [ ] Pendiente

---

## TC-015: Edge Case - Caracteres especiales en perfil/lugar

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P3 |
| Tipo | Funcional |

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Buscar perfil con acentos: "Ingeniero Mecanico" en "Ciudad de Mexico" | Busqueda funciona correctamente |
| 2 | Buscar con caracteres unicode: "Entwickler" en "Munchen" | Busqueda funciona correctamente |
| 3 | Buscar con `&`, `+`, `=` en input | Caracteres sanitizados, busqueda funciona |

### Estado
- [ ] Pendiente

---

## TC-016: Edge Case - OpenAI retorna JSON malformado

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P3 |
| Tipo | Integration |

### Descripcion
Verificar que si OpenAI retorna JSON invalido, el sistema no crashea.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Mock OpenAI para retornar texto no-JSON | `generateIdealProfile` lanza JSON.parse error |
| 2 | Gracias a `.catch(() => null)`, perfilIdeal es null | Respuesta incluye profiles sin analysis |
| 3 | Si `compareCandidate` recibe JSON invalido | Error capturado, comparisons es null, profiles se retornan sin scores |

### Estado
- [ ] Pendiente

---

## TC-017: Edge Case - Retry desde estado de error

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P3 |
| Tipo | Funcional (Frontend) |

### Descripcion
Verificar que el boton "Reintentar" funciona tras un error retryable.

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Provocar un error TIMEOUT | Se muestra error con boton "Reintentar" |
| 2 | Click en "Reintentar" | Se reenvia la busqueda, estado cambia a `loading` |
| 3 | Si la busqueda funciona ahora | Resultados se muestran normalmente |

### Nota
BUG: El metodo `retry()` llama `onSubmit()` pero el form fue reseteado en el handler de `next`. Si hubo un error previo, el form esta vacio. Ver BUG-002.

### Estado
- [ ] Pendiente

---

## TC-018: Health Check Endpoint

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P3 |
| Tipo | Funcional |

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | GET `/health` | Status 200 |
| 2 | Verificar body | `{ status: "ok", environment: "development", uptime: <number>, version: "3.1.0" }` |

### Estado
- [ ] Pendiente

---

## TC-019: Frontend - Boton deshabilitado durante carga

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P2 |
| Tipo | UI/UX |

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Submit una busqueda valida | Boton se deshabilita y muestra "Analizando con IA..." con spinner |
| 2 | Intentar hacer click de nuevo | Boton no responde (disabled) |
| 3 | Cuando respuesta llega | Boton vuelve a "Buscar y Analizar" |

### Estado
- [ ] Pendiente

---

## TC-020: Frontend - Score color coding

### Informacion
| Campo | Valor |
|-------|-------|
| Prioridad | P3 |
| Tipo | UI/UX |

### Pasos
| # | Accion | Resultado Esperado |
|---|--------|--------------------|
| 1 | Candidato con score >= 70 | Color verde, label "Alto" |
| 2 | Candidato con score 40-69 | Color amarillo, label "Medio" |
| 3 | Candidato con score < 40 | Color rojo, label "Bajo" |
| 4 | Candidato con score null | Color gris, label "Sin datos" |

### Estado
- [ ] Pendiente

---

# Bug Reports

---

## BUG-001: Frontend no valida maxlength de inputs

### Informacion
| Campo | Valor |
|-------|-------|
| Severidad | Medio |
| Prioridad | P3 |
| Componente | SearchFormComponent |
| Estado | Abierto |

### Descripcion
El backend valida que `perfil` y `lugar` tengan maximo 100 caracteres (`INPUT_TOO_LONG`), pero el frontend no tiene validador `Validators.maxLength(100)` en el FormGroup ni `maxlength` en los inputs HTML. El usuario puede escribir mas de 100 caracteres y solo recibira el error del backend.

### Pasos para Reproducir
1. Abrir la app
2. Escribir mas de 100 caracteres en el campo "Puesto Deseado"
3. Escribir cualquier valor en "Lugar"
4. Click en "Buscar y Analizar"

### Resultado Actual
La peticion se envia al backend y retorna error 400 `INPUT_TOO_LONG`. El frontend muestra un error generico.

### Resultado Esperado
El frontend deberia validar maxlength localmente y mostrar "Maximo 100 caracteres" antes de enviar la peticion.

### Ambiente
- Angular 19.2.x
- Archivo: `src/app/features/search/search-form/search-form.component.ts` linea 37-38

---

## BUG-002: Retry no funciona tras busqueda exitosa seguida de error

### Informacion
| Campo | Valor |
|-------|-------|
| Severidad | Medio |
| Prioridad | P3 |
| Componente | SearchFormComponent |
| Estado | Abierto |

### Descripcion
El metodo `retry()` valida `searchForm.valid` antes de llamar `onSubmit()`. Sin embargo, despues de una busqueda exitosa, `onSubmit()` ejecuta `this.searchForm.reset()` (linea 69). Si el siguiente intento falla, el formulario ya esta vacio, asi que `retry()` no puede reenviar porque `searchForm.invalid` es true.

### Pasos para Reproducir
1. Realizar una busqueda exitosa (happy path)
2. El formulario se resetea automaticamente
3. Simular un error en la siguiente busqueda (ej: timeout)
4. Intentar hacer click en "Reintentar"

### Resultado Actual
El boton "Reintentar" no hace nada porque el formulario esta vacio y es invalido.

### Resultado Esperado
El sistema deberia guardar los ultimos valores de busqueda y usarlos para el retry, o no resetear el formulario hasta que el usuario inicie una nueva busqueda.

### Ambiente
- `search-form.component.ts` lineas 63-79 y 101-105

---

## BUG-003: Produccion URL no configurada en environment.prod.ts

### Informacion
| Campo | Valor |
|-------|-------|
| Severidad | Alto |
| Prioridad | P1 |
| Componente | Configuracion |
| Estado | Abierto |

### Descripcion
El archivo `src/environments/environment.prod.ts` tiene una URL placeholder: `https://tu-proxy.railway.app/api/linkedin`. Si se despliega a produccion sin actualizar esta URL, la app no podra conectarse al backend.

### Pasos para Reproducir
1. Ejecutar `npm run build:prod`
2. Desplegar en Netlify
3. Intentar hacer una busqueda

### Resultado Actual
Error de conexion porque la URL del proxy es invalida.

### Resultado Esperado
La URL deberia apuntar al servidor Express desplegado real, o el proceso de build deberia fallar con un mensaje claro si la URL no esta configurada.

### Ambiente
- `src/environments/environment.prod.ts` linea 4

---

## BUG-004: AbortController timeout no limpia correctamente en todos los paths

### Informacion
| Campo | Valor |
|-------|-------|
| Severidad | Bajo |
| Prioridad | P4 |
| Componente | server.js |
| Estado | Abierto |

### Descripcion
El `clearTimeout(timeoutId)` se llama en el path de `candidates.length === 0` y al final del path exitoso, pero si `compareCandidate` lanza un error que no es AbortError, el timeout no se limpia explicitamente antes del catch. Aunque el timeout probablemente expira sin efecto despues de que la respuesta se envia, es una buena practica limpiarlo en un bloque `finally`.

### Pasos para Reproducir
1. Generar un error en `compareCandidate` que no sea AbortError
2. El timeout sigue activo en background

### Resultado Esperado
Usar un bloque `finally` para garantizar `clearTimeout(timeoutId)`.

### Ambiente
- `server/server.js` lineas 170-232

---

## BUG-005: El boton submit se deshabilita con formulario invalido pero tambien con isLoading

### Informacion
| Campo | Valor |
|-------|-------|
| Severidad | Bajo |
| Prioridad | P4 |
| Componente | search-form.component.html |
| Estado | Abierto |

### Descripcion
La condicion del boton es `[disabled]="searchForm.invalid || isLoading"`. Esto significa que el boton nunca se puede presionar si el formulario es invalido. Sin embargo, `onSubmit()` ya tiene un guard `if (this.searchForm.invalid) return;`. El problema es que con `disabled` en el boton, el formulario nunca llega a hacer submit, y `formSubmitted` nunca se pone a `true`, por lo que los mensajes de validacion no se muestran hasta que el usuario escribe y borra.

En la practica, el usuario puede hacer click y no ver ninguna retroalimentacion si los campos estan vacios. Los mensajes de error solo aparecen si se hizo click una vez (pero el boton esta deshabilitado, asi que no se ejecuta `onSubmit`).

### Resultado Esperado
Considerar no deshabilitar el boton y dejar que `onSubmit()` maneje la validacion, o cambiar la logica de `formSubmitted` para que los mensajes se muestren al tocar los campos (usar `touched` en vez de `formSubmitted`).

### Ambiente
- `search-form.component.html` linea 66
- `search-form.component.ts` linea 52
