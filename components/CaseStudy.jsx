"use client";
import {useState} from "react";

const metricValue=(v,m)=>m.includes("NDCG")?v.toFixed(5):(v*100).toFixed(2)+"%";
function MetricGrid({items}){
  return <div className="section-metrics">{items.map(x=><div key={x.label}><span>{x.label}</span><strong>{x.value}</strong>{x.delta&&<small>{x.delta}</small>}{x.help&&<p>{x.help}</p>}</div>)}</div>;
}
function Chart({spec}){
  const choices=spec.metrics||(["cohort"].includes(spec.kind)?["NDCG@10","Recall@10"]:[]);
  const [metric,setMetric]=useState(spec.default_metric||choices[0]);
  if(spec.kind==="split"){
    const total=spec.rows.reduce((a,r)=>a+r.count,0);
    return <div className="chart-panel"><div className="split-strip">{spec.rows.map((r,i)=><div key={r.phase} style={{width:r.count/total*100+"%",background:["var(--split-a,#24c8cb)","var(--split-b,#5479a5)","var(--split-c,#bd83e7)"][i]}} title={r.count.toLocaleString()+" interactions"}/>)}</div><div className="split-labels">{spec.rows.map((r,i)=><div key={r.phase}><strong><span style={{background:["var(--split-a,#24c8cb)","var(--split-b,#5479a5)","var(--split-c,#bd83e7)"][i]}}/>{r.phase} · {(r.count/total*100).toFixed(1)}%</strong><p>{r.count.toLocaleString()} interactions</p><small>{r.cutoff}</small></div>)}</div></div>;
  }
  if(spec.kind==="model_comparison"&&spec.presentation==="table"){
    return <div className="table-scroll concise-results"><table><thead><tr><th scope="col">Model</th>{spec.metrics.map(m=><th scope="col" key={m}>{m}</th>)}</tr></thead><tbody>{spec.rows.map(r=><tr key={r.model} className={r.model===spec.highlight?"champion-row":undefined}><th scope="row">{r.model}</th>{spec.metrics.map(m=><td key={m}>{metricValue(r[m],m)}</td>)}</tr>)}</tbody></table></div>;
  }
  if(spec.kind==="model_comparison"){
    const rows=[...spec.rows].sort((a,b)=>b[metric]-a[metric]),max=Math.max(...rows.map(r=>r[metric]),.00001);
    return <div className="chart-panel"><div className="chart-top"><strong>{metric} by model</strong><label className="select-label">Metric <select value={metric} onChange={e=>setMetric(e.target.value)}>{choices.map(m=><option key={m}>{m}</option>)}</select></label></div><div className="model-bars">{rows.map(r=><div className="model-bar-row" key={r.model}><span className="bar-label">{r.model}</span><div className="chart-track"><div className={r.model===spec.highlight?"bar champion":"bar"} style={{width:r[metric]/max*100+"%"}}/></div><strong>{metricValue(r[metric],metric)}</strong></div>)}</div><details><summary>Exact comparison table</summary><div className="table-scroll"><table><thead><tr><th>Model</th>{spec.metrics.map(m=><th key={m}>{m}</th>)}</tr></thead><tbody>{spec.rows.map(r=><tr key={r.model}><td>{r.model}</td>{spec.metrics.map(m=><td key={m}>{metricValue(r[m],m)}</td>)}</tr>)}</tbody></table></div></details></div>;
  }
  if(spec.kind==="cohort"){
    const cohorts=[...new Set(spec.rows.map(r=>r.history))],models=[...new Set(spec.rows.map(r=>r.model))],max=Math.max(...spec.rows.map(r=>r[metric]));
    return <div className="chart-panel"><div className="chart-top"><strong>{metric} · reader cohorts</strong><label className="select-label">Cohort metric <select value={metric} onChange={e=>setMetric(e.target.value)}>{choices.map(m=><option key={m}>{m}</option>)}</select></label></div><div className="legend">{models.map((m,i)=><span key={m}><i style={{background:["var(--cohort-a,#56e1e0)","var(--cohort-b,#9884d5)","var(--cohort-c,#5f7e9c)"][i%3]}}/>{m}</span>)}</div><div className="cohort-grid">{cohorts.map(h=><div className="cohort" key={h}><h4>{h} historical books</h4>{models.map((m,i)=>{const r=spec.rows.find(r=>r.history===h&&r.model===m);return r?<div key={m} className="cohort-row" title={m+": "+metricValue(r[metric],metric)}><div className="chart-track"><div className="bar" style={{width:r[metric]/max*100+"%",background:["var(--cohort-a,#56e1e0)","var(--cohort-b,#9884d5)","var(--cohort-c,#5f7e9c)"][i%3]}}/></div><span>{metricValue(r[metric],metric)}</span></div>:null})}</div>)}</div></div>;
  }
  if(spec.kind==="interval"){
    const max=Math.max(...spec.rows.map(r=>r.upper))*1.16,min=Math.min(0,...spec.rows.map(r=>r.lower)),span=max-min;
    const pos=x=>(x-min)/span*100;
    return <div className="chart-panel"><div className="chart-top"><strong>Absolute NDCG@10 difference · 95% interval</strong></div>{spec.rows.map(r=><div className="interval-row" key={r.baseline}><span>{r.baseline}</span><div className="interval-track"><div className="interval-line" style={{left:pos(r.lower)+"%",width:(pos(r.upper)-pos(r.lower))+"%"}}/><div className="interval-dot" style={{left:pos(r.difference)+"%"}}/></div><strong>+{r.difference.toFixed(6)}</strong></div>)}<div className="table-scroll"><table><thead><tr><th>Baseline</th><th>95% lower</th><th>95% upper</th></tr></thead><tbody>{spec.rows.map(r=><tr key={r.baseline}><td>{r.baseline}</td><td>{r.lower.toFixed(6)}</td><td>{r.upper.toFixed(6)}</td></tr>)}</tbody></table></div></div>;
  }
  return null;
}
export function Section({section,compact=false}){
  return <section className="case-section"><h3>{section.title}</h3>{section.metrics&&<MetricGrid items={section.metrics}/>}
    {section.text&&<p>{section.text}</p>}
    {section.steps&&<div className="pipeline">{section.steps.map((s,i)=><div key={s.title}>{!compact&&<span>{String(i+1).padStart(2,"0")}</span>}<strong>{s.title}</strong><small>{s.label}</small></div>)}</div>}
    {section.timeline&&<div className="timeline">{section.timeline.map((s,i)=><div className="stage" key={s.phase}><span className="stage-no">{String(i+1).padStart(2,"0")}</span><div><h4>{s.phase}</h4><small>{s.method}</small><p>{s.finding}</p></div></div>)}</div>}
    {section.bullets&&<ul className="bullet-list">{section.bullets.map((s,i)=><li key={i}>{s}</li>)}</ul>}
    {section.chart&&<Chart spec={section.chart}/>}
    {section.table&&<div className="table-scroll"><table><thead><tr>{section.table.columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{section.table.rows.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}
    {section.note&&<p className="section-note">{section.note}</p>}
  </section>;
}
export function IntegrationPanel({integration}){
  const {name,url,embed,description,pending}=integration;
  return <section className="case-section integration-panel">
    <div className="integration-heading">
      <div><h3>{name}</h3><p>{description}</p></div>
      {url&&<a className="outline-button" href={url} target="_blank" rel="noreferrer">Open {name.toLowerCase()} ↗</a>}
    </div>
    {embed?<iframe className="dashboard-frame" title={name} src={embed} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="fullscreen"/>:url?<p className="integration-notice">Open the hosted application using the link above.</p>:<p className="integration-notice">{pending}</p>}
  </section>;
}
export default function CaseStudy({project,integrations=[]}){
  const [active,setActive]=useState(0);
  const tabs=project.tabs.flatMap(t=>[t,...integrations.filter(i=>i.after===t.name)]);
  const selected=tabs[active]||tabs[0];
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
  return <div className="case-study">
    <div className="case-tabs" role="tablist" aria-label="Project sections">{tabs.map((t,i)=><button type="button" role="tab" tabIndex={i===active?0:-1} aria-selected={i===active} aria-controls={"case-panel-"+i} id={"case-tab-"+i} key={t.name} className={i===active?"active":""} onClick={()=>setActive(i)} onKeyDown={e=>handleKey(e,i)}>{t.name.toLowerCase()==="case study"?"Project Deep Dive":t.name}</button>)}</div>
    <div role="tabpanel" id={"case-panel-"+active} aria-labelledby={"case-tab-"+active} key={active}>{selected.id?<IntegrationPanel integration={selected}/>:selected.sections.map((s,i)=><Section key={i} section={s} compact={project.slug==="readnext"}/>)}</div>
  </div>;
}
