const users=new Set([1,...Array.from({length:13},(_,i)=>30+i)]);
const noCache={"Cache-Control":"no-store"};
function reply(body,status=200,headers={}){
  return Response.json(body,{status,headers:{...noCache,...headers}});
}
const finite = v=>typeof v==="number"&&Number.isFinite(v);
export async function handleRecommendation(request,env=process.env,fetcher=fetch){
  // The secret is only read on the server. No arbitrary upstream route or parameters.
  if(request.headers.get("sec-fetch-site")==="cross-site"){
    return reply({error:"Please open the demo from the portfolio."},403);
  }
  let body;
  try{body=await request.json()}catch{return reply({error:"Invalid request."},400)}
  if(!body||!Number.isInteger(body.user_id)||!users.has(body.user_id)){
    return reply({error:"Select a supported sample user."},400);
  }
  const base=env.DISTRIBUTED_ML_API_URL;
  const key=env.DISTRIBUTED_ML_API_KEY;
  let url;
  try{
    url=new URL(base);
    if(url.protocol!=="https:"||!url.hostname.endsWith(".azurecontainerapps.io")||url.username||url.password||!key)throw Error();
    url=new URL("/recommend/"+body.user_id,url);
    url.searchParams.set("top_k","10");
    url.searchParams.set("candidate_k","200");
  }catch{return reply({error:"Live demo is not configured."},503)}
  try{
    const response=await fetcher(url,{headers:{"X-Demo-Key":key},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(230000)});
    if(response.status===429)return reply({error:"The shared demo request limit has been reached. Please try again in a minute."},429,{"Retry-After":"60"});
    if(!response.ok)return reply({error:"The Azure service is starting or temporarily unavailable. Please try again."},502);
    const d=await response.json();
    if(d.user_id!==body.user_id||typeof d.cache_hit!=="boolean"||!finite(d.gateway_latency_ms)||!finite(d.inference_latency_ms)||!Array.isArray(d.recommendations)||d.recommendations.length>10||
      !Number.isInteger(d.candidate_count)||!(d.replica_pid===null||Number.isInteger(d.replica_pid))||
      d.recommendations.some(r=>!r||!Number.isInteger(r.rank_position)||typeof r.streamer!=="string"||!finite(r.rank_score)||typeof r.candidate_sources!=="string")){
      return reply({error:"The service returned an unexpected result. Please retry."},502);
    }
    return reply({
      user_id:d.user_id,candidate_count:d.candidate_count,cache_hit:d.cache_hit,
      gateway_latency_ms:d.gateway_latency_ms,inference_latency_ms:d.inference_latency_ms,replica_pid:d.replica_pid,
      recommendations:d.recommendations.map(r=>({rank_position:r.rank_position,streamer:r.streamer,rank_score:r.rank_score,candidate_sources:r.candidate_sources,seen_before:!!r.seen_before}))
    });
  }catch(error){
    if(error?.name==="TimeoutError"||error?.name==="AbortError")return reply({error:"Azure is still starting. Please retry shortly."},504);
    return reply({error:"Unable to contact the Azure inference service. Please try again."},502);
  }
}
