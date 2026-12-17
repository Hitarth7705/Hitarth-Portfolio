import {readFile} from 'node:fs/promises';
import {Portfolio} from './models.js';
import {validateSection} from './validation.js';
export const defaults=JSON.parse(await readFile(new URL('../../frontend/src/data/portfolio.json',import.meta.url),'utf8'));
for (const [key,value] of Object.entries(defaults)) validateSection(key,value);
export async function ensurePortfolio(){
  return Portfolio.findOneAndUpdate({key:'main'},{$setOnInsert:{...defaults,key:'main'}},{upsert:true,new:true,setDefaultsOnInsert:true});
}
export function publicPortfolio(doc){
  const {profile,projects,skills,certifications,experience,posts}=doc;
  return {profile,projects,skills,certifications,experience,posts:posts.filter(p=>p.published)};
}
