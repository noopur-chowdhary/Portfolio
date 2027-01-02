import ProjectArtwork from "./ProjectArtwork";

export default function FeaturedCard({project:p}){
 const metrics=p.card_metrics?.slice(0,2);
 const hasCustomCard=p.slug==="adaptive-asset-allocation"||p.slug==="productpulse"||p.slug==="distributed-ml";
 return <a href={"/projects/"+p.slug} className="feature-card" data-project={p.slug}>
   <div className="feature-visual">{p.thumbnail?<img src={p.thumbnail} alt={p.thumbnail_alt||""} loading="lazy"/>:<ProjectArtwork kind={p.artwork||"readnext"}/>}<span className="feature-arrow" aria-hidden="true"><span className="diagonal-arrow"/></span></div>
   <div className="feature-content">
     <p className="feature-category">{p.category}</p>
     <h3>{p.title}</h3>
     <p className="feature-description">{hasCustomCard?p.card_description:p.subtitle}</p>
     {p.card_deployment&&<p className="cloud-deployment"><span>{p.card_deployment.description}</span><strong>{p.card_deployment.platform}</strong></p>}
     {hasCustomCard?<><div className="feature-card-tags">{p.card_tags?.map(t=><span key={t}>{t}</span>)}</div><p className="feature-assets">{p.card_assets?.join(" · ")}</p></>:metrics?.length?<div className="feature-metrics">{metrics.map(m=><span key={m.label}><strong>{m.value}</strong> {m.label}</span>)}</div>:<p className="feature-status">Case study in preparation</p>}
   </div>
 </a>;
}
