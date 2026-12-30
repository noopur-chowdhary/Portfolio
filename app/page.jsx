import Link from "next/link";
import {featuredProjects, profile, photoPath} from "../lib/content.mjs";
import BioIntelligence from "../components/BioIntelligence";
import FeaturedCard from "../components/FeaturedCard";
import Portrait from "../components/Portrait";

export default function Home(){
  const p=profile(),featured=featuredProjects();
  return <main id="main" className="portfolio-home">
    <div className="home-hero"><div className="wrap">
    <section className="identity-row" aria-label="Introduction">
      <div className="identity-main">
        <Portrait src={photoPath()} name={p.name}/>
        <div className="identity-copy"><h1>{p.name}</h1><p className="signature">{p.tagline}</p></div>
      </div>
      <div className="identity-meta"><p>{p.headline}</p><p>{p.university}</p></div>
    </section>
    <BioIntelligence/>
    </div></div>
    {featured.length>0&&<section className="featured-section" aria-labelledby="featured-heading">
      <div className="featured-inner wrap">
      <div className="feature-heading"><h2 id="featured-heading">Featured projects</h2><Link href="/projects">All projects <span className="diagonal-arrow" aria-hidden="true"/></Link></div>
      <div className="featured-grid">{featured.map(p=><FeaturedCard key={p.slug} project={p}/>)}</div>
      </div>
    </section>}
  </main>;
}
