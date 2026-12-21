const { put } = require('@vercel/blob');

async function readBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const body = await readBody(req);
    if (!body.length) return res.status(400).json({ error: 'empty' });
    const blob = await put('images/machine.jpg', body, {
      access: 'public',
      addRandomSuffix: true,
      contentType: 'image/jpeg',
    });
    res.status(200).json({ url: blob.url });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
