# 🧪 Guía de Pruebas Manuales

Este documento describe los casos de prueba manuales para verificar el correcto funcionamiento de la aplicación LinkedIn Scraping.

## 📋 Pre-requisitos

- Servidor Angular corriendo en `http://localhost:4200`
- DevTools del navegador abierto (F12)
- (Opcional) Servidor proxy corriendo en `http://localhost:3000`

## ✅ Checklist de Calidad

Antes de considerar la aplicación como completa, verificar:

- [ ] Compila y arranca con `ng serve` sin errores
- [ ] Form reactivo con validaciones y estados UI (loading/error)
- [ ] POST correcto y mapeo a tabla (1 o N resultados)
- [ ] Accesibilidad básica (labels, aria-live, focus)
- [ ] Estilo Tailwind moderno (card centrada, rounded-2xl, sombras)
- [ ] URL centralizada en environment; proxy Express documentado/activo si CORS
- [ ] Comentarios inline por línea en todos los archivos nuevos
- [ ] README con pasos claros

## 🧪 Casos de Prueba

### 1. Validación: Campos Vacíos

**Objetivo:** Verificar que el formulario valida campos requeridos.

**Pasos:**
1. Abrir la aplicación en el navegador
2. No ingresar ningún dato en los campos
3. Click en el botón "Obtener Datos"

**Resultado esperado:**
- ✅ El botón debe estar deshabilitado (opacidad reducida)
- ✅ Al hacer focus en los campos y luego salir, deben aparecer mensajes de error en rojo
- ✅ Mensajes: "El perfil es requerido y no puede estar vacío" y "El lugar es requerido y no puede estar vacío"

**Estado:** ☐ Pasó / ☐ Falló

---

### 2. Validación: Solo Espacios en Blanco

**Objetivo:** Verificar que el validador personalizado rechaza espacios en blanco.

**Pasos:**
1. Ingresar solo espacios en el campo "Perfil o Puesto"
2. Ingresar solo espacios en el campo "Lugar"
3. Click en el botón "Obtener Datos"

**Resultado esperado:**
- ✅ Los campos deben mostrar error de validación
- ✅ El botón debe estar deshabilitado
- ✅ No se debe realizar ninguna petición HTTP

**Estado:** ☐ Pasó / ☐ Falló

---

### 3. Estado de Carga (Loading)

**Objetivo:** Verificar que se muestra el spinner durante la petición.

**Pasos:**
1. Ingresar valores válidos:
   - Perfil: `Desarrollador Frontend`
   - Lugar: `Madrid, España`
2. Click en el botón "Obtener Datos"
3. Observar el estado del botón inmediatamente

**Resultado esperado:**
- ✅ El botón debe mostrar un spinner animado
- ✅ El texto del botón debe cambiar a "Buscando..."
- ✅ El botón debe estar deshabilitado durante la carga
- ✅ El botón "Limpiar" también debe estar deshabilitado

**Estado:** ☐ Pasó / ☐ Falló

---

### 4. Búsqueda Exitosa

**Objetivo:** Verificar que los resultados se muestran correctamente en la tabla.

**Pasos:**
1. Ingresar valores válidos:
   - Perfil: `Desarrollador Frontend`
   - Lugar: `Madrid, España`
2. Click en el botón "Obtener Datos"
3. Esperar respuesta del webhook

**Resultado esperado:**
- ✅ El spinner desaparece
- ✅ Aparece una tabla con el título "Resultados (N)" donde N es el número de resultados
- ✅ La tabla tiene 3 columnas: Nombre, Lugar, LinkedIn
- ✅ Los enlaces de LinkedIn tienen el icono de enlace externo
- ✅ Al hacer click en un enlace, se abre en una nueva pestaña
- ✅ El atributo `rel="noopener noreferrer"` está presente en los enlaces (verificar en DevTools)

**Verificación en DevTools (Network):**
- Request URL: `https://devwebhook.personalizzimo.com/webhook/...` (o proxy)
- Request Method: `POST`
- Request Body: `{"perfil":"Desarrollador Frontend","lugar":"Madrid, España"}`
- Status Code: `200 OK`
- Response: Array de objetos con campos `respuesta-nombre`, `respuesta-lugar`, `respuesta-urllinkedin`

**Estado:** ☐ Pasó / ☐ Falló

---

### 5. Sin Resultados

**Objetivo:** Verificar el mensaje cuando no hay resultados.

**Pasos:**
1. Ingresar valores que no devuelvan resultados (si es posible simular)
2. Click en el botón "Obtener Datos"

**Resultado esperado:**
- ✅ Aparece un mensaje amarillo con icono de información
- ✅ Título: "Sin resultados"
- ✅ Mensaje: "No se encontraron perfiles con los criterios especificados."
- ✅ No se muestra ninguna tabla

**Estado:** ☐ Pasó / ☐ Falló

---

### 6. Error de Red (CORS)

**Objetivo:** Verificar el manejo de errores de CORS.

**Pasos:**
1. Asegurar que NO esté corriendo el servidor proxy
2. Verificar que `environment.ts` apunte al webhook directo (no proxy)
3. Realizar una búsqueda

**Resultado esperado:**
- ✅ Aparece una alerta roja con borde izquierdo
- ✅ Icono de error (círculo con X)
- ✅ Título: "Error en la búsqueda"
- ✅ Mensaje: "No se pudo conectar con el servidor. Verifica tu conexión o configuración CORS."
- ✅ El mensaje tiene `role="alert"` y `aria-live="assertive"` (verificar en DevTools)

**Verificación en DevTools (Console):**
- Error de CORS visible en la consola
- Log del interceptor: `[HTTP] ✗ POST https://...`

**Estado:** ☐ Pasó / ☐ Falló

---

### 7. Proxy Express Funcional

**Objetivo:** Verificar que el proxy resuelve el problema de CORS.

**Pasos:**
1. Iniciar el servidor proxy: `npm run server:start`
2. Cambiar `environment.ts`:
   ```typescript
   N8N_WEBHOOK_URL: 'http://localhost:3000/api/linkedin'
   ```
3. Reiniciar Angular (hot reload debería detectarlo)
4. Realizar una búsqueda

**Resultado esperado:**
- ✅ La búsqueda se completa sin errores de CORS
- ✅ Los resultados se muestran en la tabla
- ✅ En DevTools Network: Request URL es `http://localhost:3000/api/linkedin`
- ✅ En la consola del servidor proxy: logs de petición y respuesta

**Verificación en Consola del Servidor:**
```
[PROXY] Petición recibida: { body: { perfil: '...', lugar: '...' }, timestamp: '...' }
[PROXY] Respuesta del webhook: { status: 200, data: 'Array(N)' }
```

**Estado:** ☐ Pasó / ☐ Falló

---

### 8. Error 404 - Webhook No Encontrado

**Objetivo:** Verificar el manejo de errores 404.

**Pasos:**
1. Cambiar temporalmente `environment.ts`:
   ```typescript
   N8N_WEBHOOK_URL: 'https://httpstat.us/404'
   ```
2. Realizar una búsqueda

**Resultado esperado:**
- ✅ Aparece alerta roja de error
- ✅ Mensaje: "Endpoint no encontrado. Verifica la URL del webhook."

**Estado:** ☐ Pasó / ☐ Falló

---

### 9. Error 500 - Error del Servidor

**Objetivo:** Verificar el manejo de errores 500.

**Pasos:**
1. Cambiar temporalmente `environment.ts`:
   ```typescript
   N8N_WEBHOOK_URL: 'https://httpstat.us/500'
   ```
2. Realizar una búsqueda

**Resultado esperado:**
- ✅ Aparece alerta roja de error
- ✅ Mensaje: "Error interno del servidor. Intenta nuevamente más tarde."

**Estado:** ☐ Pasó / ☐ Falló

---

### 10. Timeout (15 segundos)

**Objetivo:** Verificar que el interceptor aplica timeout correctamente.

**Nota:** Este test requiere un endpoint que tarde más de 15 segundos en responder.

**Pasos:**
1. (Opcional) Reducir el timeout en `http-timeout.interceptor.ts` a 2000ms (2 segundos)
2. Cambiar temporalmente `environment.ts`:
   ```typescript
   N8N_WEBHOOK_URL: 'https://httpstat.us/200?sleep=5000' // Simula 5s de espera
   ```
3. Realizar una búsqueda

**Resultado esperado:**
- ✅ Después de ~2 segundos (o 15s si no modificaste el timeout), aparece error
- ✅ Mensaje de error relacionado con timeout
- ✅ En consola del navegador: log del error de timeout

**Estado:** ☐ Pasó / ☐ Falló

---

### 11. Botón "Limpiar"

**Objetivo:** Verificar que el botón de limpiar resetea el formulario.

**Pasos:**
1. Ingresar datos en ambos campos
2. (Opcional) Realizar una búsqueda exitosa
3. Click en el botón "Limpiar"

**Resultado esperado:**
- ✅ Ambos campos se vacían
- ✅ Los resultados de la tabla desaparecen
- ✅ Los mensajes de error desaparecen
- ✅ El formulario vuelve a su estado inicial

**Estado:** ☐ Pasó / ☐ Falló

---

### 12. Accesibilidad: Navegación por Teclado

**Objetivo:** Verificar la accesibilidad mediante teclado.

**Pasos:**
1. Refrescar la página
2. Usar solo el teclado para navegar:
   - `Tab` para moverse entre elementos
   - `Enter` para enviar el formulario
   - `Tab` para llegar a los enlaces de la tabla

**Resultado esperado:**
- ✅ Los campos de input tienen focus visible (anillo azul)
- ✅ Los botones tienen focus visible
- ✅ Los enlaces de LinkedIn tienen focus visible
- ✅ Se puede enviar el formulario con `Enter` cuando está en un campo
- ✅ Los mensajes de error se anuncian correctamente (verificar con screen reader si es posible)

**Estado:** ☐ Pasó / ☐ Falló

---

### 13. Responsive: Móvil

**Objetivo:** Verificar que la aplicación es responsive.

**Pasos:**
1. Abrir DevTools (F12)
2. Activar modo responsive (Ctrl+Shift+M o Cmd+Shift+M)
3. Probar con diferentes tamaños:
   - iPhone SE (375x667)
   - iPad (768x1024)
   - Desktop (1920x1080)

**Resultado esperado:**
- ✅ En móvil (< 640px):
  - Los campos están apilados verticalmente
  - Los botones están apilados verticalmente
  - La tabla tiene scroll horizontal si es necesario
- ✅ En tablet (640px - 1024px):
  - Los campos están en 2 columnas
  - Los botones están en fila
- ✅ En desktop (> 1024px):
  - Diseño completo con espaciado generoso

**Estado:** ☐ Pasó / ☐ Falló

---

### 14. Interceptor: Logging en Consola

**Objetivo:** Verificar que el interceptor logguea correctamente.

**Pasos:**
1. Abrir la consola del navegador (F12 > Console)
2. Realizar una búsqueda exitosa

**Resultado esperado:**
- ✅ Aparece log de petición: `[HTTP] → POST https://...`
- ✅ El log incluye el body y headers
- ✅ Si hay error, aparece: `[HTTP] ✗ POST https://...` con detalles

**Estado:** ☐ Pasó / ☐ Falló

---

### 15. Normalización de Respuesta

**Objetivo:** Verificar que el servicio normaliza respuestas a array.

**Nota:** Este test requiere que el webhook devuelva un objeto individual (no array).

**Pasos:**
1. (Si es posible) Configurar el webhook para devolver un objeto individual
2. Realizar una búsqueda

**Resultado esperado:**
- ✅ La tabla se renderiza correctamente con 1 fila
- ✅ En la consola, verificar que el servicio convirtió el objeto a array

**Estado:** ☐ Pasó / ☐ Falló

---

## 📊 Resumen de Resultados

Total de tests: **15**

- ✅ Pasaron: ____
- ❌ Fallaron: ____
- ⏭️ Omitidos: ____

## 🐛 Bugs Encontrados

| # | Descripción | Severidad | Estado |
|---|-------------|-----------|--------|
| 1 |             |           |        |
| 2 |             |           |        |

## 💡 Mejoras Sugeridas

1. 
2. 
3. 

---

**Fecha de prueba:** _______________

**Tester:** _______________

**Navegador:** _______________ (versión: ___)

**SO:** _______________

