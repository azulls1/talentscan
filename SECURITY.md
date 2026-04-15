# 🔒 Guía de Seguridad - LinkedIn Scraping

## ⚠️ IMPORTANTE: Configuración Obligatoria

Este proyecto implementa múltiples capas de seguridad para proteger tu webhook de n8n y prevenir accesos no autorizados.

---

## 🛡️ Medidas de Seguridad Implementadas

### 1. **Proxy Express Obligatorio** ✅
- La URL del webhook **NUNCA** se expone en el código frontend
- Todas las peticiones pasan por un servidor intermedio
- El servidor valida, sanitiza y filtra las peticiones

### 2. **Rate Limiting** ✅
- Máximo **100 peticiones por IP cada 15 minutos**
- Previene ataques de fuerza bruta y abuso
- Bloqueo temporal automático

### 3. **Validación de Origen (CORS)** ✅
- Solo permite peticiones desde tu dominio específico
- Bloquea peticiones de dominios no autorizados
- Configurable por entorno (desarrollo/producción)

### 4. **Validación de Inputs** ✅
- Valida tipo y formato de datos
- Límite de longitud de caracteres (100 máx)
- Detecta y bloquea intentos de XSS

### 5. **Sanitización de Datos** ✅
- Limpia caracteres peligrosos
- Elimina tags HTML
- Previene inyección de código

### 6. **Headers de Seguridad (Helmet)** ✅
- X-Frame-Options (previene clickjacking)
- X-Content-Type-Options (previene MIME sniffing)
- Strict-Transport-Security (fuerza HTTPS)

### 7. **Timeouts** ✅
- Timeout de 15 segundos por petición
- Previene conexiones colgadas
- Libera recursos automáticamente

### 8. **Logging y Monitoreo** ✅
- Registra todas las peticiones
- Detecta patrones de abuso
- Identifica IPs sospechosas

---

## 📋 Configuración Paso a Paso

### Paso 1: Crear archivo .env

**Ubicación**: `linkedin-n8n/server/.env`

```bash
cd server
cp env.example .env
```

**Editar el archivo .env**:

```env
# Puerto del servidor
PORT=3000

# URL SECRETA del webhook de n8n (NO COMPARTIR NUNCA)
N8N_WEBHOOK_URL=https://devwebhook.personalizzimo.com/webhook/TU-WEBHOOK-ID

# Dominio permitido para CORS
ALLOWED_ORIGIN=http://localhost:4200

# Clave secreta (generar una nueva)
API_SECRET_KEY=tu-clave-secreta-random-aqui

# Entorno
NODE_ENV=development
```

### Paso 2: Generar Clave Secreta

Ejecuta este comando para generar una clave segura:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copia el resultado y pégalo en `API_SECRET_KEY` en tu `.env`

### Paso 3: Iniciar el Servidor Proxy

```bash
cd server
npm start
```

Deberías ver:

```
🔒 SERVIDOR PROXY SEGURO - LinkedIn Scraping
✅ Estado: ACTIVO
🌐 URL: http://localhost:3000
📍 Endpoint: POST http://localhost:3000/api/linkedin
🛡️  Modo: development
🔐 CORS permitido: http://localhost:4200
⏱️  Rate limit: 100 peticiones / 15 minutos
```

### Paso 4: Iniciar Angular

En otra terminal:

```bash
ng serve
```

Angular ahora usará automáticamente el proxy seguro.

---

## 🚀 Configuración para Producción

### 1. Configurar Variables de Entorno

En tu servidor de producción (Heroku, AWS, etc.):

```env
PORT=3000
N8N_WEBHOOK_URL=https://tu-webhook-real.com/webhook/ID
ALLOWED_ORIGIN=https://tu-dominio.com
API_SECRET_KEY=tu-clave-secreta-production
NODE_ENV=production
```

### 2. Actualizar environment.prod.ts

```typescript
export const environment = {
  production: true,
  N8N_WEBHOOK_URL: 'https://api.tu-dominio.com/api/linkedin'
};
```

### 3. Deploy del Servidor Proxy

El servidor proxy debe estar en un servidor separado o en el mismo backend de tu aplicación.

**Opciones de deploy:**
- **Heroku**: `git push heroku main`
- **Railway**: Deploy desde GitHub
- **AWS EC2**: Node.js con PM2
- **DigitalOcean**: Droplet con Node.js
- **Vercel/Netlify**: Serverless Functions

### 4. Usar HTTPS

En producción, **SIEMPRE** usa HTTPS:

```
https://api.tu-dominio.com/api/linkedin
```

---

## 🔐 Mejores Prácticas

### ✅ DO (Hacer)

1. ✅ **Siempre usa el proxy en producción**
2. ✅ **Mantén el archivo .env en .gitignore**
3. ✅ **Usa HTTPS en producción**
4. ✅ **Cambia las claves secretas regularmente**
5. ✅ **Monitorea los logs del servidor**
6. ✅ **Actualiza las dependencias frecuentemente**
7. ✅ **Usa variables de entorno para secretos**

### ❌ DON'T (No hacer)

1. ❌ **NUNCA commits el archivo .env**
2. ❌ **NUNCA expongas la URL del webhook en el frontend**
3. ❌ **NUNCA uses HTTP en producción**
4. ❌ **NUNCA compartas tus claves secretas**
5. ❌ **NUNCA desactives el rate limiting**
6. ❌ **NUNCA ignores los logs de seguridad**

---

## 🚨 Qué Hacer en Caso de Compromiso

Si sospechas que tu webhook fue expuesto:

### 1. Cambiar Webhook Inmediatamente

En n8n:
1. Ve a tu workflow
2. Genera un nuevo webhook ID
3. Actualiza la URL en tu `.env`
4. Reinicia el servidor proxy

### 2. Cambiar Claves Secretas

```bash
# Generar nueva clave
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Actualizar .env
API_SECRET_KEY=nueva-clave-aqui

# Reiniciar servidor
npm start
```

### 3. Revisar Logs

```bash
cd server
# Buscar IPs sospechosas
grep "RATE LIMIT" logs.txt
grep "CORS" logs.txt
```

### 4. Bloquear IPs

Si detectas una IP maliciosa, puedes bloquearla en el servidor:

```javascript
// En server.js, agregar:
const BLOCKED_IPS = ['1.2.3.4', '5.6.7.8'];

app.use((req, res, next) => {
  if (BLOCKED_IPS.includes(req.ip)) {
    return res.status(403).json({ error: 'IP bloqueada' });
  }
  next();
});
```

---

## 📊 Monitoreo y Alertas

### Verificar Estado del Servidor

```bash
curl http://localhost:3000/health
```

Respuesta esperada:

```json
{
  "status": "ok",
  "environment": "development",
  "timestamp": "2025-10-07T...",
  "uptime": 123.45,
  "version": "2.0.0"
}
```

### Logs en Tiempo Real

```bash
# En desarrollo
npm run dev

# En producción con PM2
pm2 logs linkedin-proxy
```

---

## 🛠️ Troubleshooting

### Problema: "N8N_WEBHOOK_URL no está configurada"

**Solución**: Crear el archivo `.env` con la variable

```bash
cd server
echo "N8N_WEBHOOK_URL=tu-url-aqui" > .env
```

### Problema: "No permitido por política de CORS"

**Solución**: Verificar que `ALLOWED_ORIGIN` coincida con la URL de Angular

```env
ALLOWED_ORIGIN=http://localhost:4200
```

### Problema: "Demasiadas peticiones"

**Solución**: Esperar 15 minutos o reiniciar el servidor

```bash
npm start
```

---

## 📚 Recursos Adicionales

- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Helmet.js Documentation](https://helmetjs.github.io/)
- [Rate Limiting Strategies](https://cloud.google.com/architecture/rate-limiting-strategies)

---

## ✅ Checklist de Seguridad

Antes de pasar a producción, verifica:

- [ ] Archivo `.env` creado y configurado
- [ ] `.env` está en `.gitignore`
- [ ] Clave `API_SECRET_KEY` es aleatoria y segura
- [ ] `ALLOWED_ORIGIN` configurado correctamente
- [ ] Servidor proxy funcionando y logs activos
- [ ] Rate limiting probado y funcionando
- [ ] CORS configurado y probado
- [ ] HTTPS configurado en producción
- [ ] Webhook de n8n solo accesible via proxy
- [ ] Logs monitoreados regularmente

---

**Última actualización**: 2025-10-07  
**Desarrollado por**: Samael Hernández  
**Versión de Seguridad**: 2.0.0

🔒 **Tu aplicación está ahora protegida con múltiples capas de seguridad**

