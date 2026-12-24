import {profile,resumePath} from "../../lib/content.mjs";
import Link from "next/link";
export const metadata={title:"Resume"};
export default function Resume(){
  const p=profile(),pdf=resumePath();
  return <main id="main" className="wrap interior-page">
    <div className="page-heading"><h1>Resume</h1><p>{p.name} · {p.headline}</p></div>
    {pdf?<section className="resume-layout"><div className="resume-action"><a className="outline-button primary-button" href={pdf} download>Download PDF</a><a className="outline-button" href={pdf} target="_blank" rel="noreferrer">Open PDF</a></div><iframe className="resume-pdf" title="Resume PDF" src={pdf}/></section>:
    <section className="resume-summary"><div className="resume-action"><p className="muted">Resume PDF not yet available.</p></div>
      <article className="resume-paper"><h2>{p.name}</h2><p>{p.headline}</p><hr/><h3>Education</h3><strong>{p.university}</strong><p>{p.journey[0].role}</p><hr/>
      <h3>Experience</h3>{p.journey.slice(1).map(x=><div key={x.organization}><strong>{x.organization}</strong><p>{x.role}</p></div>)}<hr/>
      <h3>Selected projects</h3><strong>ReadNext</strong><p>End-to-end book recommendation system.</p><hr/><h3>Technical areas</h3><p>Machine learning, Python, SQL, data engineering and cloud platforms.</p><p className="resume-note">Profile summary · full resume to be added.</p></article></section>}
    <p className="resume-project-link"><Link href="/projects">View projects</Link></p>
  </main>;
}
