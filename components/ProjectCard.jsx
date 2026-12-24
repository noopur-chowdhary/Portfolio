import Link from "next/link";
import {externalUrl} from "../lib/content.mjs";
import GraphArtwork from "./GraphArtwork";

export default function ProjectCard({p,compact=false}){
  const metrics=compact?p.card_metrics?.slice(0,2):p.card_metrics;
  return <article className={"project-card"+(compact?" project-card-compact":"")}>
    <div className="project-visual">{p.thumbnail?<img src={p.thumbnail} alt={p.thumbnail_alt||p.title} loading="lazy"/>:<GraphArtwork label="Illustrative network graphic, not a measured embedding"/>}</div>
    <div className="project-copy">
      <div><h3><Link href={"/projects/"+p.slug}>{p.title}</Link></h3>
      <p className="project-subtitle">{p.subtitle}</p></div>
      {metrics&&<div className="card-metrics" aria-label="Recorded project outcomes">{metrics.map(m=><div key={m.label}><strong>{m.value}</strong><span>{m.label}</span></div>)}</div>}
      {!compact&&<div className="tags">{p.stack?.map(s=><span key={s}>{s}</span>)}</div>}
      <div className="project-card-actions"><Link className="case-link" href={"/projects/"+p.slug}>View case study <span aria-hidden="true"> →</span></Link>
      {externalUrl(p.repo_url)&&<a className="outline-button" href={externalUrl(p.repo_url)} target="_blank" rel="noreferrer">GitHub</a>}</div>
    </div>
  </article>;
}
