import test from "node:test";
import assert from "node:assert/strict";
import {handleRecommendation} from "../lib/distributed-live-demo-server.mjs";

const env={DISTRIBUTED_ML_API_URL:"https://example.westus2.azurecontainerapps.io",DISTRIBUTED_ML_API_KEY:"test-secret-only"};
const req=(id,headers={})=>new Request("http://localhost/api/distributed-ml/recommend",{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify({user_id:id})});
const mocked={user_id:30,candidate_count:200,cache_hit:false,replica_pid:561,gateway_latency_ms:165.25,inference_latency_ms:125.879,recommendations:[{rank_position:1,streamer:"sample",rank_score:.99,candidate_sources:"history",seen_before:1,private_field:"not exposed"}]};
test("Routes an allowlisted ID to fixed Azure endpoint; key stays on server",async()=>{
  const response=await handleRecommendation(req(30),env,async(url,opts)=>{
    assert.equal(String(url),"https://example.westus2.azurecontainerapps.io/recommend/30?top_k=10&candidate_k=200");
    assert.equal(opts.headers["X-Demo-Key"],"test-secret-only");
    assert.equal(opts.redirect,"error");
    return Response.json(mocked);
  });
  assert.equal(response.status,200);assert.equal(response.headers.get("Cache-Control"),"no-store");
  const data=await response.json();assert.equal(data.replica_pid,561);assert.equal(data.recommendations[0].seen_before,true);assert.ok(!JSON.stringify(data).includes("test-secret-only"));assert.ok(!JSON.stringify(data).includes("private_field"));
});
test("Rejects unsupported, string and cross-site requests without calling Azure",async()=>{
  const noFetch=()=>{throw Error("must not call fetch")};
  assert.equal((await handleRecommendation(req(999),env,noFetch)).status,400);
  assert.equal((await handleRecommendation(req("30"),env,noFetch)).status,400);
  assert.equal((await handleRecommendation(req(30,{"sec-fetch-site":"cross-site"}),env,noFetch)).status,403);
  assert.equal((await handleRecommendation(req(30),{},noFetch)).status,503);
});
test("Preserves cache-hit timing and null worker PID",async()=>{
  const response=await handleRecommendation(req(30),env,async()=>Response.json({...mocked,cache_hit:true,replica_pid:null,inference_latency_ms:0,gateway_latency_ms:.457}));
  const data=await response.json();assert.equal(data.cache_hit,true);assert.equal(data.replica_pid,null);assert.equal(data.inference_latency_ms,0);
});
test("Handles rate limits, upstream errors and timeouts without leaking secrets",async()=>{
  const limited=await handleRecommendation(req(30),env,async()=>new Response("untrusted", {status:429}));
  assert.equal(limited.status,429);assert.equal(limited.headers.get("Retry-After"),"60");
  const failed=await handleRecommendation(req(30),env,async()=>new Response("test-secret-only",{status:401}));
  assert.equal(failed.status,502);assert.ok(!(await failed.text()).includes("test-secret-only"));
  assert.equal((await handleRecommendation(req(30),env,async()=>{throw new DOMException("timeout","TimeoutError")})).status,504);
  assert.equal((await handleRecommendation(req(30),env,async()=>Response.json({}))).status,502);
});

test("Keeps original card artwork and adds the Azure deployment highlight and live tab",async()=>{
  const {readFileSync}=await import("node:fs");
  const project=JSON.parse(readFileSync("content/projects/distributed-ml.json","utf8"));
  assert.equal(project.thumbnail,"/images/distributed-ml.png");
  assert.equal(project.card_deployment.platform,"Microsoft Azure · Container Apps");
  assert.equal(project.card_deployment.description,"Inference engine & Redis deployed on");
  assert.match(readFileSync("components/FeaturedCard.jsx","utf8"),/p\.card_deployment/);
  assert.match(readFileSync("components/DistributedProject.jsx","utf8"),/Live Demo/);
  assert.match(readFileSync("components/DistributedProject.jsx","utf8"),/<DistributedLiveDemo\/>/);
});
