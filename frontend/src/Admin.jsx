import React,{useEffect,useState} from 'react';
import {Link,NavLink,Routes,Route,Navigate,useNavigate} from 'react-router-dom';
import {LayoutDashboard,UserRound,FolderKanban,Layers3,Award,Briefcase,BookOpen,Mail,Image,LogOut,ArrowUpRight,Plus,Trash2,Save,ChevronDown,ChevronUp,Menu,X,Check,Upload,Copy,RefreshCw} from 'lucide-react';
import {request,assetUrl} from './api';
const sections=[
  ['profile','Profile & education',UserRound],['projects','Projects',FolderKanban],['skills','Skills',Layers3],['certifications','Certifications',Award],['experience','Experience',Briefcase],['posts','Journal',BookOpen]
];
const descriptors={
  profile:[['name','Full name'],['headline','Headline'],['tagline','Tagline'],['bio','Biography','textarea'],['location','Location'],['availability','Availability'],['photoUrl','Profile photo','image'],['resumeUrl','Resume PDF','pdf'],['github','GitHub URL','url'],['linkedin','LinkedIn URL','url'],['email','Public email','email'],['instagram','Instagram URL','url']],
  education:[['title','Degree'],['subtitle','Institution or subtitle'],['period','Period'],['description','Description','textarea']],
  projects:[['title','Title'],['slug','URL slug'],['category','Category'],['summary','Short summary','textarea'],['description','Full description','textarea'],['stack','Technologies (comma separated)','list'],['github','GitHub URL','url'],['demo','Live demo URL','url'],['imageUrl','Screenshot','image'],['visual','Fallback preview','select',['code','museum','finance','community','generic']],['status','Status'],['featured','Featured on homepage','checkbox'],['order','Display order','number']],
  skills:[['name','Skill name'],['group','Group']],
  certifications:[['title','Certificate title'],['issuer','Issuer'],['date','Date'],['url','Verification link','url'],['imageUrl','Certificate image','image']],
  experience:[['title','Role'],['organization','Organization'],['period','Period'],['description','Description','textarea']],
  posts:[['title','Title'],['slug','URL slug'],['summary','Summary','textarea'],['content','Article (plain text)','textarea'],['date','Publication date'],['published','Publicly visible','checkbox']]
};
const blank={
  education:{title:'',subtitle:'',period:'',description:''},
  projects:{title:'',slug:'',category:'',summary:'',description:'',stack:[],github:'',demo:'',imageUrl:'',visual:'generic',status:'In development',featured:false,order:100},
  skills:{name:'',group:'Frontend'},
  certifications:{title:'',issuer:'',date:'',url:'',imageUrl:''},
  experience:{title:'',organization:'',period:'',description:''},
  posts:{title:'',slug:'',summary:'',content:'',date:new Date().toISOString().slice(0,10),published:false}
};
function useAdmin(){
  const [token,setToken]=useState(()=>sessionStorage.getItem('hp_admin_token')||'');
  function logout(){sessionStorage.removeItem('hp_admin_token');setToken('');}
  async function call(path,options={}){
    try{return await request('/admin'+path,{...options,token});}catch(e){if(e.status===401)logout();throw e;}
  }
  function login(t){sessionStorage.setItem('hp_admin_token',t);setToken(t);}
  return {token,login,logout,call};
}
function Login({login}){
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{const r=await request('/admin/login',{method:'POST',body:{email,password}});login(r.token);}catch(e){setError(e.message);}finally{setBusy(false);}}
  return <main className="admin-login"><Link className="brand" to="/"><img src="/mark.svg" width="42" alt=""/><span>hitarth<span>.</span></span></Link><div className="card"><h1>Admin sign in<span>.</span></h1><p>Use the private admin account created by the seed command.</p><form className="form" onSubmit={submit}><label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="button primary" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowUpRight size={18}/></button>{error&&<p role="alert" className="error">{error}</p>}</form><Link to="/" className="text-link">← Back to portfolio</Link></div></main>;
}
function UploadField({value,onChange,call,kind}){
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  async function upload(e){const file=e.target.files?.[0];if(!file)return;setError('');setBusy(true);try{
    if(file.size>8*1024*1024)throw new Error('Maximum file size is 8 MB.');
    const form=new FormData();form.append('file',file);
    const r=await call('/media',{method:'POST',body:form});
    if((kind==='pdf'&&r.mime!=='application/pdf')||(kind==='image'&&!r.mime.startsWith('image/')))throw new Error('Incorrect file type. Remove the unused upload in Media.');
    onChange(r.url);
  }catch(e){setError(e.message);}finally{setBusy(false);e.target.value='';}}
  return <><div className="upload-field"><input value={value} onChange={e=>onChange(e.target.value)} placeholder="https://… or upload a file"/><label className="upload-button"><Upload size={16}/>{busy?'Uploading…':'Upload'}<input type="file" disabled={busy} accept={kind==='pdf'?'application/pdf':'image/png,image/jpeg,image/webp'} onChange={upload}/></label></div>{value&&kind==='image'&&<img className="admin-thumb" src={assetUrl(value)} alt="Uploaded preview"/>}{value&&kind==='pdf'&&<a className="text-link" target="_blank" rel="noreferrer" href={assetUrl(value)}>View PDF <ArrowUpRight size={14}/></a>}{error&&<span className="error">{error}</span>}</>;
}
function Field({desc,value,onChange,call}){
  const [key,label,type='text',opts]=desc;
  const [listText,setListText]=useState(()=>type==='list'?(value||[]).join(', '):'');
  if(type==='checkbox')return <label className="check-label"><input type="checkbox" checked={Boolean(value)} onChange={e=>onChange(e.target.checked)}/>{label}</label>;
  if(type==='list')return <label>{label}<input key="list" value={listText} onChange={e=>{setListText(e.target.value);onChange(e.target.value.split(',').map(s=>s.trim()).filter(Boolean));}}/><span className="small-muted">Use commas between values.</span></label>;
  return <div className={'field '+(type==='textarea'?'full-field':'')}><label>{label}{type==='textarea'?<textarea rows={key==='content'?12:4} value={value||''} onChange={e=>onChange(e.target.value)}/>:type==='select'?<select value={value} onChange={e=>onChange(e.target.value)}>{opts.map(o=><option key={o}>{o}</option>)}</select>:type==='image'||type==='pdf'?null:<input type={type==='number'?'number':type==='email'?'email':type==='url'?'url':'text'} min={type==='number'?0:undefined} max={type==='number'?9999:undefined} value={value??''} onChange={e=>onChange(type==='number'?Number(e.target.value):e.target.value)}/>}</label>{(type==='image'||type==='pdf')&&<UploadField value={value||''} onChange={onChange} call={call} kind={type}/>}</div>;
}
function ItemEditor({section,items,setItems,call}){
  const [expanded,setExpanded]=useState(0);
  function update(i,key,value){setItems(items.map((item,j)=>j===i?{...item,[key]:value}:item));}
  function move(i,dir){const next=[...items];[next[i],next[i+dir]]=[next[i+dir],next[i]];setItems(next);setExpanded(i+dir);}
  return <div className="admin-items">{items.map((item,i)=><div className="admin-item" key={i}><div className="item-head"><button type="button" className="item-toggle" onClick={()=>setExpanded(expanded===i?-1:i)}>{expanded===i?<ChevronUp size={18}/>:<ChevronDown size={18}/>}<strong>{item.title||item.name||'Untitled item'}</strong></button><div className="item-actions"><button type="button" title="Move up" disabled={i===0} onClick={()=>move(i,-1)}><ChevronUp size={17}/></button><button type="button" title="Move down" disabled={i===items.length-1} onClick={()=>move(i,1)}><ChevronDown size={17}/></button><button type="button" title="Remove item" onClick={()=>{if(confirm('Remove this item? Save changes to publish the removal.')){setItems(items.filter((_,j)=>j!==i));setExpanded(-1);}}}><Trash2 size={17}/></button></div></div>{expanded===i&&<div className="admin-fields">{descriptors[section].map(d=><Field key={d[0]} desc={d} value={item[d[0]]} call={call} onChange={v=>update(i,d[0],v)}/>)}</div>}</div>)}<button type="button" className="button secondary" onClick={()=>{setItems([...items,structuredClone(blank[section])]);setExpanded(items.length);}}><Plus size={18}/> Add {section==='education'?'education':section==='skills'?'skill':section==='posts'?'article':'item'}</button></div>;
}
function Editor({section,call}){
  const [value,setValue]=useState(null),[baseline,setBaseline]=useState(''),[status,setStatus]=useState({busy:false,text:'',error:false}),[loading,setLoading]=useState(true);
  const changed=value!==null&&JSON.stringify(value)!==baseline;
  async function load(){setLoading(true);setStatus({busy:false,text:'',error:false});try{const d=await call('/portfolio');setValue(d[section]);setBaseline(JSON.stringify(d[section]));}catch(e){setStatus({busy:false,text:e.message,error:true});}finally{setLoading(false);}}
  useEffect(()=>{load();},[section]);
  useEffect(()=>{const handle=e=>{if(changed){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',handle);return()=>window.removeEventListener('beforeunload',handle);},[changed]);
  async function save(e){e.preventDefault();setStatus({busy:true,text:'',error:false});try{const r=await call('/portfolio/'+section,{method:'PUT',body:value});setValue(r.data);setBaseline(JSON.stringify(r.data));setStatus({busy:false,text:r.message,error:false});}catch(e){setStatus({busy:false,text:e.message,error:true});}}
  const name=sections.find(s=>s[0]===section)?.[1];
  return <><AdminHeading title={name} subtitle="Changes go live after saving."/><div className="admin-panel">{loading?<p>Loading…</p>:value===null?<><p className="error">{status.text}</p><button className="button secondary" onClick={load}>Retry</button></>:<form className="form" onSubmit={save}>{section==='profile'?<><div className="admin-fields">{descriptors.profile.map(d=><Field key={d[0]} desc={d} value={value[d[0]]} call={call} onChange={v=>setValue(p=>({...p,[d[0]]:v}))}/>)}</div><h2>Education</h2><ItemEditor section="education" items={value.education} setItems={v=>setValue(p=>({...p,education:v}))} call={call}/></>:<ItemEditor section={section} items={value} setItems={setValue} call={call}/>}<div className="save-bar"><span className="small-muted">{changed?'Unsaved changes':'All changes saved'}</span><button type="submit" className="button primary" disabled={status.busy||!changed}><Save size={17}/> {status.busy?'Saving…':'Save changes'}</button></div>{status.text&&<p role="status" className={status.error?'error':'success'}>{status.text}</p>}</form>}</div></>;
}
function AdminHeading({title,subtitle}){return <div className="admin-heading"><h1>{title}<span>.</span></h1>{subtitle&&<p>{subtitle}</p>}</div>;}
function Dashboard({call}){
  const [stats,setStats]=useState(null),[content,setContent]=useState(null),[error,setError]=useState('');
  useEffect(()=>{Promise.all([call('/stats'),call('/portfolio')]).then(([s,c])=>{setStats(s);setContent(c);}).catch(e=>setError(e.message));},[]);
  const dates=Array.from({length:30},(_,i)=>{const d=new Date();d.setUTCDate(d.getUTCDate()-29+i);return d.toISOString().slice(0,10);});
  const counts=dates.map(day=>stats?.visits.find(v=>v.day===day)?.count||0);const max=Math.max(1,...counts);
  return <><AdminHeading title="Dashboard" subtitle="Manage your portfolio and see how it is performing."/>{error&&<p className="error">{error}</p>}<div className="admin-stat-grid">{[['Total visits',stats?.totalVisits],['Projects',content?.projects.length],['Messages',stats?.messages],['Unread',stats?.unread]].map(([l,v])=><div className="admin-panel" key={l}><p>{l}</p><strong>{v??'—'}</strong></div>)}</div><div className="admin-panel analytics"><h2>Visits · last 30 days</h2><p>Approximate session visits, not unique people.</p><div className="bar-chart" role="img" aria-label={'Visits by day: '+dates.map((d,i)=>d+': '+counts[i]).join(', ')}>{counts.map((count,i)=><div key={i} className="bar" style={{height:Math.max(2,count/max*100)+'%'}} title={dates[i]+': '+count}/>)}</div><div className="chart-axis"><span>{dates[0]}</span><span>{dates.at(-1)}</span></div></div><div className="admin-panel"><h2>Quick actions</h2><div className="hero-actions"><Link className="button secondary" to="/admin/projects">Edit projects <ArrowUpRight size={16}/></Link><Link className="button secondary" to="/admin/messages">Read messages <ArrowUpRight size={16}/></Link><Link className="button primary" to="/">View website <ArrowUpRight size={16}/></Link></div></div></>;
}
function Inbox({call}){
  const [data,setData]=useState(null),[page,setPage]=useState(1),[err,setErr]=useState('');
  async function load(p=page){try{setErr('');setData(await call('/messages?page='+p));}catch(e){setErr(e.message);}}
  useEffect(()=>{load();},[page]);
  async function act(item,remove){try{if(remove&&!confirm('Delete this message permanently?'))return;await call('/messages/'+item._id,{method:remove?'DELETE':'PATCH',body:remove?undefined:{read:!item.read}});await load();}catch(e){setErr(e.message);}}
  return <><AdminHeading title="Inbox" subtitle="Messages submitted through your contact form."/>{err&&<p className="error">{err}</p>}{!data?<p>Loading…</p>:!data.items.length?<div className="admin-panel"><p>No messages on this page.</p></div>:data.items.map(m=><div className={'admin-panel message '+(!m.read?'unread':'')} key={m._id}><div className="item-head"><h3>{m.subject}</h3><span className="small-muted">{new Date(m.createdAt).toLocaleString()}</span></div><p><strong>{m.name}</strong> · <a href={'mailto:'+m.email}>{m.email}</a></p><p className="long-copy">{m.message}</p><div className="hero-actions"><button className="button secondary" onClick={()=>act(m,false)}>{m.read?'Mark unread':'Mark read'} <Check size={15}/></button><button className="button secondary" onClick={()=>act(m,true)}><Trash2 size={15}/> Delete</button></div></div>)}{data&&<div className="hero-actions"><button className="button secondary" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page} / {Math.max(1,Math.ceil(data.total/30))}</span><button className="button secondary" disabled={page*30>=data.total} onClick={()=>setPage(p=>p+1)}>Next</button></div>}</>;
}
function MediaLibrary({call}){
  const [items,setItems]=useState(null),[error,setError]=useState(''),[copied,setCopied]=useState('');
  async function load(){try{setItems(await call('/media'));}catch(e){setError(e.message);}}
  useEffect(()=>{load();},[]);
  async function remove(id){if(!confirm('Permanently remove this upload?'))return;try{await call('/media/'+id,{method:'DELETE'});load();}catch(e){setError(e.message);}}
  async function copy(url){try{await navigator.clipboard.writeText(url);setCopied(url);}catch{setError('Copy the URL shown under the file manually.');}}
  return <><AdminHeading title="Media" subtitle="Upload your real project screenshots, photo, certificates and resume from their respective content forms."/><div className="admin-panel"><button className="button secondary" onClick={load}><RefreshCw size={16}/> Refresh</button>{error&&<p className="error">{error}</p>}{!items?<p>Loading…</p>:!items.length?<p>No uploads yet.</p>:items.map(item=>{const url='/api/media/'+item._id;return <div className="media-row" key={item._id}>{item.mime.startsWith('image/')?<img src={assetUrl(url)} alt=""/>:<div className="pdf-mark">PDF</div>}<div><strong>{item.filename}</strong><p className="small-muted">{url}</p></div><button className="button secondary" onClick={()=>copy(url)}>{copied===url?<Check size={16}/>:<Copy size={16}/>}</button><button className="button secondary" onClick={()=>remove(item._id)} aria-label={'Delete '+item.filename}><Trash2 size={17}/></button></div>;})}</div></>;
}
export default function Admin(){
  const auth=useAdmin(),[open,setOpen]=useState(false);const navigate=useNavigate();
  useEffect(()=>{const old=document.querySelector('meta[name="robots"]');const meta=old||document.createElement('meta');meta.name='robots';meta.content='noindex,nofollow';if(!old)document.head.append(meta);const previous=document.title;document.title='Portfolio Admin';return()=>{if(!old)meta.remove();document.title=previous;};},[]);
  if(!auth.token)return <Login login={auth.login}/>;
  const nav=[['','Overview',LayoutDashboard],...sections,['messages','Inbox',Mail],['media','Media',Image]];
  return <div className="admin-layout"><aside className={'admin-sidebar '+(open?'open':'')}><Link to="/" className="brand"><img src="/mark.svg" width="38" alt=""/><span>hitarth<span>.</span></span></Link><p className="small-muted">PORTFOLIO STUDIO</p><nav>{nav.map(([path,label,Icon])=><NavLink key={path} end={!path} to={'/admin'+(path?'/'+path:'')} onClick={()=>{setOpen(false);}}><Icon size={19}/>{label}</NavLink>)}</nav><Link className="text-link" to="/">View portfolio <ArrowUpRight size={16}/></Link><button className="button secondary" onClick={()=>{auth.logout();navigate('/admin');}}><LogOut size={17}/> Sign out</button></aside><main className="admin-main"><button className="admin-mobile" onClick={()=>setOpen(!open)} aria-label="Toggle admin menu">{open?<X/>:<Menu/>}</button><Routes><Route index element={<Dashboard call={auth.call}/>}/>{sections.map(([path])=><Route key={path} path={path} element={<Editor key={path} section={path} call={auth.call}/>}/>)}<Route path="messages" element={<Inbox call={auth.call}/>}/><Route path="media" element={<MediaLibrary call={auth.call}/>}/><Route path="*" element={<Navigate to="/admin" replace/>}/></Routes></main></div>;
}
