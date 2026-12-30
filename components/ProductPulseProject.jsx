"use client";
import {useState} from "react";
import Link from "next/link";
import ProjectArtwork from "./ProjectArtwork";
import {Section, IntegrationPanel} from "./CaseStudy";

export default function ProductPulseProject({project:p,repo,repoIcon,dashboard}){
  const [active,setActive]=useState(0);
  const tabs=[p.tabs[0],{
    id:"product-dashboard",name:"Interactive Dashboard",url:dashboard,embed:dashboard,
    description:"Explore customer funnels, purchase propensity, A/B experiments and causal uplift.",
    pending:"Interactive dashboard in preparation."
  }];
  function handleKey(e,i){
    let next;
    if(e.key==="ArrowRight")next=(i+1)%tabs.length;
    else if(e.key==="ArrowLeft")next=(i+tabs.length-1)%tabs.length;
    else if(e.key==="Home")next=0;
    else if(e.key==="End")next=tabs.length-1;
    else return;
    e.preventDefault();setActive(next);
    e.currentTarget.parentElement.querySelectorAll('[role="tab"]')[next]?.focus();
  }
  return <main id="main" className="wrap detail-page adaptive-page productpulse-page">
    <Link href="/projects" className="back-link">← All projects</Link>
    <section className="detail-hero">
      <div className="detail-intro">
        <p className="eyebrow">{p.category}</p>
        <h1>{p.title}</h1>
        <p className="detail-subtitle">{p.subtitle}</p>
        <p className="project-summary">{p.motivation}</p>
        <p className="project-summary">{p.summary}</p>
        <div className="readnext-tooling">
          <div className="tooling-row">
            <span className="tooling-label">Models &amp; methods</span>
            <div className="tags">{p.models_and_methods.map(m=><span key={m.name} title={m.role}>{m.name}</span>)}</div>
          </div>
          <div className="tooling-row">
            <span className="tooling-label">Tech stack</span>
            <div className="tags">{p.stack.map(s=><span key={s}>{s}</span>)}</div>
          </div>
        </div>
        <div className="adaptive-action-row">
          <div className="adaptive-tabs" role="tablist" aria-label="ProductPulse project sections">
            {tabs.map((t,i)=><button key={t.name} type="button" role="tab"
              id={"productpulse-tab-"+i} aria-controls={"productpulse-panel-"+i}
              aria-selected={active===i} tabIndex={active===i?0:-1}
              className={"outline-button"+(active===i?" active":"")}
              onClick={()=>setActive(i)} onKeyDown={e=>handleKey(e,i)}>{t.name}</button>)}
          </div>
          {repo&&<a className="outline-button" href={repo} target="_blank" rel="noreferrer">{repoIcon} GitHub repository</a>}
        </div>
      </div>
      <div className="adaptive-cover productpulse-cover">
        {p.thumbnail?<img src={p.thumbnail} alt={p.thumbnail_alt||""} fetchPriority="high"/>:
          <ProjectArtwork kind="product"/>}
      </div>
    </section>
    {tabs.map((t,i)=><div key={t.name} id={"productpulse-panel-"+i} role="tabpanel"
      aria-labelledby={"productpulse-tab-"+i} hidden={active!==i} className="adaptive-panel" tabIndex={0}>
      {active===i&&(t.id?<IntegrationPanel integration={t}/>:<>
        <section className="detail-result" aria-labelledby="productpulse-data-heading">
          <h2 id="productpulse-data-heading">Data at a glance</h2>
          <div className="hero-metrics">{p.hero_metrics.map(m=><div key={m.label}>
            <span>{m.label}</span><strong>{m.value}</strong>
            <small>{m.help}</small>
          </div>)}</div>
        </section>
        <div className="adaptive-deep-dive">
          {t.sections.map((s,j)=><Section key={j} section={s} compact/>)}
        </div>
      </>)}
    </div>)}
  </main>
}
