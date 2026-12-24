"use client";
import {useEffect,useRef,useState} from "react";
import {createModel,makeData,evaluate,prepare,update,LEARNING_RATE,MAX_STEPS} from "../lib/neural-training.mjs";
import {paintNetwork,paintLoss} from "../lib/neural-visual.mjs";

const CYCLE=1850;
const makeSimulation=()=>{
  const model=createModel(),data=makeData(),metrics=evaluate(model,data);
  return {model,data,metrics,history:[metrics.loss],pending:prepare(model,data),elapsed:0,updated:false};
};
function snapshot(s,phase){
  return {step:s.model.step,loss:s.metrics.loss,accuracy:s.metrics.accuracy,
    weight:s.model.weights[0][0][0],phase,history:s.history.slice(),
    prediction:s.pending.trace.p,sample:s.pending.sample,
    active:s.pending.trace.activations[1].concat(s.pending.trace.activations[2]).filter(x=>x>0).length};
}
const fmt=x=>x.toFixed(4);
export default function LiveNeuralNetwork({compact=false}){
  const stage=useRef(null),canvas=useRef(null),lossCanvas=useRef(null);
  const simulation=useRef(null),controls=useRef({paused:false,reduced:false,pointer:{x:0,y:0},redraw:null});
  if(!simulation.current)simulation.current=makeSimulation();
  const [ui,setUI]=useState(()=>snapshot(simulation.current,"Forward pass")), [paused,setPaused]=useState(false);
  const [reduced,setReduced]=useState(false);
  useEffect(()=>{
    const mq=matchMedia("(prefers-reduced-motion: reduce)");
    const apply=()=>{controls.current.reduced=mq.matches;setReduced(mq.matches);if(mq.matches){controls.current.paused=true;setPaused(true)}};
    apply();mq.addEventListener("change",apply);return()=>mq.removeEventListener("change",apply);
  },[]);
  useEffect(()=>{
    const el=canvas.current,ctx=el.getContext("2d");
    let size={w:1,h:1,dpr:1},frame=0,last=0,visible=true,clock=0,lastPhase="";
    let yaw=0,pitch=0;
    const draw=()=>{
      const s=simulation.current;
      ctx.setTransform(size.dpr,0,0,size.dpr,0,0);
      paintNetwork(ctx,size.w,size.h,s,{yaw,pitch},Math.min(.9999,s.elapsed/CYCLE));
    };
    controls.current.redraw=()=>{lastPhase="";draw()};
    const resize=()=>{const r=el.getBoundingClientRect();size={w:Math.max(1,r.width),h:Math.max(1,r.height),dpr:Math.min(devicePixelRatio||1,2)};el.width=Math.round(size.w*size.dpr);el.height=Math.round(size.h*size.dpr);draw()};
    function loop(t){
      const dt=last?Math.min(70,t-last):0;last=t;
      const s=simulation.current,c=controls.current;
      if(visible&&!document.hidden&&!c.paused&&s.model.step<MAX_STEPS){
        clock+=dt;s.elapsed+=dt;
        const progress=s.elapsed/CYCLE;
        if(progress>=.86&&!s.updated){
          // Commit the real batch gradient at the update stage, once only.
          update(s.model,s.pending.gradient,LEARNING_RATE);s.updated=true;
          s.metrics=evaluate(s.model,s.data);s.history.push(s.metrics.loss);
          setUI(snapshot(s,s.model.step>=MAX_STEPS?"Training complete":"Weight update"));lastPhase="Weight update";
        }
        if(s.elapsed>=CYCLE&&s.model.step<MAX_STEPS){
          s.elapsed-=CYCLE;s.pending=prepare(s.model,s.data);s.updated=false;lastPhase="";
        }
        const phase=s.model.step>=MAX_STEPS?"Training complete":s.elapsed<CYCLE*.45?"Forward pass":s.elapsed<CYCLE*.86?"Backpropagation":"Weight update";
        if(phase!==lastPhase){lastPhase=phase;setUI(snapshot(s,phase))}
        const targetYaw=c.reduced?0:Math.sin(clock*.00044)*.24+c.pointer.x*.52;
        const targetPitch=c.reduced?0:Math.cos(clock*.00038)*.085+c.pointer.y*.23;
        yaw+=(targetYaw-yaw)*.06;pitch+=(targetPitch-pitch)*.06;draw();
      }
      frame=requestAnimationFrame(loop);
    }
    const ro=new ResizeObserver(resize);ro.observe(el);
    const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting});io.observe(el);
    resize();frame=requestAnimationFrame(loop);
    return()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();controls.current.redraw=null};
  },[]);
  useEffect(()=>{
    const el=lossCanvas.current,ctx=el.getContext("2d");
    const draw=()=>{const r=el.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);el.width=Math.max(1,Math.round(r.width*dpr));el.height=Math.max(1,Math.round(r.height*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);paintLoss(ctx,r.width,r.height,ui.history)};
    const ro=new ResizeObserver(draw);ro.observe(el);draw();return()=>ro.disconnect();
  },[ui.history]);
  const toggle=()=>{const c=controls.current;c.paused=!c.paused;setPaused(c.paused)};
  const reset=()=>{const finished=simulation.current.model.step>=MAX_STEPS;simulation.current=makeSimulation();if(finished&&!reduced){controls.current.paused=false;setPaused(false)}setUI(snapshot(simulation.current,"Forward pass"));controls.current.redraw?.()};
  const complete=ui.step>=MAX_STEPS;
  const status=complete?"Training complete":paused?"Paused":ui.phase;
  return <figure className={"network-scene live-network"+(compact?" network-compact":"")} ref={stage}>
    <div className="live-head"><span className="live-indicator"><span className={"training-dot"+(paused||complete?" inactive":"")}/> {complete?"Training complete":paused?"Training paused":"Live neural network"}</span><span className="live-phase" data-phase={ui.phase}>{status}</span></div>
    <div className="network-diagram live-diagram" onPointerMove={e=>{if(reduced)return;const r=e.currentTarget.getBoundingClientRect();controls.current.pointer={x:(e.clientX-r.left)/r.width-.5,y:(e.clientY-r.top)/r.height-.5}}} onPointerLeave={()=>{controls.current.pointer={x:0,y:0}}}>
      <span className="network-annotation annotation-relu"><i>ReLU: a = max(0, z)</i></span>
      <span className="network-annotation annotation-forward"><i>z = Wa + b</i></span>
      <canvas ref={canvas} role="img" aria-label="Live neural network: two inputs, eight and six ReLU units, one sigmoid output. Colored edge widths reflect computed weights; glowing nodes reflect actual activations."/>
      <span className="network-annotation annotation-update"><span>Gradient update</span><i>w ← w − η∇L</i></span>
    </div>
    <div className="training-legend"><span><i className="legend-mark positive"/> Positive weight</span><span><i className="legend-mark negative"/> Negative weight</span><span><i className="legend-mark gradient"/> Backpropagation</span></div>
    <div className="training-strip">
      <div className="training-loss"><div className="training-loss-title"><span>Training loss</span><strong data-testid="training-loss">{fmt(ui.loss)}</strong></div><canvas ref={lossCanvas} role="img" aria-label={"Binary cross-entropy training loss, now "+fmt(ui.loss)} className="loss-canvas"/></div>
      <div className="training-metrics"><div><span>Step</span><strong data-testid="training-step">{ui.step}</strong></div><div><span>Training accuracy</span><strong data-testid="training-accuracy">{(ui.accuracy*100).toFixed(0)}%</strong></div><div><span>Weight w₁₁</span><strong data-testid="tracked-weight">{fmt(ui.weight)}</strong></div></div>
    </div>
    <figcaption className="training-footer"><span>96 synthetic XOR samples · 2 → 8 → 6 → 1 · η = {LEARNING_RATE}</span>
      <div className="training-controls"><button type="button" className="outline-button network-control" onClick={toggle} disabled={complete} aria-pressed={paused}>{paused?"Resume":"Pause"}</button><button type="button" className="outline-button network-control" onClick={reset}>Reset</button></div>
    </figcaption>
    {compact&&<div className="sample-readout"><span>Example input ({ui.sample.x.map(x=>x.toFixed(2)).join(", ")})</span><span>Target: {ui.sample.y}</span><span>Forward prediction: {ui.prediction.toFixed(3)}</span><span>Active hidden ReLUs: {ui.active}/14</span></div>}
  </figure>;
}
