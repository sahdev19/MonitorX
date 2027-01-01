import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { startWorker } from './workers/monitorWorker.js';

if (!env.mongoUri || !env.jwtSecret || env.jwtSecret.length < 32) {
  console.error('Set MONGO_URI and a JWT_SECRET of 32+ characters in backend/.env');
  process.exit(1);
}
await connectDB(env.mongoUri);
startWorker();
app.listen(env.port, () => console.log(`Server running on http://localhost:${env.port}`));
