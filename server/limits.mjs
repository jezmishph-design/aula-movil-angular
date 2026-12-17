// Límite por proceso/IP, para una API de demostración de una sola instancia.
export function rateLimit({ limit, windowMs = 60000, clock = Date.now }) {
  const buckets = new Map();
  return (req, res, next) => {
    const now = clock();
    for (const [key, bucket] of buckets) if (bucket.reset <= now) buckets.delete(key);
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const bucket = buckets.get(key) ?? { count: 0, reset: now + windowMs };
    bucket.count += 1;
    buckets.set(key, bucket);
    if (bucket.count > limit) {
      res.set('Retry-After', String(Math.max(1, Math.ceil((bucket.reset - now) / 1000))));
      return res.status(429).json({ error: 'Demasiadas solicitudes. Intenta de nuevo en un minuto.' });
    }
    next();
  };
}
