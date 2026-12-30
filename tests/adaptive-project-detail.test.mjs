import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {project} from "../lib/content.mjs";
test("Adaptive dataset provenance and benchmark summaries match documented project results",()=>{
  const p=project("adaptive-asset-allocation");
  assert.match(p.dataset_summary,/Yahoo Finance/);
  assert.match(p.dataset_summary,/FRED/);
  assert.match(p.dataset_summary,/21/);
  assert.match(p.backtest.description,/2019.*2026/);
  assert.match(p.backtest.description,/quarter/i);
  assert.match(p.backtest.description,/one-day/);
  const r=p.tabs[0].sections.find(s=>s.title==="Historical backtest results").table.rows;
  const net=r.find(row=>row[0]==="Regime strategy — net");
  const baseline=r.find(row=>row[0]==="Static 60/40");
  assert.deepEqual(p.hero_metrics.map(m=>m.value),net.slice(2));
  assert.deepEqual(p.hero_metrics.map(m=>m.benchmark),baseline.slice(2).map(v=>"vs. "+v+" static 60/40"));
  assert.deepEqual(p.hero_metrics.map(m=>m.delta),["+1.98 pp","−1.72 pp","+0.28","7.02 pp smaller"]);
});
test("Adaptive hero provides real tabs and a separate repository link",()=>{
  const c=readFileSync("components/AdaptiveProject.jsx","utf8");
  assert.match(c,/role="tablist"/);
  assert.match(c,/role="tabpanel"/);
  assert.match(c,/href=\{repo\}/);
  assert.match(c,/IntegrationPanel/);
  const route=readFileSync("app/projects/[slug]/page.jsx","utf8");
  assert.match(route,/if\(adaptive\)return <AdaptiveProject/);
});
