"use client";
import {useEffect,useRef,useState} from "react";
const funcs={
  ReLU:{formula:"max(0, z)",f:z=>Math.max(0,z)},
  Sigmoid:{formula:"1 / (1 + exp(−z))",f:z=>1/(1+Math.exp(-z))},
  Tanh:{formula:"tanh(z)",f:Math.tanh}
};
export default function ActivationExplorer(){
  const [activation,setActivation]=useState("ReLU"),[input,setInput]=useState(-1);
  const canvas=useRef(null),fn=funcs[activation],value=fn.f(input);
  useEffect(()=>{
    const el=canvas.current,ctx=el.getContext("2d");
    function paint(){
      const r=el.getBoundingClientRect(),w=r.width,h=r.height,dpr=Math.min(window.devicePixelRatio||1,2);
      el.width=w*dpr;el.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      const x=v=>28+(w-48)*(v+4)/8,y=v=>h-28-(h-46)*(v+1.3)/5.5;
      ctx.clearRect(0,0,w,h);
      for(let j=-4;j<=4;j++){ctx.strokeStyle=j===0?"#869bb4":"#24364e";ctx.beginPath();ctx.moveTo(x(j),14);ctx.lineTo(x(j),h-28);ctx.stroke();ctx.font="11px Inter, sans-serif";ctx.fillStyle="#aab8cf";ctx.textAlign="center";ctx.fillText(String(j),x(j),h-8)}
      for(let j=-1;j<=4;j++){ctx.strokeStyle=j===0?"#869bb4":"#24364e";ctx.beginPath();ctx.moveTo(28,y(j));ctx.lineTo(w-20,y(j));ctx.stroke();ctx.fillStyle="#aab8cf";ctx.textAlign="right";ctx.fillText(String(j),22,y(j)+4)}
      const co=ctx.createLinearGradient(0,0,w,0);co.addColorStop(0,"#66d8ee");co.addColorStop(1,"#c2a9fc");
      ctx.beginPath();for(let j=0;j<=192;j++){const z=-4+8*j/192;const point=[x(z),y(fn.f(z))];j?ctx.lineTo(...point):ctx.moveTo(...point)}
      ctx.strokeStyle=co;ctx.lineWidth=2.7;ctx.stroke();
      ctx.fillStyle="#e1caff";ctx.shadowColor="#bfa5ff";ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x(input),y(value),5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    }
    const ro=new ResizeObserver(paint);ro.observe(el);paint();return()=>ro.disconnect();
  },[fn,input,value]);
  return <section className="lab-card activation-card">
    <div className="lab-card-heading"><h2>Activation explorer</h2><p>Inspect the actual value of an activation function at a chosen input.</p></div>
    <div className="activation-grid">
      <div className="activation-controls">
        <label>Activation function<select value={activation} onChange={e=>setActivation(e.target.value)}>{Object.keys(funcs).map(x=><option key={x}>{x}</option>)}</select></label>
        <label htmlFor="activation-z">Input z <output>{input.toFixed(2)}</output></label>
        <input id="activation-z" type="range" min="-4" max="4" step=".1" value={input} onChange={e=>setInput(Number(e.target.value))}/>
        <p className="activation-equation">a = {fn.formula}</p>
        <div className="activation-result" aria-live="polite"><span>Output a</span><strong>{value.toFixed(4)}</strong></div>
      </div>
      <canvas ref={canvas} className="activation-plot" aria-label={activation+" curve with output "+value.toFixed(4)+" at z = "+input.toFixed(2)}/>
    </div>
  </section>;
}
