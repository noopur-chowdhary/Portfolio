"use client";
import {useEffect,useRef} from "react";
function random(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
export default function GraphArtwork({label="Conceptual network illustration"}){
  const ref=useRef(null);
  useEffect(()=>{
    const canvas=ref.current,ctx=canvas.getContext("2d");
    function draw(){
      const b=canvas.getBoundingClientRect(),w=b.width,h=b.height,dpr=Math.min(window.devicePixelRatio||1,2);
      if(w<1||h<1)return;
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
      const rand=random(773),colors=["#62dbe6","#86a5f9","#bda0fa"],centers=[[.23,.65],[.61,.28],[.79,.73]];
      const points=centers.flatMap(([cx,cy],j)=>Array.from({length:32},()=>{
        const angle=rand()*Math.PI*2,radius=Math.sqrt(rand()),x=w*(cx+Math.cos(angle)*radius*.20),y=h*(cy+Math.sin(angle)*radius*.24);return{x,y,j};
      }));
      const bg=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.65);bg.addColorStop(0,"#132641");bg.addColorStop(1,"#080f20");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
        const a=points[i],b=points[j],d=Math.hypot((a.x-b.x)/w,(a.y-b.y)/h),cross=a.j!==b.j;
        if(d<.16&&(!cross||rand()>.85)){ctx.strokeStyle=colors[a.j]+(cross?"30":"4b");ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
      }
      [[8,42],[23,71],[40,85],[24,57]].forEach(([i,j])=>{const a=points[i],b=points[j];ctx.strokeStyle="#adc4ff55";ctx.setLineDash([3,5]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([])});
      points.forEach(p=>{const r=.65+rand()*1.6;ctx.fillStyle=colors[p.j];ctx.shadowColor=colors[p.j];ctx.shadowBlur=5;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill()});ctx.shadowBlur=0;
    }
    const observer=new ResizeObserver(draw);observer.observe(canvas);draw();return()=>observer.disconnect();
  },[]);
  return <canvas ref={ref} className="graph-artwork" role="img" aria-label={label}/>;
}
