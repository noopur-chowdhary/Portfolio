// Small deterministic, genuine neural-network experiment for the portfolio.
// The public synthetic XOR-like data contains no personal information.
export const SHAPE=[2,8,6,1];
export const LEARNING_RATE=.32;
export const MAX_STEPS=240;
const sigmoid=x=>x>=0?1/(1+Math.exp(-x)):Math.exp(x)/(1+Math.exp(x));
const clamp=p=>Math.min(1-1e-10,Math.max(1e-10,p));
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export function makeData(seed=52,count=96){
  const rand=rng(seed);
  return Array.from({length:count},(_,i)=>{
    const s=i%4;
    const x=(s&1?1:-1)*(.28+.72*rand());
    const y=(s&2?1:-1)*(.28+.72*rand());
    return {x:[x,y],y:x*y<0?1:0};
  });
}
export function createModel(seed=117){
  const rand=rng(seed);
  const weights=SHAPE.slice(1).map((n,l)=>Array.from({length:n},()=>Array.from({length:SHAPE[l]},()=> (rand()*2-1)*Math.sqrt(6/SHAPE[l]))));
  const biases=SHAPE.slice(1).map((n,l)=>Array.from({length:n},()=>l<2?.06:0));
  return {weights,biases,step:0};
}
export function forward(model,x){
  const activations=[x.slice()],pre=[];
  for(let l=0;l<model.weights.length;l++){
    const prev=activations[l],z=model.weights[l].map((row,j)=>row.reduce((s,w,i)=>s+w*prev[i],model.biases[l][j]));
    pre.push(z);
    activations.push(z.map(v=>l===model.weights.length-1?sigmoid(v):Math.max(0,v)));
  }
  return {activations,pre,p:activations.at(-1)[0]};
}
export function backprop(model,sample){
  const f=forward(model,sample.x),deltas=Array(model.weights.length);
  deltas[deltas.length-1]=[f.p-sample.y];
  for(let l=deltas.length-2;l>=0;l--){
    deltas[l]=f.pre[l].map((z,i)=>z>0?deltas[l+1].reduce((s,d,j)=>s+model.weights[l+1][j][i]*d,0):0);
  }
  const dw=model.weights.map((layer,l)=>layer.map((row,j)=>row.map((_,i)=>deltas[l][j]*f.activations[l][i])));
  const p=clamp(f.p),loss=-(sample.y*Math.log(p)+(1-sample.y)*Math.log(1-p));
  return {...f,deltas,dw,db:deltas,loss};
}
export function evaluate(model,data){
  let loss=0,correct=0;
  for(const sample of data){
    const p=clamp(forward(model,sample.x).p);
    loss-=sample.y*Math.log(p)+(1-sample.y)*Math.log(1-p);
    correct+=Number((p>=.5?1:0)===sample.y);
  }
  return {loss:loss/data.length,accuracy:correct/data.length};
}
export function batchGradient(model,data){
  const dw=model.weights.map(layer=>layer.map(row=>row.map(()=>0))),db=model.biases.map(row=>row.map(()=>0));
  for(const sample of data){
    const g=backprop(model,sample);
    for(let l=0;l<dw.length;l++)for(let j=0;j<dw[l].length;j++){
      db[l][j]+=g.db[l][j];
      for(let i=0;i<dw[l][j].length;i++)dw[l][j][i]+=g.dw[l][j][i];
    }
  }
  for(let l=0;l<dw.length;l++)for(let j=0;j<dw[l].length;j++){
    db[l][j]/=data.length;
    for(let i=0;i<dw[l][j].length;i++)dw[l][j][i]/=data.length;
  }
  return {dw,db};
}
export function update(model,g,rate=LEARNING_RATE){
  for(let l=0;l<model.weights.length;l++)for(let j=0;j<model.weights[l].length;j++){
    model.biases[l][j]-=rate*g.db[l][j];
    for(let i=0;i<model.weights[l][j].length;i++)model.weights[l][j][i]-=rate*g.dw[l][j][i];
  }
  model.step++;
}
export function prepare(model,data){
  const sample=data[(model.step*17)%data.length];
  return {sample,trace:backprop(model,sample),gradient:batchGradient(model,data)};
}
