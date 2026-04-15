# 🚀 Guía Rápida: Deploy en Netlify

## ✅ Build Completado

Tu aplicación ya está compilada y lista para Netlify:

**Ubicación del build**: `dist/linkedin-n8n/browser/`  
**Tamaño**: 91.47 kB (comprimido)  
**Estado**: ✅ Listo para producción

---

## 🎯 Opción 1: Deploy Manual (Más Rápido - 2 minutos)

### Paso 1: Crear cuenta en Netlify

1. Ve a: https://app.netlify.com/signup
2. Crea cuenta con GitHub/Email

### Paso 2: Deploy mediante Drag & Drop

1. **Ir a**: https://app.netlify.com/drop
2. **Arrastrar** la carpeta `dist/linkedin-n8n/browser/` a la ventana
3. **Esperar** 30 segundos mientras sube
4. **¡Listo!** Netlify te dará una URL como: `https://random-name-123456.netlify.app`

### Paso 3: Personalizar nombre (Opcional)

1. En el dashboard de Netlify → **Site settings**
2. **Change site name**
3. Elige un nombre: `linkedin-scraping-samael` (o el que prefieras)
4. Tu URL será: `https://linkedin-scraping-samael.netlify.app`

---

## 🔧 Opción 2: Deploy con CLI (Más Control)

### Paso 1: Instalar Netlify CLI

```bash
npm install -g netlify-cli
```

### Paso 2: Login

```bash
netlify login
```

### Paso 3: Deploy

```bash
cd C:\Users\azull\OneDrive\Desktop\Linkedin-scraping\linkedin-n8n
netlify deploy --prod
```

**Responde a las preguntas**:
- Create & configure a new site: **Yes**
- Team: **Tu team (personal)**
- Site name: **linkedin-scraping-samael** (o el que quieras)
- Publish directory: **dist/linkedin-n8n/browser**

---

## 🔄 Opción 3: Deploy desde GitHub (Automático)

### Paso 1: Subir a GitHub

```bash
git add .
git commit -m "Add Netlify configuration"
git push origin main
```

### Paso 2: Conectar con Netlify

1. **Ir a**: https://app.netlify.com
2. **Click** en: "Import from Git"
3. **Seleccionar**: GitHub
4. **Autorizar** Netlify
5. **Seleccionar** tu repositorio: `linkedin-scraping`

### Paso 3: Configurar Build

```
Build command: npm run build:prod
Publish directory: dist/linkedin-n8n/browser
```

### Paso 4: Deploy

- Click en **Deploy site**
- Esperar 2-3 minutos
- ¡Listo! Se auto-actualizará con cada push a GitHub

---

## ⚠️ IMPORTANTE: Después del Deploy

### 1. Copiar URL de Netlify

Tu app estará en algo como:
```
https://linkedin-scraping-samael.netlify.app
```

### 2. Actualizar CORS en el Proxy

⚠️ **CRÍTICO**: Tu proxy actualmente solo permite `http://localhost:4200`

**Necesitas actualizar** el archivo `server/.env`:

```env
# Antes
ALLOWED_ORIGINS=http://localhost:4200

# Después (agregar tu URL de Netlify)
ALLOWED_ORIGINS=http://localhost:4200,https://linkedin-scraping-samael.netlify.app
```

### 3. Reiniciar el Proxy Local

```bash
cd server
# Ctrl+C para detener
npm start
```

**O si ya está en Railway/Heroku**:
- Ve al dashboard de Railway/Heroku
- Variables de entorno → Actualizar `ALLOWED_ORIGINS`
- Guardar (se reinicia automáticamente)

---

## ✅ Verificar que Funciona

### Paso 1: Abrir tu app en Netlify

```
https://tu-app.netlify.app
```

### Paso 2: Probar una búsqueda

1. **Ingresar** un perfil: "Desarrollador Frontend"
2. **Ingresar** un lugar: "México"
3. **Click** en "Buscar Perfiles"

### Paso 3: Verificar en DevTools

1. **Abrir** DevTools (F12)
2. **Ir a** pestaña Network
3. **Verificar** que la petición va a:
   - ✅ `http://localhost:3000/api/linkedin` (si proxy está en local)
   - O tu URL del proxy en Railway

### Resultado Esperado:

- ✅ **Status 200**: Todo funciona
- ✅ **Resultados mostrados** en la tabla
- ✅ **Sin errores de CORS**

### Si hay Error de CORS:

❌ **Error**: "CORS policy: No 'Access-Control-Allow-Origin'"

**Solución**: Verificar que `ALLOWED_ORIGINS` incluya tu URL de Netlify

---

## 🎨 Dominio Custom (Opcional)

### Con Dominio Propio

1. **Netlify Dashboard** → Domain settings
2. **Add custom domain**
3. **Ingresar** tu dominio: `linkedin-scraping.tudominio.com`
4. **Configurar DNS** (Netlify te guía)
5. **Actualizar** `ALLOWED_ORIGINS` en el proxy

---

## 🔒 Verificación de Seguridad

### ✅ Tu Webhook está Protegido

1. **Abrir** tu app en Netlify
2. **DevTools** → Sources → Buscar: "devwebhook"
3. **Resultado esperado**: NO aparece
4. **Solo debe aparecer**: localhost:3000 o tu proxy

---

## 🔄 Actualizar la App (Redeploy)

### Si usas Drag & Drop:
1. Ejecutar: `npm run build:prod`
2. Ir a: https://app.netlify.com
3. Arrastrar nueva carpeta `dist/linkedin-n8n/browser/`

### Si usas CLI:
```bash
npm run build:prod
netlify deploy --prod
```

### Si usas GitHub:
```bash
git add .
git commit -m "Update: descripción de cambios"
git push origin main
# Se actualiza automáticamente
```

---

## 📊 Estadísticas de tu Deploy

- **Build time**: ~3 segundos
- **Deploy time**: ~30 segundos
- **Tamaño**: 91.47 kB
- **Performance**: ⚡ Excelente (app muy ligera)
- **Lighthouse Score**: Esperado 95+

---

## 🆘 Troubleshooting

### Error: "Page not found" en rutas

**Causa**: Falta configuración de redirects  
**Solución**: Verifica que `netlify.toml` existe en la raíz

### Error: "Failed to load module"

**Causa**: Build incompleto  
**Solución**: 
```bash
rm -rf dist node_modules
npm install
npm run build:prod
```

### Error: CORS en producción

**Causa**: `ALLOWED_ORIGINS` no incluye URL de Netlify  
**Solución**: Actualizar variable en el proxy y reiniciar

---

## 🎉 ¡Felicidades!

Tu aplicación está en vivo en:
```
https://tu-app.netlify.app
```

**Próximos pasos**:
1. ✅ Deploy del proxy en Railway (ver DEPLOYMENT.md)
2. ✅ Actualizar `environment.prod.ts` con URL del proxy
3. ✅ Recompilar y redeploy
4. ✅ Actualizar CORS
5. ✅ ¡Compartir tu app con el mundo! 🌍

---

**Desarrollado por**: Samael Hernández  
**Deploy**: Netlify  
**Última actualización**: 2025-10-07



