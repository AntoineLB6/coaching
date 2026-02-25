import express from 'express';
import { join } from 'path';

const app = express();

const distFolder = join(__dirname, '../../../../frontend/browser');
app.use(express.static(distFolder));

app.get(/(.*)/, (req, res) => {
  res.sendFile(join(distFolder, 'index.html'));
});

const port = process.env.PORT || 4200;
app.listen(port, () => {
  console.log(`Frontend server running on http://localhost:${port}`);
});
