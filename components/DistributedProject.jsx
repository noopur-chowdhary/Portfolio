"use client";

import {useState} from "react";
import Link from "next/link";
import {Section} from "./CaseStudy";
import DistributedLiveDemo from "./DistributedLiveDemo";

function Bars({rows,format,maxValue,better="higher"}){
  const ceiling=maxValue??Math.max(...rows.map(r=>r.value),1e-9);
  const best=better==="lower"?Math.min(...rows.map(r=>r.value)):Math.max(...rows.map(r=>r.value));
  return <div className="distributed-bars">{rows.map(r=><div className="distributed-bar-row" key={r.label}>
    <span>{r.label}</span><div className="distributed-track" aria-hidden="true"><div className={r.value===best?"distributed-bar best":"distributed-bar"} style={{width:Math.max(0,Math.min(100,r.value/ceiling*100))+"%"}}/></div>
    <strong>{format(r.value)}</strong>
  </div>)}</div>;
}

function Dashboard({benchmark:b}){
  const [quality,setQuality]=useState("ranking");
  const [scaling,setScaling]=useState("throughput");
  const [latency,setLatency]=useState("p95");
  const qualityRows=quality==="ranking"?b.ranking:b.retrieval;
  const scaleLabel={throughput:"Throughput (requests/s)",p50:"HTTP P50 latency (ms)",p95:"HTTP P95 latency (ms)"};
  const scaleFormat=v=>scaling==="throughput"?v.toFixed(2)+" req/s":v.toFixed(1)+" ms";
  return <section className="distributed-dashboard" aria-label="Interactive historical benchmark dashboard">
    <h2>Recorded benchmark results</h2>
    <p className="backtest-explainer">Explore model quality and serving performance from the project’s local evaluation runs.</p>
    <div className="distributed-dashboard-grid">
      <section className="distributed-chart">
        <div className="distributed-chart-heading"><h3>Recommendation quality</h3><label>Evaluation
          <select value={quality} onChange={e=>setQuality(e.target.value)}><option value="ranking">Ranking</option><option value="retrieval">Candidate retrieval</option></select>
        </label></div>
        <Bars rows={qualityRows} format={v=>v.toFixed(4)} maxValue={1}/>
        <p className="section-note">{quality==="ranking"?"HistGradientBoosting ranking metrics use the recorded candidate set. They are not full-catalog recall.":"Candidate retrieval is evaluated before ranking; repeat and new-item recall measure different cases."}</p>
      </section>
      <section className="distributed-chart">
        <div className="distributed-chart-heading"><h3>Inference-path latency</h3></div>
        <Bars rows={b.inference} format={v=>v.toFixed(2)+" ms"} maxValue={b.total_inference_ms}/>
        <p className="distributed-highlight"><strong>{b.total_inference_ms.toFixed(2)} ms</strong> recorded total mean</p>
        <p className="section-note">Excludes HTTP overhead. Individual rounded stage means may not sum exactly to the reported total.</p>
      </section>
      <section className="distributed-chart">
        <div className="distributed-chart-heading"><h3>Ray Serve replica scaling</h3><label>Metric
          <select value={scaling} onChange={e=>setScaling(e.target.value)}>{Object.entries(scaleLabel).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
        </label></div>
        <Bars rows={b.scaling.map(r=>({label:r.replicas+(r.replicas===1?" replica":" replicas"),value:r[scaling]}))} format={scaleFormat} better={scaling==="throughput"?"higher":"lower"}/>
        <p className="section-note">100 requests, concurrency 10, local CPU. Two replicas delivered the highest tested throughput, while four reduced P95 latency.</p>
      </section>
      <section className="distributed-chart">
        <div className="distributed-chart-heading"><h3>Cache hit vs. miss</h3><label>Percentile
          <select value={latency} onChange={e=>setLatency(e.target.value)}><option value="p50">P50</option><option value="p95">P95</option><option value="p99">P99</option></select>
        </label></div>
        <Bars rows={b.load.map(r=>({label:r.label,value:r[latency]}))} format={v=>v+" ms"} better="lower"/>
        <p className="distributed-highlight"><strong>{b.cache_hit_rate.toFixed(1)}%</strong> observed cache-hit rate</p>
        <p className="section-note">Dockerized Locust run: 10 users for 2 minutes.</p>
      </section>
    </div>
    <section className="case-section"><h3>Locust request outcomes</h3><div className="table-scroll">
      <table><thead><tr><th scope="col">Request type</th><th scope="col">Requests</th><th scope="col">Failures</th><th scope="col">P50</th><th scope="col">P95</th><th scope="col">P99</th></tr></thead>
      <tbody>{b.load.map(r=><tr key={r.label}><th scope="row">{r.label}</th><td>{r.requests.toLocaleString("en-US")}</td><td>{r.failures}</td><td>{r.p50} ms</td><td>{r.p95} ms</td><td>{r.p99} ms</td></tr>)}</tbody></table>
    </div></section>
  </section>;
}

export default function DistributedProject({project:p,repo,repoIcon}){
  const [active,setActive]=useState(0);
  const names=["Project Deep Dive","Interactive Dashboard","Live Demo"];
  function handleKey(e,i){
    let next;
    if(e.key==="ArrowRight")next=(i+1)%names.length;
    else if(e.key==="ArrowLeft")next=(i+names.length-1)%names.length;
    else if(e.key==="Home")next=0;
    else if(e.key==="End")next=names.length-1;
    else return;
    e.preventDefault();setActive(next);
    e.currentTarget.parentElement.querySelectorAll('[role="tab"]')[next]?.focus();
  }
  return <main id="main" className="wrap detail-page adaptive-page distributed-page">
    <Link href="/projects" className="back-link">← All projects</Link>
    <section className="detail-hero">
      <div className="detail-intro">
        <p className="eyebrow">{p.category}</p><h1>{p.title}</h1>
        <p className="detail-subtitle">{p.subtitle}</p><p className="project-summary">{p.motivation}</p>
        <p className="project-summary">{p.summary}</p>
        <div className="adaptive-dataset"><h2>Dataset</h2><p>{p.dataset_summary}</p></div>
        <div className="readnext-tooling">
          <div className="tooling-row"><span className="tooling-label">Models &amp; methods</span>
            <div className="tags">{p.models_and_methods.map(m=><span key={m.name} title={m.role}>{m.name}</span>)}</div>
          </div>
          <div className="tooling-row"><span className="tooling-label">Tech stack</span>
            <div className="tags">{p.stack.map(s=><span key={s}>{s}</span>)}</div>
          </div>
        </div>
        <div className="adaptive-action-row">
          <div className="adaptive-tabs" role="tablist" aria-label="Distributed ML project sections">
            {names.map((name,i)=><button key={name} type="button" role="tab" id={"distributed-tab-"+i} aria-controls={"distributed-panel-"+i} aria-selected={active===i} tabIndex={active===i?0:-1} className={"outline-button"+(active===i?" active":"")} onClick={()=>setActive(i)} onKeyDown={e=>handleKey(e,i)}>{name}</button>)}
          </div>
          {repo&&<a className="outline-button" href={repo} target="_blank" rel="noreferrer">{repoIcon} GitHub repository</a>}
        </div>
      </div>
      <div className="adaptive-cover distributed-cover"><img src={p.thumbnail} alt={p.thumbnail_alt} fetchPriority="high"/></div>
    </section>
    <div id="distributed-panel-0" role="tabpanel" aria-labelledby="distributed-tab-0" hidden={active!==0} tabIndex={0} className="adaptive-panel">
      <section className="detail-result"><h2>Project at a glance</h2><p className="backtest-explainer">Selected recorded evaluation and serving results.</p><div className="hero-metrics">{p.hero_metrics.map(m=><div key={m.label}><span>{m.label}</span><strong>{m.value}</strong><small>{m.help}</small></div>)}</div></section>
      <div className="adaptive-deep-dive">{p.tabs[0].sections.map(s=><Section key={s.title} section={s} compact/>)}</div>
    </div>
    <div id="distributed-panel-1" role="tabpanel" aria-labelledby="distributed-tab-1" hidden={active!==1} tabIndex={0} className="adaptive-panel">
      <Dashboard benchmark={p.benchmark}/>
    </div>
    <div id="distributed-panel-2" role="tabpanel" aria-labelledby="distributed-tab-2" hidden={active!==2} tabIndex={0} className="adaptive-panel">
      <DistributedLiveDemo/>
    </div>
    
  </main>;
}
