import dotenv from 'dotenv';
dotenv.config();
export const config={
  port:Number(process.env.PORT||5000),
  mongoUri:process.env.MONGO_URI,
  jwtSecret:process.env.JWT_SECRET,
  origins:(process.env.CLIENT_ORIGINS||'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173').split(',').map(s=>s.trim()).filter(Boolean),
  trustProxy:Number(process.env.TRUST_PROXY||0)
};
export function assertConfig() {
  if (!config.mongoUri) throw new Error('Set MONGO_URI in backend/.env');
  if (!config.jwtSecret||config.jwtSecret.length<32||config.jwtSecret.includes('REPLACE_WITH')) throw new Error('Set JWT_SECRET to a unique random secret (32+ characters)');
}
