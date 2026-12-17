export const API=(import.meta.env.VITE_API_URL||'/api').replace(/\/$/,'');
export function assetUrl(value){
  if(!value)return '';
  if(value.startsWith('/api/'))return API+value.slice(4);
  return value;
}
export async function request(path,{method='GET',body,token,signal}={}){
  const headers={};
  if(token)headers.Authorization='Bearer '+token;
  if(body!==undefined&&!(body instanceof FormData))headers['Content-Type']='application/json';
  const r=await fetch(API+path,{method,headers,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body),signal});
  if(r.status===204)return null;
  const raw=await r.text();
  let data;
  try{data=JSON.parse(raw);}catch{throw Object.assign(new Error('The API is unavailable or returned an unexpected response.'),{status:r.status});}
  if(!r.ok)throw Object.assign(new Error(data.message||'Request failed'),{status:r.status});
  return data;
}
