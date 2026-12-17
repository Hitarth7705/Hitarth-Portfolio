import { z } from 'zod';
const str = (max=200) => z.string().trim().max(max);
const required = (max=200) => str(max).min(1);
const media = z.string().trim().max(2048).refine(v => v === '' || /^\/api\/media\/[a-f\d]{24}$/i.test(v) || isHttp(v), 'Use an HTTP(S) URL or uploaded file');
const url = z.string().trim().max(2048).refine(v => v === '' || isHttp(v), 'Use an HTTP(S) URL');
function isHttp(v) { try { const u = new URL(v); return ['https:','http:'].includes(u.protocol) && Boolean(u.hostname) && !u.username && !u.password; } catch { return false; } }
const email = z.string().trim().email().max(254);
const optionalEmail = z.union([z.literal(''),email]);
const education = z.object({title:required(),subtitle:str(),period:str(100),description:str(2000)}).strict();
export const sections = {
  profile: z.object({name:required(120),headline:required(),tagline:required(250),bio:required(4000),location:str(120),availability:str(100),photoUrl:media,resumeUrl:media,github:url,linkedin:url,email:optionalEmail,instagram:url,education:z.array(education).max(30)}).strict(),
  projects: z.array(z.object({slug:required(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),title:required(),category:required(80),summary:required(400),description:required(10000),stack:z.array(required(60)).max(25),github:url,demo:url,imageUrl:media,visual:z.enum(['code','museum','finance','community','generic']),status:required(80),featured:z.boolean(),order:z.number().int().min(0).max(9999)}).strict()).max(100).refine(a=>new Set(a.map(x=>x.slug)).size===a.length,'Project slugs must be unique'),
  skills: z.array(z.object({name:required(80),group:required(80)}).strict()).max(150),
  certifications: z.array(z.object({title:required(),issuer:required(),date:str(100),url:url,imageUrl:media}).strict()).max(80),
  experience: z.array(z.object({title:required(),organization:required(),period:required(100),description:required(4000)}).strict()).max(50),
  posts: z.array(z.object({slug:required(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),title:required(),summary:required(400),content:required(30000),date:str(100),published:z.boolean()}).strict()).max(50).refine(a=>new Set(a.map(x=>x.slug)).size===a.length,'Post slugs must be unique')
};
export const contactSchema=z.object({name:required(120),email,subject:required(180),message:required(5000),website:str(200).optional().default('')}).strict();
export const loginSchema=z.object({email,password:z.string().min(1).max(128)}).strict();
export function validateSection(section,data) {
  if (!Object.hasOwn(sections, section)) throw Object.assign(new Error('Unknown section'),{status:404});
  return sections[section].parse(data);
}
export function detectMedia(buffer) {
  if (buffer.subarray(0,5).toString()==='%PDF-') return 'application/pdf';
  if (buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
  if (buffer[0]===255 && buffer[1]===216 && buffer[2]===255) return 'image/jpeg';
  if (buffer.subarray(0,4).toString()==='RIFF' && buffer.subarray(8,12).toString()==='WEBP') return 'image/webp';
  return null;
}
