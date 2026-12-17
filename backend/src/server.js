import mongoose from 'mongoose';
import dns from "node:dns";
import {config,assertConfig} from './config.js';
import {createApp} from './app.js';
import {ensurePortfolio} from './content.js';
try{
  assertConfig();
  // Fix MongoDB Atlas DNS resolution on the local network
if (process.env.USE_CUSTOM_DNS === "true") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
  dns.promises.setServers(["8.8.8.8", "1.1.1.1"]);
}
  await mongoose.connect(config.mongoUri,{serverSelectionTimeoutMS:10000});
  await ensurePortfolio();
  const server=createApp().listen(config.port,'0.0.0.0',()=>console.log('Portfolio API running on port '+config.port));
  for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(async()=>{await mongoose.disconnect();process.exit(0);}));
}catch(err){console.error('Startup failed:',err.message);await mongoose.disconnect();process.exit(1);}
