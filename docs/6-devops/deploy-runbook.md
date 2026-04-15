# Deploy Runbook: LinkedIn Scraping App

> **Severidad:** P2 - Alto
> **Ultima actualizacion:** 2026-04-05

## Descripcion

Guia paso a paso para desplegar la aplicacion LinkedIn Scraping en produccion. El frontend se despliega en Netlify y el backend (Express API) en Railway.

## Pre-condiciones

- [ ] Cuenta en [Netlify](https://netlify.com) creada
- [ ] Cuenta en [Railway](https://railway.app) creada
- [ ] Repositorio en GitHub con el codigo actualizado
- [ ] API key de SerpAPI valida con creditos disponibles
- [ ] API key de OpenAI valida con creditos disponibles
- [ ] CI pipeline pasando (lint, test, build)

---

## Procedimiento: Deploy del Backend (Railway)

### 1. Crear proyecto en Railway

1. Ir a [railway.app](https://railway.app) y crear nuevo proyecto
2. Seleccionar "Deploy from GitHub repo"
3. Conectar el repositorio `linkedin-n8n`
4. Configurar el Root Directory como `server`

### 2. Configurar variables de entorno

En el dashboard de Railway, ir a "Variables" y agregar:

```
SERPAPI_KEY=<tu_clave_serpapi>
OPENAI_API_KEY=<tu_clave_openai>
PORT=3000
NODE_ENV=production
ALLOWED_ORIGINS=https://tu-app.netlify.app
```

> IMPORTANTE: `ALLOWED_ORIGINS` se actualizara despues de desplegar el frontend.

### 3. Verificar deploy

```bash
# Verificar health check
curl https://tu-api.railway.app/health

# Respuesta esperada:
# {"status":"ok","environment":"production","uptime":...,"version":"3.1.0"}
```

### 4. Anotar la URL del backend

Copiar la URL publica de Railway (ej: `https://linkedin-api-production.up.railway.app`).

---

## Procedimiento: Deploy del Frontend (Netlify)

### 1. Conectar repositorio en Netlify

1. Ir a [app.netlify.com](https://app.netlify.com) y crear nuevo sitio
2. Conectar repositorio de GitHub
3. Configurar build settings:
   - **Build command:** `npm run build:prod`
   - **Publish directory:** `dist/linkedin-n8n/browser`
   - **Node version:** 22 (ya configurado en `netlify.toml`)

### 2. Actualizar URL del backend en el codigo

Antes de desplegar, actualizar `src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  API_URL: 'https://tu-api.railway.app/api/linkedin'
};
```

Hacer commit y push. Netlify desplegara automaticamente.

### 3. Actualizar ALLOWED_ORIGINS en Railway

Una vez que Netlify genera la URL del sitio:

1. Ir al dashboard de Railway
2. Actualizar la variable `ALLOWED_ORIGINS`:
   ```
   ALLOWED_ORIGINS=https://tu-app.netlify.app
   ```
3. Railway redesplegara automaticamente

### 4. Verificar deploy completo

1. Abrir `https://tu-app.netlify.app` en el navegador
2. Realizar una busqueda de prueba: "Desarrollador Frontend" en "Mexico"
3. Verificar que se muestran resultados con scores de IA
4. Verificar la consola del navegador (sin errores CORS ni de red)

---

## Verificacion Post-Deploy

| Verificacion | Comando / Accion | Esperado |
|--------------|------------------|----------|
| Health check backend | `curl https://api.railway.app/health` | `{"status":"ok"}` |
| Frontend carga | Abrir URL de Netlify | Formulario se muestra |
| Busqueda funciona | Buscar "ingeniero" en "Madrid" | Resultados con scores |
| CORS funciona | Busqueda desde el frontend | Sin error CORS en consola |
| Rate limit | Verificar headers `RateLimit-*` | Headers presentes |
| HTTPS | Verificar certificado SSL | Valido en ambas URLs |

---

## Rollback

### Backend (Railway)

1. Ir al dashboard de Railway > Deployments
2. Seleccionar el deploy anterior que funcionaba
3. Click en "Rollback"
4. Verificar health check

### Frontend (Netlify)

1. Ir a Netlify > Deploys
2. Seleccionar el deploy anterior
3. Click en "Publish deploy"
4. Verificar que la app funciona

---

## Troubleshooting

| Problema | Diagnostico | Solucion |
|----------|-------------|----------|
| Error CORS en produccion | `ALLOWED_ORIGINS` no incluye URL de Netlify | Actualizar variable en Railway |
| "Error de conexion" en frontend | URL del backend incorrecta en environment.prod.ts | Actualizar URL y redesplegar |
| SerpAPI 401 | API key invalida o expirada | Verificar key en Railway variables |
| SerpAPI 429 | Sin creditos | Comprar mas creditos o esperar reset |
| OpenAI error | API key invalida | Verificar key en Railway variables |
| Build falla en Netlify | Dependencias o Node version | Verificar `netlify.toml` y package.json |
| Railway deploy falla | package.json invalido o dependencias | Verificar logs en Railway dashboard |
| App lenta (>10s) | Latencia de Railway free tier | Considerar upgrade o cold start de Railway |

---

## Arquitectura de Deploy

```
                    ┌─────────────────┐
                    │   GitHub Repo   │
                    └────────┬────────┘
                             │
                    ┌────────┴────────┐
                    │                 │
              ┌─────▼─────┐   ┌──────▼──────┐
              │  Netlify   │   │   Railway   │
              │ (Frontend) │   │  (Backend)  │
              │            │   │             │
              │ Angular    │──►│ Express API │──► SerpAPI
              │ Static     │   │ Node.js     │──► OpenAI
              │ Files      │   │             │
              └────────────┘   └─────────────┘
                    │                 │
                    └────────┬────────┘
                             │
                      ┌──────▼──────┐
                      │   Usuario   │
                      │  (Browser)  │
                      └─────────────┘
```

---

## Contacto

| Rol | Persona |
|-----|---------|
| Autor / Maintainer | Samael Hernandez |
