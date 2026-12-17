import React,{useEffect,useState,createContext,useContext,lazy,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,NavLink,Link,useLocation,useParams} from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useSpring,
  AnimatePresence,
} from "framer-motion";
import Lenis from 'lenis';
import gsap from 'gsap';
import {ArrowUpRight,ArrowRight,ArrowDown,Download,Code2,Github,Linkedin,Mail,MapPin,GraduationCap,Menu,X,BookOpen,Layers3,Database,Terminal,Monitor,CheckCircle2,ExternalLink,ChevronRight,Instagram,FileText,Globe,Sun,Command,Clock,ChartNoAxesColumn,MessageCircle,AlertCircle} from 'lucide-react';
import seed from './data/portfolio.json';
import {request,assetUrl} from './api';
const Admin=lazy(()=>import('./Admin'));
import "./style.css";
import "./cinematic.css";
const PortfolioContext=createContext(null);
const usePortfolio=()=>useContext(PortfolioContext);
const nav=[['/','Home'],['/work','Work'],['/about','About'],['/journal','Journal'],['/contact','Contact']];
function PortfolioProvider({children}){
  const [data,setData]=useState(seed),[live,setLive]=useState(false);
  useEffect(()=>{
    const ctl=new AbortController();
    request('/portfolio',{signal:ctl.signal}).then(d=>{setData(d);setLive(true);}).catch(()=>{});
    return()=>ctl.abort();
  },[]);
  useEffect(()=>{
    if(!live)return;
    const key='hp-visit-'+new Date().toISOString().slice(0,10);
    try{if(!sessionStorage.getItem(key))request('/visits',{method:'POST'}).then(()=>sessionStorage.setItem(key,'1')).catch(()=>{});}catch{}
  },[live]);
  return <PortfolioContext.Provider value={{data,live,setData}}>{children}</PortfolioContext.Provider>;
}
function ScrollManager(){
  const {pathname}=useLocation();
  const reduced=useReducedMotion();
  useEffect(()=>{
    window.scrollTo(0,0);
    if(reduced||pathname.startsWith('/admin'))return;
    const lenis=new Lenis({duration:1.1,anchors:true});
    const tick=t=>lenis.raf(t*1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return()=>{gsap.ticker.remove(tick);lenis.destroy();};
  },[pathname,reduced]);
  return null;
}
function Card({
  className = "",
  children,
  delay = 0,
  ...rest
}) {
  const reduced = useReducedMotion();

  const canTilt =
    /\b(hero|portrait|education-card|stack-card|social-card|project-card|learning-card|contact-banner|about-avatar|certificate|journal-feature)\b/.test(
      className
    ) && !reduced;

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 180,
    damping: 24,
    mass: 0.55,
  });

  const springY = useSpring(rotateY, {
    stiffness: 180,
    damping: 24,
    mass: 0.55,
  });

  function reset(e) {
    rotateX.set(0);
    rotateY.set(0);

    e.currentTarget.style.setProperty("--px", "0px");
    e.currentTarget.style.setProperty("--py", "0px");
    e.currentTarget.style.setProperty("--shine", "0");
  }

  function handleMove(e) {
    if (reduced || e.pointerType !== "mouse") return;

    const bounds = e.currentTarget.getBoundingClientRect();

    const x = Math.max(
      -0.5,
      Math.min(
        0.5,
        (e.clientX - bounds.left) / bounds.width - 0.5
      )
    );

    const y = Math.max(
      -0.5,
      Math.min(
        0.5,
        (e.clientY - bounds.top) / bounds.height - 0.5
      )
    );

    const magnitude = className.includes("hero") ? 5 : 8;

    if (canTilt) {
      rotateX.set(-y * magnitude);
      rotateY.set(x * magnitude);
    }

    e.currentTarget.style.setProperty(
      "--x",
      `${e.clientX - bounds.left}px`
    );

    e.currentTarget.style.setProperty(
      "--y",
      `${e.clientY - bounds.top}px`
    );

    e.currentTarget.style.setProperty("--px", `${x * 15}px`);
    e.currentTarget.style.setProperty("--py", `${y * 15}px`);
    e.currentTarget.style.setProperty("--shine", "1");
  }

  return (
    <motion.div
      className={`card ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={
        canTilt
          ? {
              rotateX: springX,
              rotateY: springY,
              transformPerspective: 1100,
            }
          : undefined
      }
      initial={
        reduced
          ? false
          : {
              opacity: 0,
              y: 24,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.12,
      }}
      transition={{
        duration: 0.62,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
function ButtonLink({to,children,secondary=false,...props}){const cls='button '+(secondary?'secondary':'primary');return to.startsWith('/')?<Link className={cls} to={to} {...props}>{children}</Link>:<a className={cls} href={to} target="_blank" rel="noreferrer" {...props}>{children}</a>;}
function External({href,children,className='icon-link',label}){return href?<a className={className} href={href} target="_blank" rel="noreferrer" aria-label={label}>{children}</a>:null;}
function Header(){
  const [open,setOpen]=useState(false);const {pathname}=useLocation();
  useEffect(()=>setOpen(false),[pathname]);
  return <header className="header"><div className="nav-shell">
    <Link className="brand" to="/" aria-label="Hitarth Purani home"><img src="/mark.svg" alt="" width="38" height="38"/><span>hitarth<span>.</span></span></Link>
    <nav className={'nav-links '+(open?'open':'')} aria-label="Main navigation">{nav.map(([path,label])=><NavLink key={path} end={path==='/'} to={path}>{label}</NavLink>)}</nav>
    <Link to="/contact" className="nav-cta">Let's talk <ArrowUpRight size={17}/></Link>
    <button className="mobile-toggle" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </div></header>;
}
function Socials({profile}){return <div className="socials"><External href={profile.github} label="GitHub"><Github size={21}/></External><External href={profile.linkedin} label="LinkedIn"><Linkedin size={21}/></External><External href={profile.instagram} label="Instagram"><Instagram size={21}/></External>{profile.email&&<a className="icon-link" href={'mailto:'+profile.email} aria-label="Email"><Mail size={21}/></a>}<Link to="/contact" className="icon-link" aria-label="Contact"><ArrowUpRight size={21}/></Link></div>;}
function ResumeButton({profile}){return profile.resumeUrl?<a className="button secondary" href={assetUrl(profile.resumeUrl)} target="_blank" rel="noreferrer">Resume <Download size={17}/></a>:<Link className="button secondary" to="/about">My background <ArrowRight size={17}/></Link>;}
function Avatar({profile}){
  const [broken,setBroken]=useState(false);useEffect(()=>setBroken(false),[profile.photoUrl]);
  return <div className="avatar-art">{profile.photoUrl&&!broken?<img src={assetUrl(profile.photoUrl)} alt={profile.name} onError={()=>setBroken(true)}/>:<div className="avatar-monogram"><div className="portrait-orbit orbit-a"/><div className="portrait-orbit orbit-b"/><div className="portrait-orbit orbit-c"/><span>{profile.name.split(' ').filter(Boolean).map(x=>x[0]).slice(0,2).join('').toUpperCase()}</span><div className="avatar-code"><Code2 size={20}/></div></div>}</div>;
}
function ProjectVisual({project}){
  const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[project.imageUrl]);
  if(project.imageUrl&&!failed)return <div className="project-art screenshot"><img alt={project.title+' screenshot'} src={assetUrl(project.imageUrl)} onError={()=>setFailed(true)}/></div>;
  const type=project.visual;
  return <div className={'project-art '+type} aria-hidden="true">
    <div className="art-orb"/>
    <div className="art-window"><div className="art-top"><i/><i/><i/><div/></div>
      {type==='code'?<div className="code-art"><div className="mini-sidebar"><b>Practice</b><span/><span/><span/><span/></div><div className="mini-code"><span>01 <em>function</em> solve() {'{'}</span><span>02 &nbsp; <em>const</em> idea = build();</span><span>03 &nbsp; <strong>return</strong> idea;</span><span>04 {'}'}</span><div className="mini-result"><CheckCircle2 size={14}/> Tests passed</div></div></div>:
      type==='finance'?<div className="finance-art"><div className="mini-balance"><span>Overview</span><ChartNoAxesColumn size={20}/></div><div className="mini-chart">{[33,51,38,72,55,89,74,95].map((n,i)=><i key={i} style={{height:n+'%'}}/>)}</div></div>:
      type==='museum'?<div className="museum-art"><div className="museum-title"><Globe size={20}/> Explore</div><div className="museum-grid">{[0,1,2].map(i=><div key={i}><div className={'museum-shape shape-'+i}/><span/></div>)}</div></div>:
      <div className="community-art"><div className="community-circle"><BookOpen size={30}/></div><div><b>Discover stories.</b><span/><span/><span/></div></div>}
    </div><span className="art-label">Concept preview</span>
  </div>;
}
function ProjectCard({project,delay=0}){
  return <Card className="project-card" delay={delay}><Link className="project-hit" to={'/work/'+project.slug}><ProjectVisual project={project}/><div className="project-body"><div className="project-meta"><span>{project.category}</span><span>{project.status}</span></div><h3>{project.title}<ArrowUpRight size={22}/></h3><p>{project.summary}</p><div className="tags">{project.stack.slice(0,4).map((t,i)=><span key={i}>{t}</span>)}</div></div></Link></Card>;
}
function PageHeading({title,children}){return <div className="page-heading"><h1>{title}<span>.</span></h1>{children&&<p>{children}</p>}</div>;}
function TechStack({skills,compact=false}){
  const groups=[...new Set(skills.map(s=>s.group))];
  const priority=['React','Node.js','MongoDB','Express.js','JavaScript','Git & GitHub','C# / ASP.NET','SQL Server'];
  const compactSkills=[...skills].sort((a,b)=>{const rank=n=>priority.includes(n)?priority.indexOf(n):99;return rank(a.name)-rank(b.name);}).slice(0,8);
  if(compact)return <div className="stack-icons">{compactSkills.map((s,i)=><div className="stack-item" key={i}><span className="stack-symbol">{s.name==='React'?'⚛':s.name.includes('Mongo')?'M':s.name.includes('JavaScript')?'JS':s.name.split(/[ .&]/)[0].slice(0,2)}</span><span>{s.name}</span></div>)}</div>;
  return <div className="skill-grid">{groups.map((g,i)=><Card key={g} delay={i*.045}><div className="section-icon">{g==='Frontend'?<Monitor/>:g==='Backend'?<Terminal/>:g==='Databases'?<Database/>:<Layers3/>}</div><h3>{g}</h3><div className="tags">{skills.filter(s=>s.group===g).map((s,j)=><span key={j}>{s.name}</span>)}</div></Card>)}</div>;
}
function Home() {
  const {
    data: {
      profile,
      projects,
      skills,
      certifications,
      posts,
    },
  } = usePortfolio();

  const ordered = [...projects].sort(
    (a, b) => a.order - b.order
  );

  const featured = ordered.filter((p) => p.featured);

  const showcase = (
    featured.length ? featured : ordered
  ).slice(0, 2);

  const recent = [...posts]
    .sort(
      (a, b) =>
        new Date(b.date || 0) -
        new Date(a.date || 0)
    )
    .slice(0, 2);

  const education = profile.education[0];

  return (
    <main className="container home">
      <div className="home-top">
        <p>
          <span className="status-dot" />
          {profile.availability || "Developer portfolio"}
        </p>

        <p>
          {profile.location && (
            <>
              <MapPin size={14} />
              {profile.location}
            </>
          )}
        </p>
      </div>

      {/* HERO BENTO GRID */}

      <section
        className="bento"
        aria-label="Introduction"
      >
        <Card className="hero" delay={0.04}>
          <div
            className="hero-decor"
            aria-hidden="true"
          />

          <div className="hero-content">
            <p className="eyebrow">
              <span className="hero-line" />
              {profile.headline.replace(/\.$/, "")}
            </p>

            <h1>
              {profile.name}
              <span>.</span>
            </h1>

            <p className="hero-lead">
              {profile.tagline}
            </p>

            <p className="hero-bio">
              {profile.bio}
            </p>

            <div className="hero-actions">
              <ButtonLink to="/work">
                Explore my work
                <ArrowUpRight size={19} />
              </ButtonLink>

              <ResumeButton profile={profile} />
            </div>
          </div>

          <div className="hero-footer">
            <span>
              <Code2 size={16} />
              MERN Stack
            </span>

            <Link to="/about">
              About me
              <ArrowRight size={15} />
            </Link>
          </div>
        </Card>

        {/* PROFILE IMAGE */}

        <Card className="portrait" delay={0.08}>
          <Avatar profile={profile} />

          <div className="portrait-caption">
            <div>
              <h2>{profile.name}</h2>
              <p>{profile.headline}</p>
            </div>

            <Link
              to="/about"
              className="icon-link"
              aria-label="About Hitarth"
            >
              <ArrowUpRight />
            </Link>
          </div>
        </Card>

        {/* EDUCATION */}

        <Card className="education-card" delay={0.08}>
          <div className="card-top">
            <GraduationCap size={25} />

            <Link
              to="/about"
              aria-label="Education"
            >
              <ArrowUpRight size={19} />
            </Link>
          </div>

          <div>
            <p className="education-label">
              Education
            </p>

            <h2 className="education-mark">
              {education?.title?.match(/\bMCA\b/)
                ? "MCA"
                : "Studies"}
            </h2>

            <p>
              {education?.title || "My education"}
            </p>

            <span className="small-muted">
              {education?.period || ""}
            </span>
          </div>
        </Card>

        {/* TECH STACK */}

        <Card className="stack-card" delay={0.12}>
          <div className="card-top">
            <div>
              <h2>My tech stack</h2>
              <p>Technologies I work with</p>
            </div>

            <Link
              to="/about#skills"
              aria-label="All skills"
            >
              <ArrowUpRight size={22} />
            </Link>
          </div>

          <TechStack skills={skills} compact />
        </Card>

        {/* SOCIAL LINKS */}

        <Card className="social-card" delay={0.16}>
          <div className="card-top">
            <Github size={25} />

            <Link
              to="/contact"
              aria-label="Connect with Hitarth"
            >
              <ArrowUpRight size={20} />
            </Link>
          </div>

          <div>
            <h2>Find me online.</h2>
            <p>Code, connect and collaborate.</p>
          </div>

          <Socials profile={profile} />
        </Card>
      </section>

      {/* FEATURED PROJECTS */}

      <section className="section-block">
        <div className="section-title">
          <div>
            <h2>
              Selected work<span>.</span>
            </h2>

            <p>Projects built around real problems.</p>
          </div>

          <Link className="text-link" to="/work">
            All projects
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="project-grid">
          {showcase.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              delay={index * 0.09}
            />
          ))}
        </div>

        {!showcase.length && (
          <p className="empty">
            Projects will appear here once added.
          </p>
        )}
      </section>

      {/* CERTIFICATIONS AND JOURNAL */}

      <section className="section-block latest-section">
        <div className="section-title">
          <div>
            <h2>
              Beyond the code<span>.</span>
            </h2>
          </div>

          {recent.length > 0 && (
            <Link className="text-link" to="/journal">
              Journal
              <ArrowRight size={17} />
            </Link>
          )}
        </div>

        <div className="bottom-grid">
          <Card className="learning-card">
            <div className="card-top">
              <div className="section-icon">
                <BookOpen />
              </div>

              <Link
                to="/about#certifications"
                aria-label="View certifications"
              >
                <ArrowUpRight />
              </Link>
            </div>

            <div>
              <h2>Always learning.</h2>

              <p>
                {certifications.length}{" "}
                {certifications.length === 1
                  ? "certification"
                  : "certifications"}{" "}
                listed
              </p>
            </div>
          </Card>

          {/* LATEST JOURNAL ARTICLES */}

          {recent.length > 0 ? (
            <Card className="journal-feature">
              <div className="card-top">
                <h2>Latest journal articles</h2>
                <BookOpen size={23} />
              </div>

              {recent.map((post) => (
                <Link
                  className="journal-preview"
                  to={`/journal/${post.slug}`}
                  key={post.slug}
                >
                  <div>
                    <p>{post.date || "Journal"}</p>
                    <h3>{post.title}</h3>
                  </div>

                  <ArrowUpRight size={22} />
                </Link>
              ))}
            </Card>
          ) : (
            <Card className="journal-feature">
              <div className="card-top">
                <BookOpen size={23} />

                <Link
                  to="/journal"
                  aria-label="View journal"
                >
                  <ArrowUpRight />
                </Link>
              </div>

              <h2>My journal.</h2>

              <p>
                Notes from my development and
                learning journey.
              </p>

              <Link
                className="text-link"
                to="/journal"
              >
                Explore the journal
                <ArrowRight size={17} />
              </Link>
            </Card>
          )}
        </div>
      </section>

      <ContactBanner profile={profile} />
    </main>
  );
}
function ContactBanner({profile}){return <Card className="contact-banner"><div><p>Have a project in mind?</p><h2>Let's create something<span> together.</span></h2></div><Link to="/contact" aria-label="Get in touch" className="big-arrow"><ArrowUpRight size={37}/></Link></Card>;}
function GitHubRepos(){
  const {live,data:{profile}}=usePortfolio();
  const [repos,setRepos]=useState([]);
  useEffect(()=>{if(!live)return;const ctl=new AbortController();request('/github',{signal:ctl.signal}).then(r=>setRepos(r.repos)).catch(()=>{});return()=>ctl.abort();},[live]);
  if(!repos.length)return null;
  return <section className="section-block"><div className="section-title"><div><h2>On GitHub<span>.</span></h2><p>Recently updated public repositories.</p></div><External href={profile.github} className="text-link">View profile <ArrowUpRight size={17}/></External></div><div className="project-grid">{repos.map(r=><Card key={r.name}><External href={r.url} className="repo-link"><Github size={21}/><h3>{r.name}</h3><ArrowUpRight size={18}/></External>{r.description&&<p>{r.description}</p>}<div className="tags">{r.language&&<span>{r.language}</span>}<span>★ {r.stars}</span></div></Card>)}</div></section>;
}
function Work(){
  const {data:{projects}}=usePortfolio();const [filter,setFilter]=useState('All'),[q,setQ]=useState('');
  const cats=['All',...new Set(projects.map(p=>p.category))];
  const visible=[...projects].sort((a,b)=>a.order-b.order).filter(p=>(filter==='All'||p.category===filter)&&[p.title,p.summary,...p.stack].join(' ').toLowerCase().includes(q.toLowerCase()));
  return <main className="container page"><PageHeading title="Selected work">A collection of my full-stack projects, experiments and ongoing builds.</PageHeading><div className="filterbar"><div className="filters">{cats.map(c=><button key={c} className={filter===c?'active':''} onClick={()=>setFilter(c)}>{c}</button>)}</div><input className="search" aria-label="Search projects" placeholder="Search projects..." value={q} onChange={e=>setQ(e.target.value)}/></div><div className="project-grid">{visible.map(p=><ProjectCard key={p.slug} project={p}/>)}</div>{!visible.length&&<div className="empty">No matching projects. Try another filter.</div>}<GitHubRepos/></main>;
}
function ProjectDetail(){
  const {slug}=useParams(),{data:{projects}}=usePortfolio();const p=projects.find(x=>x.slug===slug);
  if(!p)return <NotFound/>;
  return <main className="container page detail"><Link to="/work" className="back-link">← All projects</Link><PageHeading title={p.title.replace(/\.$/,'')}>{p.summary}</PageHeading><div className="detail-tools"><span className="pill">{p.category}</span><span className="pill">{p.status}</span>{p.github&&<ButtonLink to={p.github} secondary><Github size={18}/> Source code <ArrowUpRight size={16}/></ButtonLink>}{p.demo&&<ButtonLink to={p.demo}>Live demo <ArrowUpRight size={16}/></ButtonLink>}</div><Card><ProjectVisual project={p}/></Card><div className="detail-grid"><Card><h2>Overview</h2><p className="long-copy">{p.description}</p></Card><Card><h2>Technology stack</h2><div className="tags">{p.stack.map((t,i)=><span key={i}>{t}</span>)}</div></Card></div></main>;
}
function About(){
  const {data:{profile,skills,certifications,experience}}=usePortfolio();
  return <main className="container page"><PageHeading title="About me">A developer on a journey to build better web experiences.</PageHeading><div className="about-intro"><Card className="about-avatar"><Avatar profile={profile}/></Card><Card className="about-bio"><div className="eyebrow">{profile.availability}</div><h2>{profile.name}</h2><p>{profile.bio}</p><div className="hero-actions"><ResumeButton profile={profile}/><Socials profile={profile}/></div></Card></div>
  <section className="section-block" id="skills"><div className="section-title"><h2>Skills<span>.</span></h2></div><TechStack skills={skills}/></section>
  <section className="section-block"><div className="section-title"><h2>Education<span>.</span></h2></div><div className="timeline-list">{profile.education.map((e,i)=><Card key={i}><GraduationCap className="lime-icon"/><div><h3>{e.title}</h3><p>{e.subtitle}</p><p>{e.description}</p></div><span className="pill">{e.period}</span></Card>)}</div></section>
  {experience.length>0&&<section className="section-block"><div className="section-title"><h2>Experience<span>.</span></h2></div><div className="timeline-list">{experience.map((e,i)=><Card key={i}><Code2 className="lime-icon"/><div><h3>{e.title}</h3><p>{e.organization}</p><p>{e.description}</p></div><span className="pill">{e.period}</span></Card>)}</div></section>}
  <section className="section-block" id="certifications"><div className="section-title"><h2>Certifications<span>.</span></h2></div><div className="project-grid">{certifications.map((c,i)=><Card key={i} className="certificate">{c.imageUrl&&<img src={assetUrl(c.imageUrl)} alt={c.title}/>}<div className="section-icon"><FileText/></div><h3>{c.title}</h3><p>{c.issuer} {c.date&&'· '+c.date}</p>{c.url&&<External href={c.url} className="text-link">Verify certificate <ExternalLink size={16}/></External>}</Card>)}</div></section></main>;
}
function Journal(){
  const {data:{posts}}=usePortfolio();
  return <main className="container page"><PageHeading title="Journal">Notes from my development and learning journey.</PageHeading>{posts.length?<div className="project-grid">{posts.map(p=><Card key={p.slug}><Link className="article-card" to={'/journal/'+p.slug}><p className="eyebrow">{p.date||'Article'}</p><h2>{p.title}</h2><p>{p.summary}</p><span className="text-link">Read article <ArrowUpRight size={17}/></span></Link></Card>)}</div>:<Card className="empty-state"><BookOpen size={35}/><h2>No articles published yet.</h2><p>Check back for new notes and updates.</p></Card>}</main>;
}
function Article(){
  const {slug}=useParams(),{data:{posts}}=usePortfolio();const p=posts.find(x=>x.slug===slug);
  return p?<main className="container page article"><Link className="back-link" to="/journal">← All articles</Link><PageHeading title={p.title}>{p.summary}</PageHeading><p className="eyebrow">{p.date}</p><Card><div className="long-copy">{p.content}</div></Card></main>:<NotFound/>;
}
function Contact(){
  const {data:{profile},live}=usePortfolio();const [form,setForm]=useState({name:'',email:'',subject:'',message:'',website:''});const [state,setState]=useState({busy:false,text:'',error:false});
  async function send(e){e.preventDefault();setState({busy:true,text:'',error:false});try{const r=await request('/contact',{method:'POST',body:form});setState({busy:false,text:r.message,error:false});setForm({name:'',email:'',subject:'',message:'',website:''});}catch(e){setState({busy:false,text:e.message,error:true});}}
  const field=(n,l,type='text')=><label>{l}<input required type={type} value={form[n]} maxLength={n==='email'?254:n==='subject'?180:120} onChange={e=>setForm(v=>({...v,[n]:e.target.value}))}/></label>;
  return <main className="container page"><PageHeading title="Let's talk">Have an opportunity, feedback or a project idea? I'd love to hear it.</PageHeading><div className="contact-grid"><Card className="contact-info"><div className="section-icon"><MessageCircle/></div><h2>Connect with me.</h2><p>I'm interested in full-stack development, collaboration and learning opportunities.</p>{profile.email&&<a href={'mailto:'+profile.email} className="text-link"><Mail size={18}/>{profile.email}</a>}{profile.location&&<p className="inline"><MapPin size={18}/>{profile.location}</p>}<Socials profile={profile}/></Card><Card><form className="form" onSubmit={send}><h2>Send a message</h2>{!live&&<p className="notice">The API is currently unavailable. Your message can only be sent when the backend is connected.</p>}{field('name','Your name')}{field('email','Email address','email')}{field('subject','Subject')}<label>Message<textarea required rows="6" maxLength="5000" value={form.message} onChange={e=>setForm(v=>({...v,message:e.target.value}))}/></label><div className="honeypot" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>setForm(v=>({...v,website:e.target.value}))}/></label></div><button className="button primary" disabled={state.busy}>{state.busy?'Sending…':'Send message'} <ArrowUpRight size={18}/></button>{state.text&&<p role="status" className={state.error?'error':'success'}>{state.text}</p>}</form></Card></div></main>;
}
function Footer(){const {data:{profile},live}=usePortfolio();return <footer className="footer container"><div><Link className="brand" to="/"><img src="/mark.svg" alt="" width="30" height="30"/><span>hitarth<span>.</span></span></Link><p>© {new Date().getFullYear()} {profile.name}. Designed & built with MERN.</p></div><div className="footer-right"><Socials profile={profile}/><div className="footer-links"><Link to="/admin">Admin</Link>{!live&&<span>Preview content</span>}</div></div></footer>;}
function NotFound(){return <main className="container page"><Card className="empty-state"><h1>Page not found.</h1><p>The page may have moved or been removed.</p><ButtonLink to="/">Back to home <ArrowRight size={17}/></ButtonLink></Card></main>;}
function PublicSite() {
  const location = useLocation();
  const reduced = useReducedMotion();

  useEffect(() => {
    const label = nav.find(
      ([path]) => path === location.pathname
    )?.[1];

    document.title =
      (label && label !== "Home"
        ? `${label} | `
        : "") +
      "Hitarth Purani — Developer Portfolio";

    if (location.hash) {
      const id = location.hash.slice(1);

      requestAnimationFrame(() => {
        document
          .getElementById(id)
          ?.scrollIntoView({
            behavior: "instant",
          });
      });
    }
  }, [location.pathname, location.hash]);

  return (
    <PortfolioProvider>
      <div className="public-portfolio">
        <Header />

        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={
              reduced
                ? false
                : { opacity: 0 }
            }
            animate={{ opacity: 1 }}
            exit={{
              opacity: reduced ? 1 : 0,
            }}
            transition={{
              duration: reduced ? 0 : 0.18,
            }}
          >
            <Routes location={location}>
              <Route index element={<Home />} />

              <Route
                path="work"
                element={<Work />}
              />

              <Route
                path="work/:slug"
                element={<ProjectDetail />}
              />

              <Route
                path="about"
                element={<About />}
              />

              <Route
                path="journal"
                element={<Journal />}
              />

              <Route
                path="journal/:slug"
                element={<Article />}
              />

              <Route
                path="contact"
                element={<Contact />}
              />

              <Route
                path="*"
                element={<NotFound />}
              />
            </Routes>
          </motion.div>
        </AnimatePresence>

        <Footer />
      </div>
    </PortfolioProvider>
  );
}
function App(){return <BrowserRouter><ScrollManager/><Routes><Route path="/admin/*" element={<Suspense fallback={<div className="container page">Loading admin…</div>}><Admin/></Suspense>}/><Route path="/*" element={<PublicSite/>}/></Routes></BrowserRouter>;}
createRoot(document.getElementById('root')).render(<App/>);
