import test from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {project,featuredProjects,adaptiveIntegrations} from "../lib/content.mjs";
test("Adaptive card communicates the ML method and exposures without performance metrics",()=>{
  const p=project("adaptive-asset-allocation");
  assert.deepEqual(featuredProjects().map(x=>x.slug).slice(0,3),["readnext","adaptive-asset-allocation","productpulse"]);
  assert.equal(p.category,"Unsupervised Learning · Time Series Analysis");
  assert.deepEqual(p.card_tags,["Gaussian HMM","Regime Detection"]);
  assert.deepEqual(p.card_assets,["Equities","Corporate Credit","Treasuries","Gold","Commodities"]);
  assert.ok(!p.card_metrics?.length);
  assert.ok(p.hero_metrics?.length);
  assert.equal(p.thumbnail,"/images/adaptive-asset-allocation.png");
  assert.ok(existsSync("public"+p.thumbnail));
  assert.ok(p.repo_url.includes("noopur-chowdhary/Market-Regime-Detection-Dynamic-Multi-Asset-Portfolio-Allocation"));
});
test("Adaptive Deep Dive and Interactive Demo are wired without invented deployment URLs",()=>{
  const p=project("adaptive-asset-allocation");
  assert.equal(p.tabs[0].name,"Project Deep Dive");
  const [demo]=adaptiveIntegrations({...p,live_demo_url:null,dashboard_url:null});
  assert.equal(demo.after,"Project Deep Dive");
  assert.equal(demo.name,"Interactive Demo");
  assert.equal(demo.url,null);assert.equal(demo.embed,null);
  const [hosted]=adaptiveIntegrations({...p,live_demo_url:"https://example.streamlit.app"});
  assert.equal(hosted.embed,"https://example.streamlit.app/?embed=true");
});
