// Adaptive Asset Allocation has its own detail layout; other projects keep theirs.
"use client";
import {useState} from "react";
import Link from "next/link";
import {Section, IntegrationPanel} from "./CaseStudy";

export default function AdaptiveProject({project:p,integrations=[],repo,repoIcon}){
  const [active,setActive]=useState(0);
  const tabs=p.tabs.flatMap(t=>[t,...integrations.filter(i=>i.after===t.name)]);
  const selected=tabs[active]||tabs[0];
  const comparison=p.tabs[0]?.sections?.find(s=>s.title==="Historical backtest results");
  function handleKey(e,i){
    let next;
    if(e.key==="ArrowRight")next=(i+1)%tabs.length;
    else if(e.key==="ArrowLeft")next=(i+tabs.length-1)%tabs.length;
    else if(e.key==="Home")next=0;
    else if(e.key==="End")next=tabs.length-1;
    else return;
    e.preventDefault();
    setActive(next);
    e.currentTarget.parentElement.querySelectorAll('[role="tab"]')[next]?.focus();
  }
  return <main id="main" className="wrap detail-page adaptive-page">
    <Link href="/projects" className="back-link">← All projects</Link>
    <section className="detail-hero">
      <div className="detail-intro">
        <p className="eyebrow">{p.category}</p>
        <h1>{p.title}</h1>
        <p className="detail-subtitle">{p.subtitle}</p>
        {p.motivation&&<p className="adaptive-motivation">{p.motivation}</p>}
        <p className="project-summary">{p.summary}</p>
        {p.dataset_summary&&<div className="adaptive-dataset">
          <h2>Dataset &amp; features</h2>
          <p>{p.dataset_summary}</p>
        </div>}
        <div className="readnext-tooling">
          <div className="tooling-row">
            <span className="tooling-label">Models &amp; methods</span>
            <div className="tags">{p.models_and_methods?.map(m=><span key={m.name} title={m.role}>{m.name}</span>)}</div>
          </div>
          <div className="tooling-row">
            <span className="tooling-label">Tech stack</span>
            <div className="tags">{p.stack?.map(s=><span key={s}>{s}</span>)}</div>
          </div>
        </div>
        <div className="adaptive-action-row">
          <div className="adaptive-tabs" role="tablist" aria-label="Project sections">
            {tabs.map((t,i)=><button type="button" role="tab" key={t.name}
              id={"adaptive-tab-"+i} aria-controls={"adaptive-panel-"+i}
              aria-selected={i===active} tabIndex={i===active?0:-1}
              className={"outline-button"+(i===active?" active":"")}
              onClick={()=>setActive(i)} onKeyDown={e=>handleKey(e,i)}>{t.name}</button>)}
          </div>
          {repo&&<a className="outline-button" href={repo} target="_blank" rel="noreferrer">{repoIcon} GitHub repository</a>}
        </div>
      </div>
      {p.thumbnail&&<div className="adaptive-cover"><img src={p.thumbnail} alt={p.thumbnail_alt||""} fetchPriority="high"/></div>}
    </section>
    {tabs.map((t,i)=><div key={t.name} id={"adaptive-panel-"+i} role="tabpanel"
        aria-labelledby={"adaptive-tab-"+i} hidden={active!==i} tabIndex={0}
        className="adaptive-panel">
      {active===i&&(selected.id?<IntegrationPanel integration={selected}/>:<>
        {p.hero_metrics?.length>0&&<section className="detail-result adaptive-backtest" aria-labelledby="adaptive-backtest-heading">
          <h2 id="adaptive-backtest-heading">{p.backtest?.heading||"Historical backtest"}</h2>
          <p className="backtest-explainer">{p.backtest?.description}</p>
          <div className="hero-metrics">
            {p.hero_metrics.map(m=><div key={m.label} title={m.help||""}>
              <span>{m.label}</span><strong>{m.value}</strong>
              {m.benchmark&&<small>{m.benchmark}{m.delta&&<> <b>({m.delta})</b></>}</small>}
            </div>)}
          </div>
          {comparison?.table&&<details className="adaptive-benchmark-details">
            <summary>Compare all benchmarks</summary>
            {comparison.text&&<p className="benchmark-interpretation">{comparison.text}</p>}
            <div className="table-scroll"><table>
              <thead><tr>{comparison.table.columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead>
              <tbody>{comparison.table.rows.map((row,i)=><tr key={i}>
                {row.map((v,j)=>j===0?<th key={j} scope="row">{v}</th>:<td key={j}>{v}</td>)}
              </tr>)}</tbody>
            </table></div>
          </details>}
        </section>}
        <div className="adaptive-deep-dive">
          {selected.sections?.filter(s=>s!==comparison).map((s,i)=><Section key={i} section={s} compact/>)}
          {p.source_note&&<p className="source-note">{p.source_note}</p>}
        </div>
      </>)}
    </div>)}
  </main>
}
