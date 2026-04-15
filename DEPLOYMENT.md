# 🚀 Guía de Deployment Seguro

## ⚠️ IMPORTANTE: Checklist Pre-Deployment

Antes de publicar, verifica que:

- [ ] El archivo `server/.env` NO está incluido en el repositorio
- [ ] `.gitignore` está configurado correctamente
- [ ] `environment.prod.ts` apunta a la URL de tu proxy en producción
- [ ] Has configurado el servidor proxy en un servicio seguro
- [ ] Todos los secretos están en variables de entorno del servidor

---

## 📦 Paso 1: Preparar el Build de Producción

### 1.1 Verificar que NO hay secretos expuestos

```bash
# Buscar cualquier URL de webhook en el código
grep -r "devwebhook.personalizzimo" src/
# Resultado: NADA (✅ todo debe estar en environment)

# Verificar que .env no se subirá
cat .gitignore | grep .env
# Resultado: .env (✅ está ignorado)
```

### 1.2 Compilar Angular para Producción

```bash
# Desde la carpeta linkedin-n8n/
npm run build:prod
```

Esto genera la carpeta `dist/` con archivos optimizados:
- ✅ Minificados
- ✅ Ofuscados
- ✅ Tree-shaken (código no usado eliminado)
- ✅ Sin comentarios
- ✅ Sin mapas de source (opcional)

---

## 🌐 Paso 2: Deployment del Servidor Proxy

**IMPORTANTE**: El proxy DEBE estar desplegado ANTES que el frontend.

### Opción A: Railway (Recomendado - GRATIS)

1. **Crear cuenta en Railway.app**
   ```
   https://railway.app
   ```

2. **Nuevo Proyecto → Deploy from GitHub**
   - Conecta tu repositorio
   - Railway detecta automáticamente Node.js
   - Carpeta raíz: `/server`

3. **Configurar Variables de Entorno**
   En Railway Dashboard → Variables:
   ```
   PORT=3000
   N8N_WEBHOOK_URL=https://devwebhook.personalizzimo.com/webhook/TU-ID
   ALLOWED_ORIGIN=https://tu-app.netlify.app
   API_SECRET_KEY=TU-CLAVE-SECRETA-AQUI
   NODE_ENV=production
   ```

4. **Deploy**
   - Railway automáticamente te da una URL HTTPS:
   - Ejemplo: `https://tu-proxy.railway.app`

5. **Copiar la URL del proxy**
   ```
   https://tu-proxy.railway.app
   ```

### Opción B: Heroku

1. **Crear app en Heroku**
   ```bash
   heroku create tu-proxy-linkedin
   ```

2. **Configurar variables de entorno**
   ```bash
   heroku config:set N8N_WEBHOOK_URL=tu-url-webhook
   heroku config:set ALLOWED_ORIGIN=https://tu-app.netlify.app
   heroku config:set API_SECRET_KEY=tu-clave-secreta
   heroku config:set NODE_ENV=production
   ```

3. **Deploy**
   ```bash
   git subtree push --prefix server heroku main
   ```

### Opción C: Vercel (Serverless)

Crear `server/vercel.json`:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "server.js"
    }
  ]
}
```

Deploy:
```bash
cd server
vercel
```

---

## 🎨 Paso 3: Deployment del Frontend (Angular)

### 3.1 Actualizar environment.prod.ts

```typescript
// src/environments/environment.prod.ts
export const environment = {
  production: true,
  // ⚠️ CAMBIAR POR TU URL DE PROXY EN PRODUCCIÓN
  N8N_WEBHOOK_URL: 'https://tu-proxy.railway.app/api/linkedin'
};
```

### 3.2 Compilar de Nuevo

```bash
npm run build:prod
```

### 3.3 Opciones de Deployment

#### Opción A: Netlify (Recomendado)

1. **Crear `netlify.toml` en raíz**:
   ```toml
   [build]
     publish = "dist/linkedin-n8n/browser"
     command = "npm run build:prod"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

2. **Deploy**:
   ```bash
   # Instalar Netlify CLI
   npm install -g netlify-cli

   # Deploy
   netlify deploy --prod
   ```

3. **Configurar dominio**:
   - Netlify te da: `https://tu-app.netlify.app`
   - O configura dominio custom

#### Opción B: Vercel

1. **Deploy**:
   ```bash
   npx vercel --prod
   ```

2. **Configuración automática**:
   - Vercel detecta Angular automáticamente
   - Te da: `https://tu-app.vercel.app`

#### Opción C: GitHub Pages

1. **Instalar angular-cli-ghpages**:
   ```bash
   npm install -g angular-cli-ghpages
   ```

2. **Deploy**:
   ```bash
   ng build --prod --base-href "https://tu-usuario.github.io/linkedin-scraping/"
   npx angular-cli-ghpages --dir=dist/linkedin-n8n/browser
   ```

#### Opción D: Firebase Hosting

1. **Instalar Firebase CLI**:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   ```

2. **Configurar**:
   - Public directory: `dist/linkedin-n8n/browser`
   - Single-page app: Yes

3. **Deploy**:
   ```bash
   firebase deploy
   ```

---

## 🔐 Paso 4: Configuración de Seguridad Post-Deployment

### 4.1 Actualizar CORS en el Proxy

Actualizar la variable `ALLOWED_ORIGIN` en tu servidor proxy:

```env
# Railway/Heroku → Variables de entorno
ALLOWED_ORIGIN=https://tu-dominio-real.netlify.app
```

### 4.2 Verificar HTTPS

Ambos servicios DEBEN usar HTTPS:
```
✅ https://tu-proxy.railway.app
✅ https://tu-app.netlify.app
```

### 4.3 Test de Seguridad

1. **Abrir DevTools** en tu app desplegada
2. **Network tab** → Hacer una búsqueda
3. **Verificar**:
   - ✅ Request va a: `https://tu-proxy.railway.app/api/linkedin`
   - ❌ NO debe aparecer la URL de n8n

---

## 📋 Checklist Final de Seguridad

### Antes de hacer público:

- [ ] **Webhook NO expuesto**: La URL de n8n NO aparece en ningún archivo del repositorio
- [ ] **`.env` ignorado**: El archivo `.env` está en `.gitignore`
- [ ] **Proxy desplegado**: El servidor proxy está corriendo en producción con HTTPS
- [ ] **Variables configuradas**: Todas las variables de entorno están en el servidor (no en archivos)
- [ ] **CORS actualizado**: `ALLOWED_ORIGIN` apunta a tu dominio de producción
- [ ] **HTTPS activo**: Tanto proxy como frontend usan HTTPS
- [ ] **Rate limiting activo**: El proxy tiene rate limiting configurado
- [ ] **Build optimizado**: Angular compilado con `--prod`
- [ ] **Sin source maps**: (Opcional) Source maps deshabilitados en producción
- [ ] **Dominio configurado**: (Opcional) Dominio custom configurado

### Verificación en producción:

- [ ] La app carga correctamente
- [ ] El formulario envía búsquedas
- [ ] Los resultados se muestran
- [ ] En DevTools NO aparece la URL del webhook
- [ ] El rate limiting funciona (probar +100 peticiones)
- [ ] CORS bloquea otros dominios

---

## 🚨 QUÉ NO HACER

❌ **NUNCA subas estos archivos a GitHub público**:
- `server/.env`
- Archivos con URLs de webhooks
- Claves secretas en código

❌ **NUNCA uses HTTP en producción**:
- Solo HTTPS para todo

❌ **NUNCA expongas la URL del webhook**:
- Siempre debe estar en variables de entorno del servidor

---

## 🎯 Arquitectura Final

```
┌─────────────────────────────────────┐
│  Frontend en Netlify/Vercel         │
│  https://tu-app.netlify.app         │
│  ├─ Angular build optimizado        │
│  ├─ Sin secretos expuestos ✅       │
│  └─ Solo conoce URL del proxy       │
└──────────────┬──────────────────────┘
               │ HTTPS
               ↓
┌─────────────────────────────────────┐
│  Proxy en Railway/Heroku            │
│  https://tu-proxy.railway.app       │
│  ├─ Variables de entorno ✅         │
│  ├─ Rate limiting ✅                │
│  ├─ CORS restrictivo ✅             │
│  └─ Validación + sanitización ✅    │
└──────────────┬──────────────────────┘
               │ HTTPS
               ↓
┌─────────────────────────────────────┐
│  Webhook N8N (Secreto)              │
│  Solo el proxy lo conoce ✅         │
└─────────────────────────────────────┘
```

---

## 📊 Costos Estimados

| Servicio | Costo | Notas |
|----------|-------|-------|
| Railway (Proxy) | $0 - $5/mes | Incluye 500h gratis |
| Netlify (Frontend) | $0 | Gratis hasta 100GB |
| Vercel | $0 | Gratis para proyectos personales |
| Heroku | $5-7/mes | Hobby tier |

**Total**: **GRATIS** con Railway + Netlify ✅

---

## 🆘 Troubleshooting

### Error: "CORS policy"

**Causa**: `ALLOWED_ORIGIN` no coincide con tu dominio

**Solución**: Actualizar variable de entorno en Railway:
```
ALLOWED_ORIGIN=https://tu-dominio-exacto.netlify.app
```

### Error: "Cannot connect to proxy"

**Causa**: URL del proxy incorrecta en `environment.prod.ts`

**Solución**: Verificar y actualizar la URL

### Error: "Rate limit exceeded"

**Causa**: Demasiadas peticiones (esperado)

**Solución**: Esperar 15 minutos o ajustar límite en `server.js`

---

## ✅ Listo para Producción

Siguiendo esta guía:
- ✅ Tu webhook estará completamente oculto
- ✅ Nadie podrá acceder directamente a n8n
- ✅ Rate limiting protegerá contra abuso
- ✅ CORS bloqueará accesos no autorizados
- ✅ Todo funcionará con HTTPS

**Tu aplicación estará lista para el mundo** 🌍🔒

---

**Desarrollado por**: Samael Hernández  
**Última actualización**: 2025-10-07

