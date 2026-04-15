# 🔐 IMPORTANTE: Antes de Usar Este Proyecto

## ⚠️ Este repositorio NO contiene credenciales

Este proyecto está preparado para ser **seguro y público**. Sin embargo, **necesitas configurar tus propias credenciales** antes de usarlo.

### 🔑 Archivos que DEBES crear localmente

#### 1. **`server/.env`** (Credenciales del proxy)

Este archivo **NO** está en el repositorio por seguridad. Debes crearlo manualmente:

```bash
cd server
cp env.example .env
# Edita .env y reemplaza con tus valores reales
```

**Contenido necesario**:
```env
N8N_WEBHOOK_URL=https://tu-instancia-n8n.com/webhook/TU-ID-REAL
SECRET_KEY=genera-una-clave-secreta-random-64-caracteres
ALLOWED_ORIGINS=http://localhost:4200
PORT=3000
NODE_ENV=development
```

**Generar SECRET_KEY**:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### 2. **Configurar tu webhook de n8n**

El proyecto usa un webhook de n8n para obtener datos. Necesitas:

1. Tener una instancia de n8n (https://n8n.io)
2. Crear un workflow con un webhook trigger
3. Copiar la URL del webhook
4. Pegarla en `server/.env`

---

## 📚 Documentación Completa

Una vez configuradas las credenciales:

1. **[README.md](./README.md)** - Documentación principal
2. **[QUICK-START.md](./QUICK-START.md)** - Inicio rápido
3. **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Guía de deployment
4. **[SECURITY.md](./server/SECURITY.md)** - Medidas de seguridad

---

## 🚨 NUNCA Hagas Esto

❌ **NO** commitees tu archivo `.env` a Git
❌ **NO** expongas tu webhook URL en el código
❌ **NO** compartas tu `SECRET_KEY` públicamente
❌ **NO** deshabilites las medidas de seguridad

---

## ✅ Checklist de Seguridad

Antes de deployar a producción:

- [ ] Archivo `.env` creado y configurado
- [ ] `.gitignore` incluye `.env`
- [ ] Webhook URL solo en variables de entorno
- [ ] SECRET_KEY generada aleatoriamente
- [ ] CORS configurado con tu dominio real
- [ ] Proxy desplegado antes que el frontend
- [ ] HTTPS activo en producción

---

## 🆘 ¿Necesitas Ayuda?

Si este es un fork o clon del repositorio original:

1. Lee la documentación completa en [README.md](./README.md)
2. Consulta la guía de setup en [server/SETUP.md](./server/SETUP.md)
3. Revisa los issues del repositorio original

---

## 📜 Licencia

Este proyecto está bajo la licencia que el autor original haya especificado.

---

**Desarrollado por**: Samael Hernández  
**Última actualización**: 2025-10-07



