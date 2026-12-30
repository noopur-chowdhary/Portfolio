// Conceptual generative illustration, not a biological prediction.
// The molecule is an original parametric ribbon, not a measured protein structure.
const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const cyan="#2DD4BF",violet="#38BDF8",mint="#5EEAD4",gold="#81B9C9";
const rgba=(hex,a)=>"rgba("+[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(",")+","+clamp(a)+")";
const seedRandom=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const random=seedRandom(171);
const motes=Array.from({length:150},()=>[random(),random(),random(),random()]);
export const SEQUENCE="ATGCCGTAACGT";
const baseColors={A:cyan,T:gold,G:violet,C:mint};
const colorMix=(a,b,t)=>"rgb("+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t))).join(",")+")";
const point=(x,y,z=0)=>({x,y,z});
function line(ctx,a,b,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
function circle(ctx,x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
function halo(ctx,p,r,c,a=.4){
 const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,rgba(c,a));g.addColorStop(.25,rgba(c,a*.36));g.addColorStop(1,rgba(c,0));circle(ctx,p.x,p.y,r,g);
}
function spark(ctx,p,c,r=2,a=1){
 halo(ctx,p,r*6,c,.42*a);circle(ctx,p.x,p.y,r*.65,rgba(c,a));circle(ctx,p.x,p.y,r*.28,"#fff");
}
function pathSpark(ctx,a,b,t,c,r=2,offset=0){
 t=((t+offset)%1+1)%1;
 const pos=point(lerp(a.x,b.x,t),lerp(a.y,b.y,t));
 const tail=point(lerp(a.x,b.x,Math.max(0,t-.22)),lerp(a.y,b.y,Math.max(0,t-.22)));
 if(Math.hypot(pos.x-tail.x,pos.y-tail.y)>.1){
  const g=ctx.createLinearGradient(tail.x,tail.y,pos.x,pos.y);g.addColorStop(0,rgba(c,0));g.addColorStop(1,rgba(c,.85));
  line(ctx,tail,pos,g,1.65);
 }
 spark(ctx,pos,c,r,.95);
}
function text(ctx,str,x,y,size=11,c="#94A3B8",align="center",mono=false){
 ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillStyle=c;ctx.font=(mono?"500 ":"400 ")+size+"px "+(mono?"ui-monospace, monospace":"Inter, sans-serif");ctx.fillText(str,x,y);
}
function roundBox(ctx,x,y,w,h,r,fill,stroke){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke()}
}
function project(p,yaw,pitch,scale,cx,cy){
 const x=p.x*Math.cos(yaw)+p.z*Math.sin(yaw),z=p.z*Math.cos(yaw)-p.x*Math.sin(yaw);
 const y=p.y*Math.cos(pitch)-z*Math.sin(pitch),depth=p.y*Math.sin(pitch)+z*Math.cos(pitch);
 const q=7/(7-depth);
 return {x:cx+x*scale*q,y:cy+y*scale*q,z:depth,q};
}
// A smooth globular path constructed from two alpha-helix-like segments
// and connecting bends. Geometry is synthetic, not derived from DNA.
function catmull(a,b,c,d,t){
 const f=k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t);
 return point(f("x"),f("y"),f("z"));
}
export function makeMolecularRibbon(){
 const ctrl=[];
 ctrl.push(point(-1.35,.9,-.25),point(-1.55,.23,.55),point(-1.02,-.1,1.05));
 for(let i=0;i<=36;i++){const t=i/36,theta=t*TAU*3.0;ctrl.push(point(-.95+.37*Math.cos(theta),.92-1.94*t,.40+.37*Math.sin(theta)))}
 ctrl.push(point(-.57,-1.32,-.12),point(.13,-1.28,-.55),point(.85,-.86,-.34));
 for(let i=0;i<=42;i++){const t=i/42,theta=t*TAU*3.5;ctrl.push(point(.58+.43*Math.cos(theta),-.83+1.76*t,-.25+.43*Math.sin(theta)))}
 ctrl.push(point(.12,1.2,.42),point(-.25,.86,1.2),point(.6,.27,1.28),point(1.25,-.48,.62),point(1.4,-.78,-.5),point(.7,-.35,-1.08),point(-.27,.2,-1.14),point(-.85,.76,-.56));
 const dense=[];
 for(let i=0;i<ctrl.length-1;i++){
  const a=ctrl[Math.max(0,i-1)],b=ctrl[i],c=ctrl[i+1],d=ctrl[Math.min(ctrl.length-1,i+2)];
  for(let j=0;j<5;j++)dense.push(catmull(a,b,c,d,j/5));
 }dense.push(ctrl.at(-1));return dense;
}
const protein=makeMolecularRibbon();
function molecule(ctx,cx,cy,r,time,view){
 const yaw=time*.27+.55+view.x*.6,pitch=.22+Math.sin(time*.19)*.18+view.y*.34;
 halo(ctx,point(cx,cy),r*1.45,violet,.18);
 // Depth sorted ribbon strips with specular cores. Orient sections from
 // the projected tangent, with a twist to reveal the flat ribbon faces.
 const pts=protein.map(p=>project(p,yaw,pitch,r/1.74,cx,cy));
 const strips=[];
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],dx=b.x-a.x,dy=b.y-a.y,m=Math.hypot(dx,dy)||1;
  const twist=.38+.62*Math.abs(Math.sin(i*.05+time*.27));
  const width=(r*.045+1.5)*twist*(a.q+b.q)/2;
  const nx=-dy/m*width,ny=dx/m*width;
  strips.push({a,b,nx,ny,i,depth:(a.z+b.z)/2,twist});
 }
 strips.sort((a,b)=>a.depth-b.depth);
 for(const {a,b,nx,ny,i,depth,twist} of strips){
  const t=i/pts.length,c=colorMix("#2DD4BF","#38BDF8",t);
  const c2=colorMix("#124354","#143C53",t),light=.63+clamp((depth+2)/4)*.37;
  const g=ctx.createLinearGradient(a.x-nx,a.y-ny,a.x+nx,a.y+ny);
  g.addColorStop(0,c2);g.addColorStop(.40,c);g.addColorStop(.66,"#A5F3FC");g.addColorStop(1,c2);
  ctx.globalAlpha=light;ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(a.x-nx,a.y-ny);ctx.lineTo(b.x-nx,b.y-ny);ctx.lineTo(b.x+nx,b.y+ny);ctx.lineTo(a.x+nx,a.y+ny);ctx.closePath();ctx.fill();
  line(ctx,point(a.x+nx,a.y+ny),point(b.x+nx,b.y+ny),"rgba(125,224,232,.35)",.55);
 }
 ctx.globalAlpha=1;
 // Faint molecular constellation surrounding the illustrative ribbon.
 const orbit=Array.from({length:28},(_,i)=>{
  const ang=i*2.399963,yy=1-2*(i+.5)/28,rad=Math.sqrt(1-yy*yy);
  return project(point(1.65*rad*Math.cos(ang),1.65*yy,1.65*rad*Math.sin(ang)),yaw,pitch,r/1.74,cx,cy);
 });
 for(const p of orbit)circle(ctx,p.x,p.y,.7+p.q*.4,rgba(p.z>0?cyan:violet,p.z>0?.32:.12));
 // A fine elliptical orbital guide establishes depth without hiding the molecule.
 ctx.save();ctx.translate(cx,cy);ctx.rotate(-.24);ctx.strokeStyle=rgba(cyan,.14);ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(0,0,r*1.05,r*.28,0,0,TAU);ctx.stroke();ctx.restore();
}
function sequence(ctx,cx,cy,width,time){
 const count=SEQUENCE.length,step=width/count,tile=step-3,scan=Math.floor(time*2.3)%count;
 const height=Math.min(29,tile*1.38);
 const points=[];
 for(let i=0;i<count;i++){
  const base=SEQUENCE[i],c=baseColors[base],x=cx-width/2+i*step;
  const selected=i===scan||i===(scan+1)%count;
  const pos=point(x+tile/2,cy);
  if(selected)halo(ctx,pos,Math.max(14,tile*1.3),c,.53);
  roundBox(ctx,x,cy-height/2,tile,height,3,selected?"#16232F":"#111B24",selected?rgba(c,.85):"#1E2E3B");
  text(ctx,base,pos.x,cy,Math.min(13,tile*.70),selected?"#EDF2F7":c,"center",true);
  line(ctx,point(pos.x,cy+height/2+5),point(pos.x,cy+height/2+9),rgba(c,.38),.7);
  points.push(pos);
 }
 line(ctx,point(cx-width/2,cy+height/2+11),point(cx+width/2-3,cy+height/2+11),rgba(cyan,.3),.8);
 return points;
}
function neuralLayers(ctx,cx,cy,width,height,time,view,vertical=false){
 const shape=[5,8,7,4],axis=vertical?height:width,span=vertical?width:height;
 const nodes=shape.map((n,l)=>Array.from({length:n},(_,i)=>{
  const u=(l/3-.5)*axis,v=(i/(n-1)-.5)*span*[.65,.96,.85,.51][l];
  const z=.16*Math.cos(i*1.6+l*.8)+.08*Math.sin(i*3);
  const yaw=vertical?0:Math.sin(time*.31)*.14+view.x*.23;
  const r=1+z*.25+yaw*(l-1.5)*.1;
  return {x:cx+(vertical?v:u)*r+z*12,y:cy+(vertical?u:v)*r+z*7,z,r,l,i};
 }));
 const colors=[cyan,"#38BDF8",violet,mint];
 const edges=[];
 for(let l=0;l<nodes.length-1;l++)for(const a of nodes[l])for(const b of nodes[l+1]){
  const phase=((a.i*19+b.i*7+l*3)%13)/13;
  edges.push({a,b,l,phase,weight:.22+.78*Math.abs(Math.sin(a.i*9+b.i*2+l*3))});
 }
 // Fine, multicoloured filaments and an activation wave through depth.
 for(const e of edges){
  const c=colors[(e.l+(e.phase>.6?1:0))%colors.length];
  line(ctx,e.a,e.b,rgba(c,.045+.105*e.weight),.40+e.weight*.43);
  const tick=(time*.65-e.l*.23+e.phase*.58)%1;
  if(e.weight>.76&&tick>.03&&tick<.93)pathSpark(ctx,e.a,e.b,tick,c,1.30);
 }
 for(const n of nodes.flat()){
  const c=colors[n.l],pulse=(Math.sin(time*3.7-n.l*1.6+n.i*.64)+1)/2,r=(3.3+pulse*1.9)*n.r;
  halo(ctx,n,r*5.6,c,.09+.15*pulse);
  circle(ctx,n.x,n.y,r,rgba("#16232F",.95));
  const g=ctx.createRadialGradient(n.x-r*.25,n.y-r*.35,.2,n.x,n.y,r);
  g.addColorStop(0,"#EDF2F7");g.addColorStop(.30,rgba(c,.9));g.addColorStop(1,rgba(c,.18));circle(ctx,n.x,n.y,r,g);
  ctx.strokeStyle=rgba(c,.65);ctx.lineWidth=.7;ctx.beginPath();ctx.arc(n.x,n.y,r,0,TAU);ctx.stroke();
 }
 return nodes;
}
function regulation(ctx,cx,cy,r,time){
 const p=Array.from({length:8},(_,i)=>point(cx+Math.cos(i*TAU/8)*r*(i%2?.64:1),cy+Math.sin(i*TAU/8)*r));
 for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if((i*j+i+j)%5<2){
  line(ctx,p[i],p[j],rgba(mint,.24),.75);if((i+j)%4===0)pathSpark(ctx,p[i],p[j],time*.4+i*.18,mint,1.2);
 }
 const center=point(cx,cy);
 p.forEach((v,i)=>{if(i%2===0)line(ctx,center,v,rgba(cyan,.38),.7);spark(ctx,v,i%2?mint:cyan,i%2?1.5:2,.72)});
 spark(ctx,center,mint,2.3);
}
function traits(ctx,cx,cy,r,time){
 // Abstract phenotype branch: a tree of connected observable features.
 const root=point(cx-r*.55,cy),mid=[point(cx,cy-r*.48),point(cx,cy+r*.48)];
 mid.forEach((m,i)=>{
  line(ctx,root,m,rgba(gold,.5),1);pathSpark(ctx,root,m,time*.55+i*.28,gold,1.5);
  for(let j=0;j<3;j++){
   const p=point(cx+r*.62,m.y+(j-1)*r*.35);
   line(ctx,m,p,rgba(violet,.45),.7);spark(ctx,p,j===1?gold:violet,2,.7);
  }spark(ctx,m,gold,2);
 });spark(ctx,root,cyan,2);
}
export function bioLayout(w,h){
 if(w>=700)return {mobile:false,seq:{x:w*.135,y:h*.51,width:w*.225},net:{x:w*.43,y:h*.50,width:w*.285,height:h*.68},protein:{x:w*.735,y:h*.49,r:Math.min(h*.39,w*.087)},reg:{x:w*.916,y:h*.29,r:h*.082},trait:{x:w*.912,y:h*.76,width:w*.166,height:h*.26}};
 return {mobile:true,seq:{x:w*.5,y:h*.105,width:w*.83},net:{x:w*.50,y:h*.405,width:w*.67,height:h*.28},protein:{x:w*.28,y:h*.78,r:Math.min(w*.21,h*.145)},reg:{x:w*.76,y:h*.68,r:w*.071},trait:{x:w*.75,y:h*.87,width:w*.43,height:h*.20}};
}
export function paintBioScene(ctx,w,h,time,view={x:0,y:0},artwork=null){
 if(w<=0||h<=0)return;
 ctx.clearRect(0,0,w,h);
 const L=bioLayout(w,h),{seq,net,protein:P,reg,trait,mobile}=L;
 // Light pools behind the central network and the folded output.
 ctx.save();
 [[net.x,net.y,Math.min(w*.36,h*.78),cyan,.065],[P.x,P.y,Math.min(w*.26,h*.7),violet,.10]].forEach(([x,y,r,c,a])=>halo(ctx,point(x,y),r,c,a));
 for(const [u,v,z,phase] of motes){const x=u*w+view.x*(z-.5)*13,y=v*h+view.y*(z-.5)*10;circle(ctx,x,y,.33+z*.5,rgba(z>.5?cyan:violet,.024+.12*z*(.65+.35*Math.sin(time*.7+phase*20))))}
 ctx.restore();
 ctx.save();ctx.globalAlpha=.70;
 const nodes=neuralLayers(ctx,net.x,net.y,net.width,net.height,time,view,mobile);
 ctx.restore();
 const tokens=sequence(ctx,seq.x,seq.y,seq.width,time);
 const token=tokens[Math.floor(time*2.3)%tokens.length],first=nodes[0],last=nodes.at(-1);
 // Join the highlighted base token to an encoding junction.
 const junction=mobile?point(seq.x,seq.y+34):point(seq.x+seq.width*.5+15,seq.y);
 const tokenEdge=mobile?point(token.x,token.y+12):point(token.x,token.y-15);
 const mid=mobile?point(token.x,junction.y):point(junction.x,token.y-15);
 line(ctx,tokenEdge,mid,rgba(cyan,.35),.7);line(ctx,mid,junction,rgba(cyan,.35),.7);
 for(const n of first){line(ctx,junction,n,rgba(cyan,.19),.65);pathSpark(ctx,junction,n,time*.53+n.i*.13,cyan,1.32)}
 // Model representation branches to three conceptual prediction tasks.
 const join=mobile?point(net.x,net.y+net.height*.54):point(net.x+net.width*.61,net.y);
 for(const n of last){line(ctx,n,join,rgba(violet,.25),.7);pathSpark(ctx,n,join,time*.57+n.i*.15,violet,1.35)}
 const outputs=[{p:point(P.x-(mobile?0:P.r*.94),P.y-(mobile?P.r*.95:0)),color:violet},{p:point(reg.x-reg.r*1.28,reg.y),color:mint},{p:point(trait.x-trait.width*.50,trait.y),color:gold}];
 for(let i=0;i<outputs.length;i++){
  const o=outputs[i],bend=mobile?point(o.p.x,join.y+24+i*5):point(join.x+14+i*5,o.p.y);
  line(ctx,join,bend,rgba(o.color,.27),.75);line(ctx,bend,o.p,rgba(o.color,.35),.75);pathSpark(ctx,bend,o.p,time*.42+i*.23,o.color,1.55);
 }
 molecule(ctx,P.x,P.y,P.r,time,view);regulation(ctx,reg.x,reg.y,reg.r,time);
 // Realistic specimen artwork illustrates observable phenotypes. Its
 // softly lit silhouettes are not outputs of the displayed synthetic DNA.
 if(artwork){
  const {image,sx,sy,sw,sh}=artwork;
  const scale=Math.min(trait.width/sw,trait.height/sh),aw=sw*scale,ah=sh*scale;
  ctx.save();ctx.globalAlpha=.88;
  ctx.drawImage(image,sx,sy,sw,sh,trait.x-aw/2,trait.y-ah/2,aw,ah);ctx.restore();
 }else{
  // Clear fallback if the optional image is still loading.
  ctx.save();ctx.globalAlpha=.48;traits(ctx,trait.x,trait.y,Math.min(trait.width,trait.height)*.28,time);ctx.restore();
 }
 // The labels identify actual stages/tasks rather than invented metrics.
 const labelSize=mobile?11:12;
 text(ctx,"1D DNA sequence",seq.x,mobile?seq.y-32:seq.y-42,labelSize,"#EDF2F7");
 text(ctx,"A · C · G · T",seq.x,seq.y+(mobile?26:37),10,"#64748B", "center",true);
 const networkLabelY=net.y-(mobile?net.height*.5+14:net.height*.5+22);
 
 text(ctx,"Neural network",net.x,networkLabelY,labelSize,"#EDF2F7");
 if(!mobile)text(ctx,"Learned representations",net.x,net.y+net.height*.5+19,10.5,"#94A3B8");
 text(ctx,"3D molecular structure",P.x,P.y+P.r*1.09+10,labelSize,"#EDF2F7");
 text(ctx,"Gene regulation",reg.x,reg.y+reg.r+15,labelSize,"#EDF2F7");
}
