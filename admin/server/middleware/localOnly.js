export const DEFAULT_ALLOWED_HOSTS = ['127.0.0.1:3001', '127.0.0.1'];
export const DEFAULT_ALLOWED_ORIGINS = ['http://127.0.0.1:5174'];

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function createLocalOnlyMiddleware({
  allowedHosts = DEFAULT_ALLOWED_HOSTS,
  allowedOrigins = DEFAULT_ALLOWED_ORIGINS,
  allowDynamicLoopbackPortForTests = false
} = {}) {
  const hostSet = new Set(allowedHosts.map((h) => h.toLowerCase()));
  const originSet = new Set(allowedOrigins.map((o) => o.toLowerCase()));

  return function localOnly(req, res, next) {
    const rawHost = String(req.headers.host || '').toLowerCase().trim();
    const isLoopbackHost = allowDynamicLoopbackPortForTests
      ? /^127\.0\.0\.1(:\d+)?$/.test(rawHost)
      : hostSet.has(rawHost);

    if (!rawHost || !isLoopbackHost) {
      return res.status(403).json({
        error: 'Acceso rechazado: encabezado Host no permitido para la API local.'
      });
    }

    const rawOrigin = req.headers.origin ? String(req.headers.origin).toLowerCase().trim() : '';
    const isAllowedOrigin = rawOrigin !== '' && originSet.has(rawOrigin);

    if (rawOrigin !== '' && !isAllowedOrigin) {
      return res.status(403).json({
        error: 'Acceso rechazado: origen no autorizado.'
      });
    }

    if (WRITE_METHODS.has(req.method.toUpperCase()) && !isAllowedOrigin) {
      return res.status(403).json({
        error: 'Acceso rechazado: las operaciones de escritura requieren el origen local del panel administrativo.'
      });
    }

    if (isAllowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }

    if (req.method.toUpperCase() === 'OPTIONS') {
      if (!isAllowedOrigin) {
        return res.status(403).json({ error: 'Origen no autorizado en preflight.' });
      }
      return res.status(204).end();
    }

    return next();
  };
}
