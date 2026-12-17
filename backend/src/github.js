let cache={user:'',expires:0,data:null};
export function getUsername(url) {
  try{const u=new URL(url);const parts=u.pathname.split('/').filter(Boolean);
    if(u.hostname==='github.com'&&parts.length===1&&/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(parts[0]))return parts[0];
  }catch{}
  return '';
}
export async function githubRepos(profile) {
  const user=getUsername(profile.github);
  if(!user)return [];
  if(cache.user===user&&cache.expires>Date.now())return cache.data;
  const r=await fetch('https://api.github.com/users/'+encodeURIComponent(user)+'/repos?sort=updated&per_page=6&type=owner',{headers:{Accept:'application/vnd.github+json','User-Agent':'Hitarth-Portfolio'},signal:AbortSignal.timeout(5000)});
  if(!r.ok)throw new Error('GitHub temporarily unavailable');
  const rows=await r.json();
  const data=rows.filter(x=>!x.fork&&!x.private).slice(0,4).map(x=>({name:x.name,url:x.html_url,description:x.description||'',language:x.language||'',stars:x.stargazers_count||0}));
  cache={user,data,expires:Date.now()+15*60*1000};
  return data;
}
