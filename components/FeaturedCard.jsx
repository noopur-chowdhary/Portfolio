import ProjectArtwork from "./ProjectArtwork";

export default function FeaturedCard({project:p}){
 const metrics=p.card_metrics?.slice(0,2);
 return <a href={"/projects/"+p.slug} className="feature-card" data-project={p.slug}>
   <div className="feature-visual">{p.thumbnail?<img src={p.thumbnail} alt={p.thumbnail_alt||""} loading="lazy"/>:<ProjectArtwork kind={p.artwork||"readnext"}/>}<span className="feature-arrow" aria-hidden="true"><span className="diagonal-arrow"/></span></div>
   <div className="feature-content">
     <p className="feature-category">{p.category}</p>
     <h3>{p.title}</h3>
     <p className="feature-description">{p.subtitle}</p>
     {metrics?.length?<div className="feature-metrics">{metrics.map(m=><span key={m.label}><strong>{m.value}</strong> {m.label}</span>)}</div>:<p className="feature-status">Case study in preparation</p>}
   </div>
 </a>;
}
