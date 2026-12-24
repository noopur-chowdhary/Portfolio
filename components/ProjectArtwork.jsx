"use client";
import {useEffect,useRef} from "react";
import GraphArtwork from "./GraphArtwork";
const cyan="#78dbe6",blue="#83a7f5",violet="#b6a2f5",green="#93ddba",gold="#e6c38c";
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function drawArt(ctx,w,h,kind){
 const colors={product:[cyan,green],distributed:[blue,violet],allocation:[green,gold],resolve:[cyan,violet],vision:[blue,cyan]};
 const [a,b]=colors[kind]||[cyan,violet],r=random(771);
 const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#102135");bg.addColorStop(1,"#0c1222");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle="#748eb315";ctx.lineWidth=.55;
 for(let x=w*.04;x<w;x+=w*.075){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
 for(let y=h*.10;y<h;y+=h*.16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 const g=ctx.createRadialGradient(w*.50,h*.42,0,w*.50,h*.42,w*.53);g.addColorStop(0,a+"24");g.addColorStop(1,a+"00");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 const line=(x,y,X,Y,c,lw=1)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()};
 const dot=(x,y,c,size=2)=>{ctx.save();ctx.shadowBlur=7;ctx.shadowColor=c;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill();ctx.restore()};
 if(kind==="product"){
  // Funnel and behavioral event paths, explicitly decorative.
  const bands=[.78,.59,.39,.23],cx=w*.50;
  bands.forEach((v,i)=>{const y=h*(.17+i*.18),ww=w*v;ctx.fillStyle=(i%2?a:b)+"27";ctx.beginPath();ctx.moveTo(cx-ww/2,y);ctx.lineTo(cx+ww/2,y);ctx.lineTo(cx+ww*.42,y+h*.125);ctx.lineTo(cx-ww*.42,y+h*.125);ctx.closePath();ctx.fill();line(cx-ww/2,y,cx+ww/2,y,i%2?a:b,1.3);for(let j=0;j<9;j++)dot(cx+(r()-.5)*ww*.76,y+h*.055,(i%2?a:b)+"b9",.6+r()*.8)});
 }else if(kind==="distributed"){
  // Parallel worker lanes connecting to a ranking node.
  const p=[[.12,.50],[.36,.21],[.36,.50],[.36,.79],[.66,.21],[.66,.50],[.66,.79],[.88,.50]];
  [[0,1],[0,2],[0,3],[1,4],[1,5],[2,4],[2,5],[2,6],[3,5],[3,6],[4,7],[5,7],[6,7]].forEach(([i,j])=>{let u=p[i],v=p[j];line(u[0]*w,u[1]*h,v[0]*w,v[1]*h,(i%2?a:b)+"77",.8);let t=.2+r()*.5;dot((u[0]+(v[0]-u[0])*t)*w,(u[1]+(v[1]-u[1])*t)*h,b,1.3)});
  p.forEach(([x,y],i)=>{const s=h*.11;ctx.fillStyle="#132a42";ctx.strokeStyle=i%2?a:b;ctx.lineWidth=.9;ctx.beginPath();ctx.roundRect(x*w-s,y*h-s,s*2,s*2,4);ctx.fill();ctx.stroke();for(let j=0;j<3;j++)line(x*w-s*.55,y*h-s*.46+j*s*.45,x*w+s*.55,y*h-s*.46+j*s*.45,a+"aa",.9)});
 }else if(kind==="allocation"){
  // Stylized regime data (not the actual investment backtest).
  const left=w*.07,right=w*.93,top=h*.12,bottom=h*.85;
  [0,.24,.48,.70,1].slice(0,-1).forEach((s,i)=>{const ends=[.24,.48,.70,1];ctx.fillStyle=[a,b,violet,cyan][i]+"15";ctx.fillRect(left+(right-left)*s,top,(right-left)*(ends[i]-s),bottom-top)});
  [a,b,blue].forEach((c,k)=>{let value=.22+k*.14,prev;for(let i=0;i<68;i++){value=Math.max(.05,Math.min(.90,value+(r()-.44)*.09));let x=left+(right-left)*i/67,y=bottom-(bottom-top)*value;if(prev)line(prev.x,prev.y,x,y,c,k===0?1.8:.9);prev={x,y}}dot(prev.x,prev.y,c,2)});
 }else if(kind==="resolve"){
  // Operational clusters and outliers, not empirical embeddings.
  [[.25,.43],[.55,.28],[.68,.64]].forEach(([x,y],i)=>{let c=[a,b,green][i];for(let j=0;j<33;j++){const theta=r()*Math.PI*2,rad=Math.sqrt(r());dot(w*(x+Math.cos(theta)*rad*.115),h*(y+Math.sin(theta)*rad*.20),c+(j%3?"98":"da"),.7+r()*1.3)}});
  [[.14,.78],[.84,.23],[.82,.84]].forEach(([x,y])=>{dot(x*w,y*h,gold,2.5);ctx.strokeStyle=gold+"90";ctx.lineWidth=.7;ctx.beginPath();ctx.arc(x*w,y*h,7,0,Math.PI*2);ctx.stroke()});
 }else if(kind==="vision"){
  // Abstract perception frame and depth samples.
  const cx=w*.5,cy=h*.5;
  for(let i=0;i<70;i++){const x=.1+r()*.8,y=.14+r()*.75;dot(x*w,y*h,(i%3?a:b)+(i%4?"66":"bb"),.65+r()*1.5)}
  [[.18,.22,.30,.54],[.57,.30,.22,.37]].forEach(([x,y,ww,hh],i)=>{ctx.strokeStyle=i?a:b;ctx.lineWidth=1.15;ctx.strokeRect(x*w,y*h,ww*w,hh*h);const t=6;line(x*w-t,y*h,x*w+t,y*h,i?a:b,2);line(x*w,y*h-t,x*w,y*h+t,i?a:b,2);line((x+ww)*w-t,(y+hh)*h,(x+ww)*w+t,(y+hh)*h,i?a:b,2)});
  line(cx-9,cy,cx+9,cy,"#d6e9f399",.6);line(cx,cy-9,cx,cy+9,"#d6e9f399",.6);
 }
}
function TechnicalArtwork({kind}){
 const ref=useRef(null);
 useEffect(()=>{
  const el=ref.current,ctx=el.getContext("2d");
  const draw=()=>{const {width:w,height:h}=el.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);if(w<1||h<1)return;el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);drawArt(ctx,w,h,kind)};
  const ro=new ResizeObserver(draw);ro.observe(el);draw();return()=>ro.disconnect();
 },[kind]);
 return <canvas className="feature-artwork" ref={ref} aria-hidden="true"/>;
}
export default function ProjectArtwork({kind}){
 return kind==="readnext"||!kind?<GraphArtwork label="Illustrative recommendation network"/>:<TechnicalArtwork kind={kind}/>;
}
