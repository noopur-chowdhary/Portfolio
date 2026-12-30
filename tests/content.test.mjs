import test from "node:test";
import assert from "node:assert/strict";
import {projects,project,externalUrl} from "../lib/content.mjs";
test("ReadNext recorded results and expandable projects",()=>{
  const p=project("readnext");assert.ok(p);
  assert.equal(new Set(projects().map(p=>p.slug)).size,projects().length);
  const rows=p.tabs.find(t=>t.name==="Case study").sections.find(s=>s.chart?.kind==="model_comparison").chart.rows;
  const champion=rows.find(r=>r.model==="Optimized LambdaMART");
  assert.equal(champion["NDCG@10"],0.06784973065711292);assert.equal(champion["Recall@10"],0.037034385024727036);
});
test("No fabricated or unsafe external URL",()=>{
  assert.equal(externalUrl(null),null);assert.equal(externalUrl("javascript:alert(1)"),null);assert.ok(externalUrl("https://github.com/example/example"));
});

import {featuredProjects,streamlitUrl,profile} from "../lib/content.mjs";
test("homepage featured projects are the same records as catalog projects",()=>{
  const featured=featuredProjects();
  assert.deepEqual(featured.map(p=>p.slug),projects().filter(p=>p.featured===true).map(p=>p.slug));
  assert.ok(featured.every(p=>projects().some(q=>q.slug===p.slug)));
  assert.equal(profile().name,"Noopur Chowdhary");
});
test("Streamlit embed accepts only HTTPS Streamlit Cloud hostnames",()=>{
  assert.equal(streamlitUrl(null),null);
  assert.equal(streamlitUrl("https://streamlit.app.invalid"),null);
  assert.equal(streamlitUrl("http://demo.streamlit.app"),null);
  assert.equal(streamlitUrl("https://example.streamlit.app/"),"https://example.streamlit.app/?embed=true");
});

import {readnextIntegrations} from "../lib/content.mjs";
test("ReadNext uses real methods and a separate dashboard and demo integration",()=>{
  const p=project("readnext");
  assert.ok(p.models_and_methods.some(m=>m.name==="Optimized LambdaMART"&&m.champion));
  assert.ok(p.models_and_methods.some(m=>m.name==="Adaptive RRF"));
  const [dashboard,demo]=readnextIntegrations({...p,dashboard_url:null,live_demo_url:null});
  assert.equal(dashboard.after,"Case study");
  assert.equal(demo.after,"Case study");
  assert.equal(dashboard.url,null);assert.equal(dashboard.embed,null);
  assert.equal(demo.url,null);assert.equal(demo.embed,null);
  const configured=readnextIntegrations({...p,dashboard_url:"https://evaluation.streamlit.app",live_demo_url:"https://recommendations.streamlit.app"});
  assert.equal(configured[0].embed,"https://evaluation.streamlit.app/?embed=true");
  assert.equal(configured[1].embed,"https://recommendations.streamlit.app/?embed=true");
  const external=readnextIntegrations({...p,dashboard_url:"https://invalid.example.com",live_demo_url:"https://demo.example.com"});
  assert.equal(external[0].url,null);
  assert.equal(external[1].embed,null);assert.equal(external[1].url,"https://demo.example.com/");
});

test("ReadNext has a single concise case study and two integration tabs",()=>{
  const p=project("readnext");
  const integrations=readnextIntegrations(p);
  const names=p.tabs.flatMap(t=>[t.name,...integrations.filter(i=>i.after===t.name).map(i=>i.name)]);
  assert.deepEqual(names,["Case study","Interactive dashboard","Live demo"]);
  assert.equal(p.stack.filter(s=>s==="Streamlit").length,1);
  assert.ok(!p.stack.some(s=>s.includes("planned")));
  assert.ok(p.tabs[0].sections.length<=6);
});
