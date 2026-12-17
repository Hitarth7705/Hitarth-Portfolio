import jwt from 'jsonwebtoken';
import {config} from './config.js';
import {Admin} from './models.js';
export function issueToken(admin){
  return jwt.sign({role:'admin'},config.jwtSecret,{subject:String(admin._id),expiresIn:'4h',algorithm:'HS256',issuer:'hitarth-portfolio'});
}
export async function requireAdmin(req,res,next){
  try{
    const header=req.get('authorization')||'';
    if(!header.startsWith('Bearer ')) return res.status(401).json({message:'Please sign in.'});
    const payload=jwt.verify(header.slice(7),config.jwtSecret,{algorithms:['HS256'],issuer:'hitarth-portfolio'});
    if(payload.role!=='admin'||!await Admin.exists({_id:payload.sub})) return res.status(401).json({message:'Invalid session.'});
    next();
  }catch{return res.status(401).json({message:'Session expired or invalid. Sign in again.'});}
}
