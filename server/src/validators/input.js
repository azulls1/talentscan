// ===================================
// Input Validation & Sanitization
// ===================================

export function validateInput(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Cuerpo inválido', code: 'INVALID_BODY' };
  }

  const { perfil, lugar } = body;

  if (!perfil || typeof perfil !== 'string' || perfil.trim().length === 0) {
    return { valid: false, error: 'El campo "perfil" es requerido', code: 'MISSING_PERFIL' };
  }

  if (!lugar || typeof lugar !== 'string' || lugar.trim().length === 0) {
    return { valid: false, error: 'El campo "lugar" es requerido', code: 'MISSING_LUGAR' };
  }

  if (perfil.length > 100 || lugar.length > 100) {
    return { valid: false, error: 'Máximo 100 caracteres', code: 'INPUT_TOO_LONG' };
  }

  if (/<script|javascript:|on\w+=/i.test(perfil) || /<script|javascript:|on\w+=/i.test(lugar)) {
    return { valid: false, error: 'Caracteres no permitidos', code: 'DANGEROUS_INPUT' };
  }

  return { valid: true };
}

export function sanitize(str) {
  return str.trim().replace(/[<>]/g, '').substring(0, 100);
}
