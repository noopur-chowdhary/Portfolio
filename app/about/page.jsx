import {profile,photoPath,externalUrl} from "../../lib/content.mjs";
import Portrait from "../../components/Portrait";
import GraphArtwork from "../../components/GraphArtwork";
export const metadata={title:"About"};
export default function About(){
  const p=profile();
  return <main id="main" className="wrap interior-page">
    <div className="about-hero">
      <div><Portrait src={photoPath()} name={p.name}/><div className="page-heading">
        <h1>{p.name}</h1><p className="identity-subtitle">{p.headline}</p><p>{p.university}</p></div>
        <p className="about-intro">{p.intro}</p>
        {externalUrl(p.linkedin_url)&&<a className="outline-button" href={externalUrl(p.linkedin_url)} target="_blank" rel="noreferrer">LinkedIn</a>}
      </div>
      <div className="about-graphic"><GraphArtwork/></div>
    </div>
    <section className="career-section"><h2>Career & education</h2><ol className="career-timeline">{p.journey.map(x=><li key={x.organization}><span className="career-node"/><strong>{x.organization}</strong><p>{x.role}</p></li>)}</ol></section>
    <section className="interests-section"><h2>Interests</h2><ul className="interests-list">{p.interests.map(x=><li key={x}>{x}</li>)}</ul></section>
  </main>;
}
