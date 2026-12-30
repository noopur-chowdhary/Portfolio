import test from "node:test";
import assert from "node:assert/strict";
import {bioLayout,makeMolecularRibbon,SEQUENCE} from "../lib/bio-scene.mjs";
import {featuredProjects,projects} from "../lib/content.mjs";
test("Published projects in the intended order",()=>{
 const p=featuredProjects();
 assert.deepEqual(p.map(x=>x.slug).slice(0,3),["readnext","adaptive-asset-allocation","productpulse"]);
 assert.deepEqual(projects().map(x=>x.slug).slice(0,3),["readnext","adaptive-asset-allocation","productpulse"]);
 assert.ok(p.every(x=>x.hero_metrics?.length));
 assert.ok(!p[1].card_metrics?.length);
 assert.ok(p[1].card_tags.includes("Gaussian HMM"));
 assert.equal(p[1].hero_metrics.find(x=>x.label==="Net CAGR").value,"12.08%");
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
