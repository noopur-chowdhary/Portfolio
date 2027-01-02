import {handleRecommendation} from "../../../../lib/distributed-live-demo-server.mjs";

export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=240;

export async function POST(request){
  return handleRecommendation(request);
}
