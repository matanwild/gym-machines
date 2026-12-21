const { put, list } = require('@vercel/blob');

const PATH = 'data/machines.json';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: PATH });
      const file = blobs.find(b => b.pathname === PATH);
      if (!file) return res.status(404).json({ error: 'not found' });
      const r = await fetch(`${file.url}?t=${Date.now()}`);
      return res.status(200).json(await r.json());
    }
    if (req.method === 'POST') {
      const data = req.body;
      const valid = Array.isArray(data) && data.every(m =>
        m && typeof m.name === 'string' && typeof m.weight === 'string' && typeof m.image === 'string');
      if (!valid) return res.status(400).json({ error: 'bad data' });
      const clean = data.map(({ name, image, weight }) => ({ name, image, weight }));
      await put(PATH, JSON.stringify(clean), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
        cacheControlMaxAge: 60,
      });
      return res.status(200).json({ ok: true });
    }
    res.status(405).end();
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
