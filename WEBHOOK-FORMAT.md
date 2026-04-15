# 📡 Formato de Respuesta del Webhook n8n

## Descripción

El webhook de n8n devuelve los resultados en un formato especial donde los datos de múltiples perfiles están concatenados en strings separados por comas.

## 📥 Formato de Entrada (Request)

```json
{
  "perfil": "Frontend Developer",
  "lugar": "aguascalientes"
}
```

## 📤 Formato de Salida (Response)

### Estructura del Objeto

El webhook devuelve **UN SOLO OBJETO** con tres campos:

```json
{
  "respuesta-nombre": "string con nombres separados por comas",
  "respuesta-lugar": "string con el lugar buscado",
  "respuesta-urllinkedin": "string con URLs separadas por comas"
}
```

### Ejemplo Real

```json
{
  "respuesta-nombre": "Antonio Castillo - Front-End Web Developer,Diego Elizalde - Frontend Developer / SDET,Daniel Molina - Front-end Developer @ Quipli,Martin Ortiz - Frontend Developer QA,Renata Hernández - Front-end Developer,Roberto Pedraza - front end developer,Edgar Herrera - Front-end developer,Cynthia Delgado - Frontend Engineer | NTT Data,Andrés Calderon Romo - Front-end Developer,Lizbeth Moreno - Estudiante de la universidad Politécnica ...",
  "respuesta-lugar": "aguascalientes",
  "respuesta-urllinkedin": "https://mx.linkedin.com/in/antonio-castillo-58857a213/en,https://mx.linkedin.com/in/diego-elizalde-2671bb151,https://mx.linkedin.com/in/danielmnv,https://mx.linkedin.com/in/j-martin-ortiz/en,https://mx.linkedin.com/in/renata-mx/en,https://www.linkedin.com/in/roberto-pedraza-59372960,https://mx.linkedin.com/in/edgar-herrera-02a23a29,https://mx.linkedin.com/in/cynthia-delgado-5768371b8,https://mx.linkedin.com/in/andres-calderon-romo-8b76aa122,https://mx.linkedin.com/in/lizbeth-moreno"
}
```

## 🔄 Proceso de Parsing

La aplicación Angular procesa esta respuesta en varios pasos:

### 1. División por Comas

```typescript
// Nombres
const nombres = nombresString.split(',');
// Resultado: [
//   "Antonio Castillo - Front-End Web Developer",
//   "Diego Elizalde - Frontend Developer / SDET",
//   "Daniel Molina - Front-end Developer @ Quipli",
//   ...
// ]

// URLs
const urls = urlsString.split(',');
// Resultado: [
//   "https://mx.linkedin.com/in/antonio-castillo-58857a213/en",
//   "https://mx.linkedin.com/in/diego-elizalde-2671bb151",
//   "https://mx.linkedin.com/in/danielmnv",
//   ...
// ]
```

### 2. Limpieza de Espacios

```typescript
nombres = nombres.map(n => n.trim());
urls = urls.map(u => u.trim());
```

### 3. Emparejamiento

Cada nombre se empareja con su URL correspondiente por índice:

```typescript
results[0] = {
  'respuesta-nombre': nombres[0],
  'respuesta-lugar': 'aguascalientes',
  'respuesta-urllinkedin': urls[0]
}

results[1] = {
  'respuesta-nombre': nombres[1],
  'respuesta-lugar': 'aguascalientes',
  'respuesta-urllinkedin': urls[1]
}
// ... y así sucesivamente
```

## 📊 Resultado Final en la Tabla

Después del parsing, la tabla muestra:

| Nombre | Lugar | LinkedIn |
|--------|-------|----------|
| Antonio Castillo - Front-End Web Developer | aguascalientes | [Ver Perfil](https://mx.linkedin.com/in/antonio-castillo-58857a213/en) |
| Diego Elizalde - Frontend Developer / SDET | aguascalientes | [Ver Perfil](https://mx.linkedin.com/in/diego-elizalde-2671bb151) |
| Daniel Molina - Front-end Developer @ Quipli | aguascalientes | [Ver Perfil](https://mx.linkedin.com/in/danielmnv) |
| ... | ... | ... |

## 🛡️ Manejo de Casos Especiales

### Caso 1: Diferentes cantidades de nombres y URLs

Si hay más nombres que URLs (o viceversa), el parser usa:
- `'Sin nombre'` para nombres faltantes
- `'#'` para URLs faltantes

```typescript
// Si hay 10 nombres pero solo 8 URLs:
results[8] = {
  'respuesta-nombre': nombres[8],
  'respuesta-lugar': 'aguascalientes',
  'respuesta-urllinkedin': '#'  // ← Placeholder
}
```

### Caso 2: Respuesta vacía

Si no hay resultados, el webhook puede devolver strings vacíos:

```json
{
  "respuesta-nombre": "",
  "respuesta-lugar": "aguascalientes",
  "respuesta-urllinkedin": ""
}
```

El parser retorna un array vacío: `[]`

### Caso 3: Formato de array

Si el webhook en el futuro devuelve un array de objetos, el parser lo detecta y lo retorna tal cual sin procesamiento adicional.

## 🔧 Configuración del Servicio

El parsing se realiza en `src/app/core/http/linkedin.service.ts`:

```typescript
private parseWebhookResponse(response: any): WebhookResponse[] {
  // 1. Detectar si ya es array
  if (Array.isArray(response)) {
    return response;
  }

  // 2. Extraer strings
  const nombresString = response['respuesta-nombre'] || '';
  const lugarString = response['respuesta-lugar'] || '';
  const urlsString = response['respuesta-urllinkedin'] || '';

  // 3. Dividir por comas
  const nombres = nombresString.split(',').map(n => n.trim()).filter(n => n.length > 0);
  const urls = urlsString.split(',').map(u => u.trim()).filter(u => u.length > 0);

  // 4. Crear array de objetos individuales
  const results: WebhookResponse[] = [];
  const maxLength = Math.max(nombres.length, urls.length);
  
  for (let i = 0; i < maxLength; i++) {
    results.push({
      'respuesta-nombre': nombres[i] || 'Sin nombre',
      'respuesta-lugar': lugarString,
      'respuesta-urllinkedin': urls[i] || '#'
    });
  }

  return results;
}
```

## 🧪 Pruebas

### Caso de prueba exitoso

**Input:**
```
Perfil: Frontend Developer
Lugar: aguascalientes
```

**Response esperada:**
- Objeto con strings separados por comas
- Mínimo 1 resultado
- URLs válidas de LinkedIn

**Output esperado:**
- Array de 10 objetos (según el ejemplo)
- Cada objeto con nombre completo, lugar y URL
- Tabla renderizada con todos los resultados

### Caso de prueba sin resultados

**Input:**
```
Perfil: xyz123invalid
Lugar: lugar-inexistente
```

**Response esperada:**
```json
{
  "respuesta-nombre": "",
  "respuesta-lugar": "lugar-inexistente",
  "respuesta-urllinkedin": ""
}
```

**Output esperado:**
- Array vacío: `[]`
- Mensaje: "Sin resultados"

## 📝 Notas Técnicas

1. **Separador**: Los datos están separados por comas (`,`)
2. **Orden**: El orden de nombres y URLs debe coincidir
3. **Espacios**: Se eliminan automáticamente con `trim()`
4. **Encoding**: UTF-8 para caracteres especiales (acentos, ñ)
5. **Lugar**: Es el mismo para todos los resultados de una búsqueda

## 🔮 Futuras Mejoras

- [ ] Detectar diferentes separadores (`;`, `|`, etc.)
- [ ] Validación de formato de URLs
- [ ] Extracción de título del puesto del campo nombre
- [ ] Cache de resultados para búsquedas repetidas
- [ ] Paginación si hay más de 100 resultados

---

**Última actualización**: 2025-10-07  
**Desarrollado por**: Samael Hernández

