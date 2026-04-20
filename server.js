const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const PALETTE_PATH = process.env.PALETTE_PATH || path.join(__dirname, 'data', 'palette.json');

app.use(express.json({ limit: '64kb' }));

app.get('/api/palette', (req, res) => {
  fs.readFile(PALETTE_PATH, 'utf8', (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') return res.json({});
      return res.status(500).json({ error: err.message });
    }
    res.type('application/json').send(data);
  });
});

app.put('/api/palette', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'JSON body required' });
  }
  const payload = JSON.stringify(body, null, 2);
  fs.mkdir(path.dirname(PALETTE_PATH), { recursive: true }, mkErr => {
    if (mkErr) return res.status(500).json({ error: mkErr.message });
    fs.writeFile(PALETTE_PATH, payload, err => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true });
    });
  });
});

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
  res.redirect('/index.html');
});

app.listen(PORT, () => {
  console.log(`Cocktail Cartography listening on port ${PORT} (palette: ${PALETTE_PATH})`);
});
