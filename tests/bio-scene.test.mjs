import test from "node:test";
import assert from "node:assert/strict";
import {bioLayout,makeMolecularRibbon,SEQUENCE} from "../lib/bio-scene.mjs";
import {featuredProjects} from "../lib/content.mjs";
test("Six unique featured projects with exactly one populated evaluation",()=>{
 const p=featuredProjects();
 assert.equal(p.length,6);assert.equal(new Set(p.map(x=>x.slug)).size,6);
 assert.ok(p.find(x=>x.slug==="readnext")?.card_metrics?.length);
 for(const draft of p.filter(x=>x.slug!=="readnext")){
   assert.equal(draft.status,"case-study-draft");assert.equal(draft.card_metrics,undefined);assert.equal(draft.hero_metrics,undefined);
 }
});
test("Conceptual DNA scene contains a valid base string and finite 3D coordinates",()=>{
 assert.match(SEQUENCE,/^[ACGT]+$/);
 const ribbon=makeMolecularRibbon();assert.ok(ribbon.length>300);
 for(const p of ribbon)for(const k of ["x","y","z"])assert.ok(Number.isFinite(p[k]));
 assert.ok(new Set(ribbon.map(p=>p.z)).size>100);
});
test("DNA visualization chooses a vertical layout on a phone",()=>{
 const d=bioLayout(1200,320),m=bioLayout(350,430);
 assert.ok(d.seq.x<d.net.x&&d.net.x<d.protein.x);
 assert.equal(m.mobile,true);assert.ok(m.seq.y<m.net.y&&m.net.y<m.protein.y);
});
