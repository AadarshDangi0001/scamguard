import 'dotenv/config';
import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;

// On Vercel the app is exported as a serverless function, locally we listen on a port
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`ScamGuard AI API running on http://localhost:${PORT}`);
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.startsWith('your_')) {
      console.warn('! GEMINI_API_KEY is not set - add it to backend/.env');
    }
  });
}

export default app;
