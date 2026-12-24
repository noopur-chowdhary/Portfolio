import FeaturedCard from "../../components/FeaturedCard";
import {projects} from "../../lib/content.mjs";
export const metadata={title:"Projects"};
export default function Projects(){
  const all=projects();
  return <main id="main" className="wrap interior-page">
    <div className="page-heading"><h1>Projects</h1><p>Machine learning systems, from data to deployment.</p></div>
    <div className="featured-grid">{all.map(p=><FeaturedCard key={p.slug} project={p}/>)}</div>
  </main>;
}
