"use client";
import {useEffect,useRef,useState} from "react";
import {paintBioScene} from "../lib/bio-scene.mjs";

// Crop transparent padding when displaying the illustrative specimen image.
// The original bundled image file remains unchanged.
function artworkBounds(image){
 const w=image.naturalWidth,h=image.naturalHeight;
 const off=document.createElement("canvas");off.width=w;off.height=h;
 const c=off.getContext("2d",{willReadFrequently:true});c.drawImage(image,0,0);
 const pixels=c.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>24){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
 if(x1<x0)return null;
 const pad=8;x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(w-1,x1+pad);y1=Math.min(h-1,y1+pad);
 return {image,sx:x0,sy:y0,sw:x1-x0+1,sh:y1-y0+1};
}

export default function BioIntelligence(){
 const canvas=useRef(null),state=useRef({time:.65,paused:false,pointer:{x:0,y:0},draw:null}),[paused,setPaused]=useState(false);
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext("2d"),s=state.current;
  const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,last=0,visible=true,size={w:0,h:0,dpr:1},view={x:0,y:0},artwork=null,closed=false;
  const specimen=new Image();
  specimen.onload=()=>{if(closed)return;try{artwork=artworkBounds(specimen)}catch{artwork={image:specimen,sx:0,sy:0,sw:specimen.naturalWidth,sh:specimen.naturalHeight}}draw()};
  specimen.src="/images/phenotype-specimens.png";
  const draw=()=>{if(!size.w||!size.h)return;ctx.setTransform(size.dpr,0,0,size.dpr,0,0);paintBioScene(ctx,size.w,size.h,s.time,view,artwork)};
  s.draw=draw;
  function resize(){const b=el.getBoundingClientRect();size={w:b.width,h:b.height,dpr:Math.min(window.devicePixelRatio||1,2)};el.width=Math.max(1,Math.round(size.w*size.dpr));el.height=Math.max(1,Math.round(size.h*size.dpr));draw()}
  const apply=()=>{if(mq.matches){s.paused=true;setPaused(true);view={x:0,y:0};draw()}};apply();
  mq.addEventListener("change",apply);
  const ro=new ResizeObserver(resize);ro.observe(el);
  const io=new IntersectionObserver(items=>{visible=items[0].isIntersecting});io.observe(el);
  function loop(t){
   const dt=last?Math.min(.06,(t-last)/1000):0;last=t;
   if(!s.paused&&visible&&!document.hidden){
    s.time+=dt;view.x+=(s.pointer.x-view.x)*.045;view.y+=(s.pointer.y-view.y)*.045;draw();
   }frame=requestAnimationFrame(loop);
  }
  resize();frame=requestAnimationFrame(loop);
  return()=>{closed=true;specimen.onload=null;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();mq.removeEventListener("change",apply);s.draw=null};
 },[]);
 const toggle=()=>{const s=state.current;s.paused=!s.paused;setPaused(s.paused)};
 return <figure className="bio-scene">
  <div className="bio-canvas-wrap" onPointerMove={e=>{const b=e.currentTarget.getBoundingClientRect();state.current.pointer={x:((e.clientX-b.left)/b.width-.5)*2,y:((e.clientY-b.top)/b.height-.5)*2}}} onPointerLeave={()=>{state.current.pointer={x:0,y:0}}}>
   <canvas ref={canvas} role="img" aria-label="Conceptual animated illustration: a linear DNA sequence feeds a neural network whose representations branch to a rotating molecular ribbon, a gene regulatory graph and illustrative examples of observable traits: butterfly wing patterns, flower pigmentation and leaf shape. Not a biological prediction."/>
  </div>
  <figcaption><span>Conceptual illustration</span><button type="button" className="scene-pause" onClick={toggle} aria-pressed={paused} aria-label={paused?"Resume biological animation":"Pause biological animation"}><span className={paused?"scene-icon scene-play":"scene-icon scene-stop"} aria-hidden="true"/> <span>{paused?"Resume":"Pause"}</span></button></figcaption>
 </figure>;
}
