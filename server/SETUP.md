# 🚀 Configuración Rápida del Servidor Proxy Seguro

## ⚡ Setup en 3 Minutos

### Paso 1: Crear archivo .env

**Windows (PowerShell)**:
```powershell
cd server
Copy-Item env.example .env
```

**Mac/Linux**:
```bash
cd server
cp env.example .env
```

### Paso 2: Editar .env

Abre `server/.env` con tu editor favorito y configura:

```env
PORT=3000

# ⚠️ IMPORTANTE: Pega aquí tu URL real del webhook de n8n
N8N_WEBHOOK_URL=https://tu-instancia-n8n.com/webhook/TU-ID-DE-WEBHOOK-AQUI

ALLOWED_ORIGIN=http://localhost:4200

# Genera una clave secreta ejecutando el siguiente comando:
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
API_SECRET_KEY=cambiar-por-clave-secreta-random

NODE_ENV=development
```

### Paso 3: Generar Clave Secreta

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copia el resultado y reemplaza `API_SECRET_KEY` en tu `.env`

### Paso 4: Iniciar Servidor

```bash
npm start
```

✅ **¡Listo!** Tu servidor proxy seguro está corriendo en `http://localhost:3000`

---

## 🧪 Probar que Funciona

### 1. Health Check

```bash
curl http://localhost:3000/health
```

Deberías ver:
```json
{
  "status": "ok",
  "environment": "development",
  ...
}
```

### 2. Iniciar Angular

En otra terminal:

```bash
cd ..
ng serve
```

### 3. Usar la Aplicación

1. Abre http://localhost:4200
2. Completa el formulario
3. Click en "Buscar Perfiles"
4. ✅ La petición pasa por el proxy seguro

---

## 🔍 Verificar que está Seguro

### Revisar logs del servidor proxy

Deberías ver logs como:

```
[2025-10-07T...] POST /api/linkedin - IP: ::1
[PROXY] Petición válida recibida: { perfil: '...', lugar: '...', ... }
✅ [PROXY] Respuesta exitosa: { status: 200, dataType: 'Array(10)', ... }
```

### Verificar que Angular usa el proxy

En DevTools > Network:
- Request URL: `http://localhost:3000/api/linkedin` ✅
- NO debería aparecer la URL real del webhook

---

## ⚠️ Problemas Comunes

### "N8N_WEBHOOK_URL no está configurada"

❌ **Error**: No existe el archivo `.env`

✅ **Solución**: Crear el archivo `.env` siguiendo el Paso 1

### "No permitido por política de CORS"

❌ **Error**: `ALLOWED_ORIGIN` no coincide

✅ **Solución**: Verificar que sea `http://localhost:4200` (sin barra al final)

### "Cannot find module"

❌ **Error**: Dependencias no instaladas

✅ **Solución**:
```bash
npm install
```

---

## 🎯 Checklist Final

Antes de usar en producción:

- [ ] Archivo `.env` creado
- [ ] Clave `API_SECRET_KEY` es aleatoria (no la del ejemplo)
- [ ] URL del webhook es la correcta
- [ ] Servidor inicia sin errores
- [ ] Health check responde OK
- [ ] Angular se conecta correctamente
- [ ] Archivo `.env` está en `.gitignore`

---

✅ **Tu aplicación ahora está protegida contra:**
- Exposición de credenciales
- Ataques de fuerza bruta (rate limiting)
- Peticiones de dominios no autorizados (CORS)
- Inyección de código (sanitización)
- XSS y otros ataques comunes

🔒 **Seguridad implementada correctamente**

