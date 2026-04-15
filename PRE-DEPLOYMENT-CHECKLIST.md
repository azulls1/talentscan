# ✅ Checklist Pre-Deployment - SEGURIDAD

## 🔒 Verificaciones Obligatorias Antes de Publicar

### 1. ✅ Archivos de Seguridad NO incluidos en el repositorio

```bash
# Verificar que estos archivos NO aparezcan en Git
git status

# ❌ Si ves estos archivos, NO LOS COMMITEEES:
# - server/.env
# - .env
# - cualquier archivo con credenciales
```

**Acción**: Si aparecen, agrégalos a `.gitignore` INMEDIATAMENTE.

---

### 2. ✅ URL del Webhook NO está en el código frontend

**Build ya generado**: ✅ Verificado
```
✅ La URL del webhook (devwebhook.personalizzimo.com) NO aparece en el build
✅ Solo aparece "localhost:3000" (URL del proxy local)
```

**Para producción**: 
- Actualizar `src/environments/environment.prod.ts` con la URL del proxy en producción
- El webhook NUNCA debe aparecer en archivos del frontend

---

### 3. ✅ Proxy Server configurado con seguridad

**Características implementadas**:
- ✅ Rate limiting (100 peticiones / 15 minutos)
- ✅ CORS restrictivo
- ✅ Helmet para headers de seguridad
- ✅ Variables de entorno para secretos
- ✅ Validación y sanitización de inputs
- ✅ Logging completo
- ✅ Timeout de 15 segundos

---

### 4. ✅ Variables de Entorno

**En desarrollo**: ✅ Archivo `server/.env` creado (no se sube a Git)

**Para producción**: Configurar en el servidor de deployment:
```env
N8N_WEBHOOK_URL=https://devwebhook.personalizzimo.com/webhook/TU-ID
SECRET_KEY=tu-clave-secreta-aqui
ALLOWED_ORIGINS=https://tu-dominio-frontend.com
PORT=3000
NODE_ENV=production
```

---

### 5. ✅ Build de Producción

**Generado**: ✅ Completado exitosamente

**Ubicación**: `dist/linkedin-n8n/`

**Tamaño optimizado**:
- ✅ main-[hash].js: 288.51 kB (comprimido: 75.39 kB)
- ✅ polyfills-[hash].js: 34.58 kB (comprimido: 11.32 kB)
- ✅ styles-[hash].css: 32.90 kB (comprimido: 4.75 kB)
- **Total**: 355.99 kB (**91.47 kB comprimido**)

---

## 🚀 Pasos para Deployment Seguro

### Paso 1: Deployment del Proxy (PRIMERO)

**Opción recomendada: Railway.app (GRATIS)**

1. **Crear cuenta**: https://railway.app
2. **Nuevo proyecto** → Deploy from GitHub (selecciona tu repo)
3. **Root directory**: `/server`
4. **Variables de entorno** (en Railway Dashboard):
   ```
   N8N_WEBHOOK_URL=https://tu-instancia-n8n.com/webhook/TU-ID-DE-WEBHOOK-AQUI
   SECRET_KEY=tu-clave-secreta-aqui-64-caracteres-hexadecimales
   ALLOWED_ORIGINS=https://tu-dominio-frontend.netlify.app
   NODE_ENV=production
   ```
5. **Deploy** → Railway te dará una URL HTTPS
6. **Copiar URL**: Ejemplo: `https://tu-proxy.railway.app`

### Paso 2: Actualizar environment.prod.ts

```typescript
// src/environments/environment.prod.ts
export const environment = {
  production: true,
  N8N_WEBHOOK_URL: 'https://tu-proxy.railway.app/api/linkedin'  // ⚠️ CAMBIAR AQUÍ
};
```

### Paso 3: Recompilar Frontend

```bash
cd linkedin-n8n
npm run build:prod
```

### Paso 4: Deployment del Frontend

**Opción recomendada: Netlify (GRATIS)**

1. **Instalar CLI**:
   ```bash
   npm install -g netlify-cli
   ```

2. **Deploy**:
   ```bash
   cd linkedin-n8n
   netlify deploy --prod
   ```

3. **Configuración**:
   - Publish directory: `dist/linkedin-n8n/browser`
   - Build command: `npm run build:prod`

4. **Netlify te dará una URL**: `https://tu-app.netlify.app`

### Paso 5: Actualizar CORS en el Proxy

**En Railway** → Variables de entorno → Actualizar:
```
ALLOWED_ORIGINS=https://tu-app.netlify.app
```

---

## 🔐 Verificación Final

### Test de Seguridad en Producción

1. **Abrir tu app desplegada**: `https://tu-app.netlify.app`

2. **Abrir DevTools** (F12) → Pestaña **Network**

3. **Hacer una búsqueda** en el formulario

4. **Verificar la petición**:
   - ✅ La petición debe ir a: `https://tu-proxy.railway.app/api/linkedin`
   - ❌ NO debe aparecer: `devwebhook.personalizzimo.com`

5. **Verificar respuesta**:
   - ✅ Status 200 = Funcionando correctamente
   - ✅ Resultados mostrados en la tabla

### Test de CORS

1. **Abrir una consola JavaScript** en DevTools

2. **Ejecutar**:
   ```javascript
   fetch('https://tu-proxy.railway.app/api/linkedin', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ perfil: 'test', lugar: 'test' })
   })
   ```

3. **Resultado esperado**:
   - ❌ Error de CORS (correcto, está bloqueando accesos externos)
   - ✅ Solo tu dominio puede hacer peticiones

### Test de Rate Limiting

1. **Desde tu app**, hacer **101 búsquedas rápidas**

2. **Resultado esperado**:
   - ✅ Las primeras 100 funcionan
   - ❌ La 101 devuelve error "Too Many Requests"

---

## 📊 Arquitectura Final Segura

```
┌────────────────────────────────────────────┐
│  Usuario en el navegador                   │
└───────────────┬────────────────────────────┘
                │
                ↓
┌────────────────────────────────────────────┐
│  Frontend en Netlify                       │
│  https://tu-app.netlify.app                │
│  ✅ Sin secretos expuestos                 │
│  ✅ Build minificado y ofuscado            │
│  ✅ Solo conoce URL del proxy              │
└───────────────┬────────────────────────────┘
                │ HTTPS
                ↓
┌────────────────────────────────────────────┐
│  Proxy en Railway                          │
│  https://tu-proxy.railway.app              │
│  ✅ Variables en entorno (no en código)    │
│  ✅ Rate limiting activo                   │
│  ✅ CORS restrictivo                       │
│  ✅ Validación + Sanitización              │
│  ✅ Headers de seguridad (Helmet)          │
└───────────────┬────────────────────────────┘
                │ HTTPS (secreto)
                ↓
┌────────────────────────────────────────────┐
│  Webhook N8N (OCULTO)                      │
│  https://devwebhook.personalizzimo.com...  │
│  ✅ Solo el proxy lo conoce                │
│  ✅ No accesible públicamente              │
└────────────────────────────────────────────┘
```

---

## ⚠️ ADVERTENCIAS IMPORTANTES

### ❌ NO HACER NUNCA:

1. **NO commitear** archivos `.env` a Git
2. **NO hardcodear** URLs de webhook en el código
3. **NO deshabilitar** CORS o rate limiting en producción
4. **NO usar HTTP** en producción (solo HTTPS)
5. **NO exponer** la URL del webhook en el frontend
6. **NO olvidar** actualizar `ALLOWED_ORIGINS` con tu dominio real

### ✅ SIEMPRE HACER:

1. **Usar variables de entorno** para secretos
2. **Verificar el build** antes de deployar
3. **Probar en local** antes de producción
4. **Actualizar dependencias** regularmente
5. **Monitorear logs** del proxy en producción
6. **Usar HTTPS** en todos los servicios

---

## 🆘 Troubleshooting Común

### Error: "Cannot connect to proxy"
**Causa**: URL del proxy incorrecta en `environment.prod.ts`
**Solución**: Verificar y actualizar la URL del proxy

### Error: "CORS policy"
**Causa**: `ALLOWED_ORIGINS` no coincide con tu dominio
**Solución**: Actualizar variable en Railway con el dominio exacto

### Error: "Too Many Requests"
**Causa**: Rate limit alcanzado (esperado después de 100 requests)
**Solución**: Esperar 15 minutos o ajustar límite en `server/server.js`

### Error: "Server configuration error"
**Causa**: `N8N_WEBHOOK_URL` no está configurada en el proxy
**Solución**: Agregar la variable de entorno en Railway

---

## 📝 Resumen Final

### ✅ Lo que está protegido:

- ✅ URL del webhook N8N (solo en el proxy)
- ✅ Claves secretas (solo en variables de entorno)
- ✅ Acceso al proxy (CORS restrictivo)
- ✅ Abuso del servicio (rate limiting)
- ✅ Inyección de código (validación + sanitización)
- ✅ Headers de seguridad (Helmet)

### ✅ Lo que el público puede ver:

- ✅ Tu app desplegada en Netlify
- ✅ URL del proxy (pero no pueden abusarlo por rate limiting)
- ❌ URL del webhook N8N (TOTALMENTE OCULTA)

---

## 🎯 Listo para Producción

Si completaste todos los pasos de este checklist:

✅ **Tu aplicación está lista para publicarse de forma segura**

✅ **El webhook de n8n está completamente protegido**

✅ **Nadie podrá abusar de tu servicio**

---

**Última actualización**: 2025-10-07  
**Versión del proyecto**: 2.0.0 (Producción Segura)

