import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import mongoose from 'mongoose';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {ZodError} from 'zod';
import {config} from './config.js';
import {Admin,Portfolio,Message,Media,Visit} from './models.js';
import {ensurePortfolio,publicPortfolio} from './content.js';
import {contactSchema,loginSchema,validateSection,detectMedia} from './validation.js';
import {issueToken,requireAdmin} from './auth.js';
import {notifyContact} from './email.js';
import {githubRepos} from './github.js';
const limit=(max,windowMs)=>rateLimit({limit:max,windowMs,standardHeaders:'draft-7',legacyHeaders:false,message:{message:'Too many requests. Please try again later.'}});
const objectId=(req,res,next)=>mongoose.isValidObjectId(req.params.id)?next():res.status(400).json({message:'Invalid ID'});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:8*1024*1024,files:1}});
export function createApp(){
  const app=express();
  if(config.trustProxy>0)app.set('trust proxy',config.trustProxy);
  app.disable('x-powered-by');
  app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'},contentSecurityPolicy:{directives:{
    defaultSrc:["'self'"],scriptSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'","https://fonts.googleapis.com"],fontSrc:["'self'","https://fonts.gstatic.com"],imgSrc:["'self'","data:","https:"],connectSrc:["'self'"],upgradeInsecureRequests:null
  }}}));
  app.use(cors({origin(origin,cb){if(!origin||config.origins.includes(origin))return cb(null,true);return cb(Object.assign(new Error('Origin not allowed'),{status:403}));}}));
  app.use('/api',limit(250,60*1000));
  app.use(express.json({limit:'2mb'}));
  app.get('/api/health',(_req,res)=>res.status(mongoose.connection.readyState===1?200:503).json({ok:mongoose.connection.readyState===1}));
  app.get('/api/portfolio',async(_req,res)=>res.json(publicPortfolio(await ensurePortfolio())));
  app.get('/api/github',limit(20,60*1000),async(_req,res)=>{
    try{const doc=await ensurePortfolio();res.json({repos:await githubRepos(doc.profile)});}
    catch{res.status(503).json({message:'GitHub is temporarily unavailable.'});}
  });
  app.post('/api/contact',limit(5,15*60*1000),async(req,res)=>{
    const {website,...data}=contactSchema.parse(req.body);
    if(website) return res.status(201).json({message:'Thanks for reaching out!'});
    const saved=await Message.create(data);
    notifyContact(saved).catch(e=>console.warn('Contact email failed:',e.message));
    res.status(201).json({message:'Thanks for reaching out! Your message has been received.'});
  });
  app.post('/api/visits',limit(30,60*1000),async(_req,res)=>{
    const day=new Date().toISOString().slice(0,10);
    try{await Visit.updateOne({day},{$inc:{count:1}},{upsert:true});}catch(err){if(err.code!==11000)throw err;await Visit.updateOne({day},{$inc:{count:1}});}
    res.sendStatus(204);
  });
  app.get('/api/media/:id',objectId,async(req,res)=>{
    const media=await Media.findById(req.params.id);
    if(!media)return res.status(404).json({message:'File not found'});
    res.type(media.mime).set('Cache-Control','public,max-age=86400');
    if(media.mime==='application/pdf')res.attachment(media.filename).type(media.mime);
    res.send(media.bytes);
  });
  app.post('/api/admin/login',limit(8,15*60*1000),async(req,res)=>{
    const {email,password}=loginSchema.parse(req.body);
    const user=await Admin.findOne({email:email.toLowerCase()}).select('+passwordHash');
    if(!user||!await bcrypt.compare(password,user.passwordHash))return res.status(401).json({message:'Incorrect email or password.'});
    res.json({token:issueToken(user),email:user.email});
  });
  app.use('/api/admin',requireAdmin);
  app.get('/api/admin/portfolio',async(_req,res)=>{
    const doc=await ensurePortfolio();
    const {profile,projects,skills,certifications,experience,posts}=doc;
    res.json({profile,projects,skills,certifications,experience,posts});
  });
  app.put('/api/admin/portfolio/:section',async(req,res)=>{
    const data=validateSection(req.params.section,req.body);
    await ensurePortfolio();
    await Portfolio.updateOne({key:'main'},{$set:{[req.params.section]:data}});
    res.json({message:'Changes saved.',data});
  });
  app.get('/api/admin/messages',async(req,res)=>{
    const page=Math.max(1,Math.min(10000,Number.parseInt(req.query.page)||1));
    const [items,total]=await Promise.all([Message.find().sort({createdAt:-1}).skip((page-1)*30).limit(30).lean(),Message.countDocuments()]);
    res.json({items,total,page});
  });
  app.patch('/api/admin/messages/:id',objectId,async(req,res)=>{
    if(typeof req.body.read!=='boolean')return res.status(400).json({message:'read must be a boolean'});
    const item=await Message.findByIdAndUpdate(req.params.id,{$set:{read:req.body.read}},{new:true});
    if(!item)return res.status(404).json({message:'Message not found'});
    res.json(item);
  });
  app.delete('/api/admin/messages/:id',objectId,async(req,res)=>{
    if(!await Message.findByIdAndDelete(req.params.id))return res.status(404).json({message:'Message not found'});
    res.sendStatus(204);
  });
  app.get('/api/admin/stats',async(_req,res)=>{
    const since=new Date();since.setUTCDate(since.getUTCDate()-29);
    const [visits,totalVisits,messages,unread]=await Promise.all([
      Visit.find({day:{$gte:since.toISOString().slice(0,10)}}).sort({day:1}).lean(),
      Visit.aggregate([{$group:{_id:null,count:{$sum:'$count'}}}]),
      Message.countDocuments(),Message.countDocuments({read:false})
    ]);
    res.json({visits,totalVisits:totalVisits[0]?.count||0,messages,unread});
  });
  app.post('/api/admin/media',upload.single('file'),async(req,res)=>{
    if(!req.file)return res.status(400).json({message:'Choose a file.'});
    const mime=detectMedia(req.file.buffer);
    if(!mime)return res.status(400).json({message:'Only PNG, JPEG, WebP and PDF are accepted.'});
    const filename=path.basename(req.file.originalname).replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,120)||'upload';
    const saved=await Media.create({filename,mime,bytes:req.file.buffer});
    res.status(201).json({url:'/api/media/'+saved._id,mime,filename});
  });
  app.get('/api/admin/media',async(_req,res)=>res.json(await Media.find().select('-bytes').sort({createdAt:-1}).limit(100).lean()));
  app.delete('/api/admin/media/:id',objectId,async(req,res)=>{
    const data=await Portfolio.findOne({key:'main'}).lean();
    if(data&&JSON.stringify(data).includes('/api/media/'+req.params.id))return res.status(409).json({message:'Remove this file from portfolio content before deleting it.'});
    if(!await Media.findByIdAndDelete(req.params.id))return res.status(404).json({message:'File not found'});
    res.sendStatus(204);
  });
  app.use('/api',(_req,res)=>res.status(404).json({message:'API route not found'}));
  const dist=fileURLToPath(new URL('../../frontend/dist/',import.meta.url));
  if(existsSync(dist)){
    app.use(express.static(dist));
    app.get('/{*path}',(_req,res)=>res.sendFile(path.join(dist,'index.html')));
  }
  app.use((err,_req,res,_next)=>{
    if(err instanceof ZodError)return res.status(400).json({message:err.issues.map(e=>[e.path.join('.'),e.message].filter(Boolean).join(': ')).join('; ')});
    if(err instanceof multer.MulterError)return res.status(400).json({message:err.code==='LIMIT_FILE_SIZE'?'Maximum file size is 8 MB.':err.message});
    const status=err.status||500;
    if(status>=500)console.error(err);
    res.status(status).json({message:status>=500?'Something went wrong on the server.':err.message});
  });
  return app;
}
