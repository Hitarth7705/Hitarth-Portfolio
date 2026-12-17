import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {config,assertConfig} from './config.js';
import {Admin} from './models.js';
import {ensurePortfolio} from './content.js';
import {loginSchema} from './validation.js';
try{
  assertConfig();
  const {email,password}=loginSchema.parse({email:process.env.ADMIN_EMAIL||'',password:process.env.ADMIN_PASSWORD||''});
  if(password.length<12 || Buffer.byteLength(password)>72)throw new Error('ADMIN_PASSWORD must be at least 12 characters and at most 72 UTF-8 bytes.');
  if(await mongoose.connect(config.mongoUri,{serverSelectionTimeoutMS:10000})){
    await ensurePortfolio();
    const normalized=email.toLowerCase();
    if(await Admin.exists({email:normalized})) {
      if(process.argv.includes('--reset-password')){
        await Admin.updateOne({email:normalized},{$set:{passwordHash:await bcrypt.hash(password,12)}});
        console.log('Admin password updated. Rotate JWT_SECRET to revoke existing sessions.');
      }else console.log('Admin already exists. No password changes made.');
    }else{
      await Admin.create({email:normalized,passwordHash:await bcrypt.hash(password,12)});
      console.log('Admin created.');
    }
    console.log('Portfolio content is ready. Existing edits are preserved.');
  }
}catch(err){console.error('Seed failed:',err.message);process.exitCode=1;}
finally{await mongoose.disconnect();}
