// Cinematic, perspective-projected neural network. All edges, travelling signals
// and node states refer to the real model; distant specks are atmosphere only.
import {SHAPE} from "./neural-training.mjs";
const POS="#8deaff",NEG="#c5afff",GOLD="#ffd4a0";
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const rgba=(hex,a)=>"rgba("+[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(",")+","+clamp(a)+")";
const lerp=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
export function transformNodes(w,h,yaw=0,pitch=0){
  return SHAPE.map((count,l)=>Array.from({length:count},(_,i)=>{
    // Give the inputs breathing room; hidden layers span the scene.
    const x=(l-1.5)*1.22;
    const y=count===1?0: (i/(count-1)-.5)*[.72,2.43,1.85,0][l];
    const z=(i%2===0?.24:-.24)*Math.min(1,count/2)+.12*Math.sin(l*2+i*.9);
    const rx=x*Math.cos(yaw)+z*Math.sin(yaw),rz=-x*Math.sin(yaw)+z*Math.cos(yaw);
    const ry=y*Math.cos(pitch)-rz*Math.sin(pitch),depth=y*Math.sin(pitch)+rz*Math.cos(pitch);
    const p=6.5/(6.5-depth);
    return{x:w*.5+rx*w*.217*p,y:h*.49+ry*h*.335*p,depth,p,l,i};
  }));
}
function radial(ctx,x,y,r,stops){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  for(const [p,c] of stops)g.addColorStop(p,c);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
}
function bloom(ctx,x,y,r,col,intensity=1){
  radial(ctx,x,y,r*3.6,[[0,rgba(col,.25*intensity)],[.22,rgba(col,.20*intensity)],[.55,rgba(col,.045*intensity)],[1,rgba(col,0)]]);
}
function sparkle(ctx,x,y,r,color,strength=1){
  ctx.save();ctx.globalCompositeOperation="screen";
  radial(ctx,x,y,r*5,[[0,rgba(color,.8*strength)],[.14,rgba(color,.42*strength)],[.5,rgba(color,.07*strength)],[1,rgba(color,0)]]);
  ctx.fillStyle="#f6fcff";ctx.globalAlpha=.55+.45*strength;
  ctx.beginPath();ctx.arc(x,y,Math.max(.65,r*.48),0,TAU);ctx.fill();
  if(strength>.7){
    const s=r*3;ctx.strokeStyle=rgba(color,.55*strength);ctx.lineWidth=.65;
    ctx.beginPath();ctx.moveTo(x-s,y);ctx.lineTo(x+s,y);ctx.moveTo(x,y-s*.55);ctx.lineTo(x,y+s*.55);ctx.stroke();
  }
  ctx.restore();
}
// A deterministic ambient field: visual depth, not data points.
let seed=219;
const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
const dust=Array.from({length:115},()=>[rand(),rand(),rand(),rand()]);
function atmosphere(ctx,w,h,view,progress){
  const {yaw,pitch}=view;
  ctx.save();
  ctx.globalCompositeOperation="screen";
  // Broad, restrained volumetric light pools behind the glass neurons.
  for(const [x,y,r,c,a] of [[.24,.49,.48,POS,.085],[.75,.42,.46,NEG,.10],[.52,.67,.38,"#5081e7",.055]]){
    const gx=w*(x+yaw*.08),gy=h*(y+pitch*.15);
    const g=ctx.createRadialGradient(gx,gy,0,gx,gy,w*r);
    g.addColorStop(0,rgba(c,a));g.addColorStop(.4,rgba(c,a*.45));g.addColorStop(1,rgba(c,0));
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  }
  for(const [u,v,d,s] of dust){
    const x=w*(.07+u*.86+yaw*(d-.5)*.1),y=h*(.07+v*.83+pitch*(d-.5)*.1);
    const intensity=(.02+.19*s)*(.65+.35*Math.sin(progress*TAU+d*19));
    ctx.fillStyle=rgba(s>.55?NEG:POS,intensity);
    ctx.beginPath();ctx.arc(x,y,.28+d*.65,0,TAU);ctx.fill();
  }
  ctx.restore();
  // Feather the atmospheric layer into the page, avoiding a visible canvas box.
  ctx.save();ctx.globalCompositeOperation="destination-in";
  const fade=ctx.createLinearGradient(0,0,0,h);
  fade.addColorStop(0,"transparent");fade.addColorStop(.13,"#fff");fade.addColorStop(.82,"#fff");fade.addColorStop(1,"transparent");
  ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
  const side=ctx.createLinearGradient(0,0,w,0);
  side.addColorStop(0,"transparent");side.addColorStop(.10,"#fff");side.addColorStop(.90,"#fff");side.addColorStop(1,"transparent");
  ctx.fillStyle=side;ctx.fillRect(0,0,w,h);ctx.restore();
}
function drawEdge(ctx,a,b,color,width,opacity){
  ctx.strokeStyle=rgba(color,opacity);ctx.lineWidth=width;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
}
function comet(ctx,a,b,t,col,strength,reverse,w){
  if(t<0||t>1)return;
  const p=reverse?1-t:t,trail=reverse?Math.min(1,p+.17):Math.max(0,p-.17);
  const x=lerp(a.x,b.x,p),y=lerp(a.y,b.y,p);
  const sx=lerp(a.x,b.x,trail),sy=lerp(a.y,b.y,trail);
  if(Math.hypot(x-sx,y-sy)>1){
    const beam=ctx.createLinearGradient(sx,sy,x,y);beam.addColorStop(0,rgba(col,0));beam.addColorStop(.65,rgba(col,.28+.48*strength));beam.addColorStop(1,"#e9fbff");
    ctx.save();ctx.globalCompositeOperation="screen";ctx.lineCap="round";
    ctx.strokeStyle=beam;ctx.lineWidth=.6+strength*1.5;ctx.shadowColor=col;ctx.shadowBlur=12;
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(x,y);ctx.stroke();ctx.restore();
  }
  sparkle(ctx,x,y,Math.max(1.5,Math.min(3.7,w*.0048))*(.64+strength*.5),col,strength);
}
function glassNeuron(ctx,n,r,col,active,flash,dead,gradient){
  const {x,y}=n;
  // Broad bloom, transparent glass interior, sharp Fresnel rim, specular
  // reflection, and reflected light around the lower edge of the sphere.
  const lum=dead?.22:.66+active*.34;
  bloom(ctx,x,y,r,col,lum*(flash?1.65:1));
  const body=ctx.createRadialGradient(x-r*.28,y-r*.42,r*.08,x,y,r);
  body.addColorStop(0,rgba("#ceeaff",dead?.17:.58));
  body.addColorStop(.23,rgba(col,dead?.13:.35));
  body.addColorStop(.55,"rgba(18,34,59,.86)");
  body.addColorStop(.79,"rgba(8,20,39,.94)");
  body.addColorStop(.94,rgba(col,dead?.23:.65));
  body.addColorStop(1,rgba("#e5f8ff",dead?.46:.96));
  ctx.fillStyle=body;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
  ctx.strokeStyle=rgba(col,dead?.26:.8);ctx.lineWidth=dead?.65:1;ctx.stroke();
  ctx.save();ctx.beginPath();ctx.arc(x,y,r-.3,0,TAU);ctx.clip();ctx.globalCompositeOperation="screen";
  const rim=ctx.createRadialGradient(x+r*.23,y+r*.78,r*.04,x+r*.1,y+r*.5,r*.96);
  rim.addColorStop(0,rgba(col,dead?.1:.85));rim.addColorStop(.34,rgba(col,dead?.04:.32));rim.addColorStop(1,rgba(col,0));
  ctx.fillStyle=rim;ctx.fillRect(x-r,y-r,r*2,r*2);
  // Two specular reflections on the curved surface.
  ctx.translate(x-r*.29,y-r*.43);ctx.rotate(-.6);ctx.scale(1,.44);
  radial(ctx,0,0,r*.46,[[0,rgba("#f7fdff",dead?.16:.96)],[.32,rgba("#edfaff",dead?.12:.72)],[.8,rgba(col,.12)],[1,rgba(col,0)]]);
  ctx.restore();
  const arc=(start,end,opacity,line)=>{ctx.strokeStyle=rgba("#dff7ff",opacity);ctx.lineWidth=line;ctx.beginPath();ctx.arc(x,y,r*.91,start,end);ctx.stroke()};
  arc(3.6,5.1,dead?.17:.78,1.15);arc(.64,1.9,dead?.12:.50,.75);
  if(flash&&!dead){
    ctx.strokeStyle=rgba(gradient?GOLD:col,.32);ctx.lineWidth=.7;ctx.beginPath();ctx.arc(x,y,r*1.25,0,TAU);ctx.stroke();
  }
}
export function paintNetwork(ctx,w,h,sim,view,progress){
  ctx.clearRect(0,0,w,h);atmosphere(ctx,w,h,view,progress);
  const {model,pending}=sim,{activations,deltas,dw}=pending.trace;
  const g=transformNodes(w,h,view.yaw,view.pitch);
  const forwardPhase=progress<.45,backwardPhase=progress>=.45&&progress<.86,updatePhase=progress>=.86;
  const fIndex=clamp(progress/.45*3,0,2.99999),bIndex=clamp((progress-.45)/.41*3,0,2.99999);
  const activeLayer=forwardPhase?Math.floor(fIndex):backwardPhase?2-Math.floor(bIndex):-1;
  const transit=forwardPhase?fIndex%1:backwardPhase?bIndex%1:0;
  const widths=Math.max(1,...model.weights.flat(2).map(Math.abs));
  const edges=[];
  for(let l=0;l<3;l++)for(let j=0;j<g[l+1].length;j++)for(let i=0;i<g[l].length;i++){
    const a=g[l][i],b=g[l+1][j],weight=model.weights[l][j][i],mag=clamp(Math.abs(weight)/widths),col=weight>=0?POS:NEG;
    const contribution=forwardPhase?Math.abs(weight*activations[l][i]):Math.abs(dw[l][j][i]);
    edges.push({a,b,l,i,j,mag,col,contribution});
  }
  // Back to front: quiet weight filaments, with luminous cores and no
  // oversized opaque connections that could obscure the neuron layers.
  edges.sort((x,y)=>(x.a.depth+x.b.depth)-(y.a.depth+y.b.depth));
  for(const e of edges){
    const {a,b,mag,col,l,i,j}=e;
    const width=(.28+mag*1.25)*(a.p+b.p)/2;
    const change=updatePhase?Math.min(.30,Math.abs(pending.gradient.dw[l][j][i])*4):0;
    drawEdge(ctx,a,b,col,width*4,.016+mag*.04+change*.13);
    drawEdge(ctx,a,b,col,width,.08+.35*Math.sqrt(mag)+change);
    if(updatePhase&&change>.035)drawEdge(ctx,a,b,col,width*2,change*.7);
  }
  // Sparks sweep through one layer after another. Using per-edge offsets
  // creates streams and trails, rather than a single synchronized dot.
  let activeEdges=edges.filter(e=>e.l===activeLayer&&e.contribution>1e-9).sort((a,b)=>b.contribution-a.contribution);
  const peak=activeEdges[0]?.contribution||1;
  for(let k=0;k<Math.min(24,activeEdges.length);k++){
    const e=activeEdges[k],strength=Math.sqrt(e.contribution/peak);
    const color=backwardPhase?GOLD:e.col;
    const offset=((e.i*13+e.j*7)%11)/11*.30;
    const t=transit*1.32-offset;
    if(t>=0&&t<=1){
      drawEdge(ctx,e.a,e.b,color,.65+strength*.8,.15+strength*.36);
      comet(ctx,e.a,e.b,t,color,strength,backwardPhase,w);
      if(strength>.43)comet(ctx,e.a,e.b,t-.22,color,strength*.58,backwardPhase,w);
    }
  }
  // A soft expanding wave marks the batch update. It's a phase cue,
  // not a numerical measure of the gradient.
  if(updatePhase){
    const t=(progress-.86)/.14,rad=w*(.07+.46*t);
    ctx.save();ctx.globalCompositeOperation="screen";
    ctx.strokeStyle=rgba(NEG,(1-t)*.18);ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(w*.52,h*.49,rad,rad*.36,0,0,TAU);ctx.stroke();ctx.restore();
  }
  const baseR=Math.max(6,Math.min(23,w*.026,h*.052));
  g.flat().sort((a,b)=>a.depth-b.depth).forEach(n=>{
    const a=activations[n.l][n.i],activity=n.l===0?Math.abs(a):Math.max(0,a);
    const dead=n.l>0&&n.l<3&&a===0;
    const intense=clamp(activity/(.45+activity));
    // Hue of the glass alternates; brightness, not hue, encodes activation.
    const col=(n.l+n.i)%2===0?POS:NEG;
    const nodeGradient=n.l>0?Math.abs(deltas[n.l-1][n.i]):0;
    const flash=(forwardPhase&&n.l===activeLayer+1&&transit>.48)||(backwardPhase&&n.l===activeLayer&&nodeGradient>0);
    const glowCol=backwardPhase&&flash?GOLD:col;
    glassNeuron(ctx,n,baseR*n.p*(.92+.08*intense),glowCol,intense,flash,dead,backwardPhase);
  });
  ctx.textAlign="center";ctx.font="10px Inter, sans-serif";ctx.fillStyle="#9cb1c9";
  const labels=["Input","ReLU · 8","ReLU · 6","Sigmoid"];
  for(let l=0;l<4;l++){
    const center=g[l].reduce((s,p)=>s+p.x,0)/g[l].length;
    ctx.fillText(labels[l],center,h-6);
  }
}
export function paintLoss(ctx,w,h,history){
  ctx.clearRect(0,0,w,h);
  const left=5,right=w-7,top=6,bottom=h-10;
  ctx.strokeStyle="#607c9a29";ctx.lineWidth=1;
  for(let i=0;i<3;i++){const y=top+(bottom-top)*i/2;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke()}
  const max=Math.max(.001,...history),x=i=>left+(right-left)*i/Math.max(12,history.length-1),y=v=>bottom-(bottom-top)*v/max;
  const gradient=ctx.createLinearGradient(left,0,right,0);gradient.addColorStop(0,POS);gradient.addColorStop(1,NEG);
  const fill=ctx.createLinearGradient(0,top,0,bottom);fill.addColorStop(0,"#80d1ef30");fill.addColorStop(1,"#80d1ef00");
  ctx.beginPath();history.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));
  ctx.lineTo(x(history.length-1),bottom);ctx.lineTo(left,bottom);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  ctx.beginPath();history.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.strokeStyle=gradient;ctx.lineWidth=1.6;ctx.stroke();
  sparkle(ctx,x(history.length-1),y(history.at(-1)),2.8,NEG,1);
}
