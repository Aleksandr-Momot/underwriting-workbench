const app = require('./app');

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => console.log(`Mock API listening on http://localhost:${port}`));
