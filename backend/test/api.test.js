// HTTP smoke tests with model methods replaced by in-memory fixtures.
// These verify routing and authorization logic, not MongoDB persistence.
import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import {createApp} from '../src/app.js';
import {config} from '../src/config.js';
import {defaults} from '../src/content.js';
import {Portfolio,Admin,Message,Visit} from '../src/models.js';
test('HTTP API: public content, contact, login, protected updates and visits',async(t)=>{
  config.jwtSecret='test-only-long-secret-not-for-production-123456';
  const id='507f1f77bcf86cd799439011';
  let stored=structuredClone(defaults),sent=null,visits=0;
  const hash=await bcrypt.hash('test-password-1234',4);
  t.mock.method(Portfolio,'findOneAndUpdate',async()=>stored);
  t.mock.method(Portfolio,'updateOne',async(_filter,update)=>{stored={...stored,...update.$set};});
  t.mock.method(Admin,'findOne',()=>({select:async()=>({_id:id,email:'test@example.com',passwordHash:hash})}));
  t.mock.method(Admin,'exists',async()=>({_id:id}));
  t.mock.method(Message,'create',async data=>{sent=data;return data;});
  t.mock.method(Visit,'updateOne',async()=>{visits++;});
  const server=createApp().listen(0,'127.0.0.1');
  await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port+'/api';
  const call=(path,{method='GET',body,token}={})=>fetch(base+path,{method,headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  assert.equal((await call('/health')).status,503);
  assert.equal((await (await call('/portfolio')).json()).profile.name,defaults.profile.name);
  assert.equal((await call('/admin/portfolio')).status,401);
  assert.equal((await call('/admin/login',{method:'POST',body:{email:'test@example.com',password:'wrong'}})).status,401);
  const login=await call('/admin/login',{method:'POST',body:{email:'test@example.com',password:'test-password-1234'}});
  assert.equal(login.status,200);const {token}=await login.json();
  assert.equal((await call('/admin/portfolio',{token})).status,200);
  assert.equal((await call('/admin/portfolio/profile',{method:'PUT',token,body:{...defaults.profile,headline:'Updated developer'}})).status,200);
  assert.equal((await (await call('/portfolio')).json()).profile.headline,'Updated developer');
  assert.equal((await call('/contact',{method:'POST',body:{name:'Visitor',email:'visitor@example.com',subject:'Hello',message:'Great portfolio',website:''}})).status,201);
  assert.equal(sent.name,'Visitor');
  assert.equal((await call('/visits',{method:'POST'})).status,204);assert.equal(visits,1);
  assert.equal((await call('/admin/portfolio/projects',{method:'PUT',token,body:[defaults.projects[0],defaults.projects[0]]})).status,400);
});
