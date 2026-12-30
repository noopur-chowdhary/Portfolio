import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const root=join(process.cwd(),"content");
const publicRoot=join(process.cwd(),"public");
const read=(path)=>JSON.parse(readFileSync(path,"utf8"));

export function profile(){return read(join(root,"profile.json"))}
export function projects(){
  const list=readdirSync(join(root,"projects")).filter(n=>n.endsWith(".json")).map(n=>read(join(root,"projects",n)));
  const seen=new Set();
  for(const p of list){
    if(!/^[a-z0-9-]+$/.test(p.slug)||seen.has(p.slug))throw new Error("Invalid project slug: "+p.slug);
    seen.add(p.slug);
  }
  return list.filter(p=>p.published!==false).sort((a,b)=>(a.order??99)-(b.order??99)||a.title.localeCompare(b.title));
}
export function featuredProjects(){return projects().filter(p=>p.featured===true)}
export function project(slug){return projects().find(p=>p.slug===slug)}
export function externalUrl(value){
  try{const url=new URL(value);return url.protocol==="https:"&&!url.username&&!url.password?url.toString():null}catch{return null}
}
export function streamlitUrl(value){
  const safe=externalUrl(value);
  if(!safe)return null;
  const u=new URL(safe);
  if(!(u.hostname==="streamlit.app"||u.hostname.endsWith(".streamlit.app")))return null;
  u.searchParams.set("embed","true");
  return u.toString();
}
export function photoPath(){
  for(const ext of ["webp","jpg","jpeg","png"]){
    const relative="images/profile."+ext;
    if(existsSync(join(publicRoot,relative)))return "/"+relative;
  }
  return null;
}
export function resumePath(){return existsSync(join(publicRoot,"resume.pdf"))?"/resume.pdf":null}


// ReadNext's two interactive experiences are deliberately separate.
// A missing URL is a pending deployment, never a simulated app.
export function readnextIntegrations(p){
  const dashboard=streamlitUrl(p.dashboard_url),demo=externalUrl(p.live_demo_url),demoEmbed=streamlitUrl(p.live_demo_url);
  return [
    {
      id:"dashboard",name:"Interactive dashboard",after:"Case study",
      url:dashboard?externalUrl(p.dashboard_url):null,embed:dashboard,
      description:"Explore model comparisons, ranking metrics and reader-cohort results in Streamlit.",
      pending:"The Streamlit dashboard has not been published yet. Recorded results are available in the case study."
    },
    {
      id:"demo",name:"Live demo",after:"Case study",
      url:demo,embed:demoEmbed,
      description:"Choose books from the catalogue and request personalized recommendations from the ReadNext service.",
      pending:"The public recommendation demo is not deployed yet. The local inference service was verified."
    }
  ];
}


// Adaptive Asset Allocation will have a single real hosted Streamlit demo.
export function adaptiveIntegrations(p){
  const candidate=p.live_demo_url||p.dashboard_url;
  const embed=streamlitUrl(candidate),url=embed?externalUrl(candidate):null;
  return [{
    id:"adaptive-demo",name:"Interactive Demo",
    after:p.tabs?.[0]?.name||"Project Deep Dive",
    url,embed,
    description:"Explore historical market regimes, model-generated asset weights and benchmark performance.",
    pending:"The interactive historical market-regime explorer is in preparation."
  }];
}
