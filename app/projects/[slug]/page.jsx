import Link from "next/link";
import {notFound} from "next/navigation";
import {project,projects,externalUrl,streamlitUrl,readnextIntegrations,adaptiveIntegrations} from "../../../lib/content.mjs";
import CaseStudy from "../../../components/CaseStudy";
import ProductPulseProject from "../../../components/ProductPulseProject";
import DistributedProject from "../../../components/DistributedProject";

import AdaptiveProject from "../../../components/AdaptiveProject";

export function generateStaticParams(){return projects().map(p=>({slug:p.slug}))}
export async function generateMetadata({params}){
  const {slug}=await params,p=project(slug);
  return p?{title:p.title,description:p.summary}:{title:"Project not found"};
}
function GitHubIcon(){
  return <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.72.08-.72 1.2.08 1.84 1.23 1.84 1.23 1.07 1.83 2.81 1.3 3.49.99.11-.77.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.53 11.53 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 24 12C24 5.37 18.63 0 12 0Z"/></svg>;
}
function Results({metrics,heading="Final evaluation"}){
  return <div className="detail-result"><h2>{heading}</h2><div className="hero-metrics">{metrics.map(m=><div key={m.label} title={m.help||""}><span>{m.label}</span><strong>{m.value}</strong>{m.delta&&<small>{m.delta}</small>}</div>)}</div></div>;
}
export default async function ProjectPage({params}){
  const {slug}=await params,p=project(slug);if(!p)notFound();
  const repo=externalUrl(p.repo_url),dashboard=streamlitUrl(p.dashboard_url),demo=externalUrl(p.live_demo_url);
  const readnext=p.slug==="readnext",adaptive=p.slug==="adaptive-asset-allocation",hasMetrics=p.hero_metrics?.length>0;
  const integrations=readnext?readnextIntegrations(p):adaptive?adaptiveIntegrations(p):[];
  if(adaptive)return <AdaptiveProject project={p} integrations={integrations} repo={repo} repoIcon={<GitHubIcon/>}/>;
  if(p.slug==="productpulse")return <ProductPulseProject project={p} repo={repo} repoIcon={<GitHubIcon/>} dashboard={externalUrl(p.dashboard_url)}/>;
  if(p.slug==="distributed-ml")return <DistributedProject project={p} repo={repo} repoIcon={<GitHubIcon/>}/>;

  return <main id="main" className={"wrap detail-page"+(readnext?" readnext-page":adaptive?" adaptive-page":"")}>
    <Link href="/projects" className="back-link">← All projects</Link>
    <section className="detail-hero">
      <div className="detail-intro"><p className="eyebrow">{p.category}</p><h1>{p.title}</h1>
        <p className="detail-subtitle">{p.subtitle}</p><p className="project-summary">{p.summary}</p>
        {(readnext||adaptive)?<div className="readnext-tooling">
          <div className="tooling-row">
            <span className="tooling-label">Models &amp; methods</span>
            <div className="tags">{p.models_and_methods?.map(m=><span key={m.name} className={m.champion?"champion-tag":undefined} title={m.role}>{m.name}</span>)}</div>
          </div>
          <div className="tooling-row">
            <span className="tooling-label">Tech stack</span>
            <div className="tags">{p.stack?.map(s=><span key={s}>{s}</span>)}</div>
          </div>
        </div>:<div className="tags">{p.stack?.map(s=><span key={s}>{s}</span>)}</div>}
        {(repo||(!readnext&&!adaptive&&(dashboard||demo)))&&<div className="detail-actions">
          {repo&&<a className="outline-button" href={repo} target="_blank" rel="noreferrer"><GitHubIcon/> GitHub repository</a>}
          {!readnext&&!adaptive&&dashboard&&<a className="outline-button" href="#dashboard">Interactive results</a>}
          {!readnext&&!adaptive&&demo&&<a className="outline-button" href={demo} target="_blank" rel="noreferrer">Live demo</a>}
        </div>}
      </div>
      {(readnext||adaptive)&&p.thumbnail?<div className={readnext?"readnext-cover":"adaptive-cover"}><img src={p.thumbnail} alt={p.thumbnail_alt||""} fetchPriority="high"/></div>:hasMetrics?<Results metrics={p.hero_metrics}/>:<div className="draft-notice"><h2>Case study in preparation</h2><p>The project overview is available. Evaluation results, methodology and repository links will be added after review.</p></div>}
    </section>
    {(readnext||adaptive)&&hasMetrics&&<Results metrics={p.hero_metrics} heading={adaptive?"Historical backtest · 2019–2026":"Project at a glance"}/>}
    {p.tabs?.length>0&&<CaseStudy project={p} integrations={integrations}/>}
    {!readnext&&!adaptive&&dashboard&&<section id="dashboard" className="case-section dashboard-section"><h2>Interactive evaluation dashboard</h2>
      <a className="outline-button" href={externalUrl(p.dashboard_url)} target="_blank" rel="noreferrer">Open dashboard in a new tab</a>
      <iframe className="dashboard-frame" title={p.title+" evaluation dashboard"} src={dashboard} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="fullscreen"/>
    </section>}
    {p.source_note&&<p className="source-note">{p.source_note}</p>}
  </main>
}
