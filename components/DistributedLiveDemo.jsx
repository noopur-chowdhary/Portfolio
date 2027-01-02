"use client";

import {useState} from "react";

const users = [1, ...Array.from({length:13}, (_,i)=>30+i)];
const ms = value => typeof value === "number" && Number.isFinite(value) ? value.toFixed(3)+" ms" : "—";
const labels = {history:"History", popularity:"Popularity", svd:"SVD"};

export default function DistributedLiveDemo(){
  const [userId,setUserId] = useState(30);
  const [result,setResult] = useState(null);
  const [previous,setPrevious] = useState(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function recommend(e){
    e.preventDefault();
    if(busy)return;
    setBusy(true);setError("");
    try{
      const response=await fetch("/api/distributed-ml/recommend",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({user_id:userId}),cache:"no-store"
      });
      const data=await response.json();
      if(!response.ok)throw new Error(data.error || "The inference service is unavailable. Please try again.");
      setPrevious(result);
      setResult(data);
    }catch(err){
      setError(err instanceof Error?err.message:"Unable to contact the inference service.");
    }finally{setBusy(false)}
  }
  const comparable=previous && result && previous.user_id===result.user_id && !previous.cache_hit && result.cache_hit && result.gateway_latency_ms>0;
  return <section className="distributed-live">
    <h2>Live recommendation engine</h2>
    <p className="backtest-explainer">Choose a sample Twitch user to retrieve 200 candidates and rank the top 10 streamers using the deployed ML service. Repeat the request to see Redis caching in action.</p>
    <div className="distributed-live-flow" aria-label="Serving architecture">
      <span>Next.js</span><span aria-hidden="true">→</span><span>FastAPI gateway</span><span aria-hidden="true">→</span><span>Redis / Ray Serve</span>
    </div>
    <form className="distributed-live-form" onSubmit={recommend}>
      <label>Sample user ID<select value={userId} disabled={busy} onChange={e=>{setUserId(Number(e.target.value));setResult(null);setPrevious(null);setError("")}}>
        {users.map(id=><option key={id} value={id}>User {id}</option>)}
      </select></label>
      <button type="submit" className="outline-button active" disabled={busy}>{busy?"Requesting…":result?"Run again":"Get recommendations"}</button>
    </form>
    <p className="section-note" role="status">{busy?"Contacting the Azure service… a cold start may take a few minutes.":"The service runs on Azure Container Apps with two Ray ranking replicas. Results are generated on request or returned from Redis."}</p>
    {error&&<p role="alert" className="distributed-live-error">{error}</p>}
    {result&&<div aria-live="polite" aria-busy={busy}>
      <div className="distributed-live-metrics">
        <div><span>Execution path</span><strong>{result.cache_hit?"Cache hit":"Model inference"}</strong><small>{result.cache_hit?"Redis · ranker bypassed":"Ray Serve · cache miss"}</small></div>
        <div><span>Gateway latency</span><strong>{ms(result.gateway_latency_ms)}</strong><small>Server-side request processing</small></div>
        <div><span>Inference latency</span><strong>{ms(result.inference_latency_ms)}</strong><small>{result.cache_hit?"No model execution":"Retrieval, features and ranking"}</small></div>
        <div><span>Ranking replica PID</span><strong>{result.replica_pid??"—"}</strong><small>{result.cache_hit?"Not invoked":"Worker process ID"}</small></div>
      </div>
      {comparable&&<p className="distributed-highlight"><strong>{(previous.gateway_latency_ms/result.gateway_latency_ms).toFixed(1)}×</strong> gateway speedup for these two requests: {ms(previous.gateway_latency_ms)} → {ms(result.gateway_latency_ms)}.</p>}
      <section className="case-section">
        <h3>Top {result.recommendations.length} recommendations · User {result.user_id}</h3>
        <p className="section-note">{result.candidate_count} requested candidates · HistGradientBoosting ranker · 36 features</p>
        <div className="table-scroll"><table>
          <thead><tr><th scope="col">Rank</th><th scope="col">Streamer</th><th scope="col">Ranking score</th><th scope="col">Retrieval sources</th><th scope="col">Seen before</th></tr></thead>
          <tbody>{result.recommendations.map(r=><tr key={r.rank_position}><td>{r.rank_position}</td><th scope="row">{r.streamer}</th><td>{r.rank_score.toFixed(6)}</td><td>{r.candidate_sources.split("|").map(s=>labels[s]??s).join(" · ")}</td><td>{r.seen_before?"Yes":"No"}</td></tr>)}</tbody>
        </table></div>
        <p className="section-note">Ranking scores order candidates; they are not calibrated probabilities. Latencies are reported by the inference service, not browser round-trip times.</p>
      </section>
    </div>}
  </section>;
}
