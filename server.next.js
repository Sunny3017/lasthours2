const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const next = require('next');
const port = parseInt(process.env.PORT, 10) || 3000;
const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
app.prepare().then(() => {
  const server = express();
  server.all('*', (req, res) => handle(req, res));
  server.listen(port, () => {
    console.log(`Next.js running in ${process.env.NODE_ENV} mode on port ${port}`);
  });
});
