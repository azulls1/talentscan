# ⚡ Inicio Rápido - LinkedIn Scraping

## 🚀 Configuración en 5 Minutos

### 1️⃣ Configurar el Servidor Proxy Seguro

```bash
cd server

# Crear archivo .env
Copy-Item env.example .env   # Windows
# cp env.example .env        # Mac/Linux

# Editar .env y pegar tu clave secreta generada:
```

**Tu archivo `.env` debe contener** (ya está creado):

```env
PORT=3000
N8N_WEBHOOK_URL=https://tu-instancia-n8n.com/webhook/TU-ID-DE-WEBHOOK-AQUI
ALLOWED_ORIGIN=http://localhost:4200
API_SECRET_KEY=tu-clave-secreta-aqui-genera-una-random
NODE_ENV=development
```

### 2️⃣ Iniciar el Servidor Proxy

```bash
# Desde la carpeta server/
npm start
```

Deberías ver:
```
🔒 SERVIDOR PROXY SEGURO - LinkedIn Scraping
✅ Estado: ACTIVO
🌐 URL: http://localhost:3000
⏱️  Rate limit: 100 peticiones / 15 minutos
```

### 3️⃣ Iniciar Angular (en otra terminal)

```bash
# Desde la carpeta linkedin-n8n/
ng serve
```

### 4️⃣ Usar la Aplicación

Abre http://localhost:4200

---

## 🔒 ¿Qué Seguridad Tienes Ahora?

✅ **Webhook protegido** - La URL real NUNCA se expone  
✅ **Rate limiting** - Máximo 100 peticiones/15min por IP  
✅ **CORS** - Solo tu dominio puede acceder  
✅ **Sanitización** - Datos limpiados automáticamente  
✅ **Validación** - Inputs verificados antes de enviar  
✅ **Logging** - Todas las peticiones registradas  

---

## 📝 Notas Importantes

- ⚠️ **NUNCA** commits el archivo `.env` (ya está en .gitignore)
- ⚠️ La aplicación **SOLO funciona** con el proxy activo
- ⚠️ Si cambias el webhook en n8n, actualiza el `.env`

---

## 🆘 Ayuda Rápida

**Servidor no inicia**: Verifica que el `.env` existe  
**CORS error**: Verifica que Angular esté en port 4200  
**Too many requests**: Espera 15 minutos o reinicia el servidor  

**Más información**: Ver `SECURITY.md` y `server/SETUP.md`

🎉 **¡Listo! Tu aplicación está segura y funcionando**

