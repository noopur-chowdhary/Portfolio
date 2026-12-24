import test from "node:test";
import assert from "node:assert/strict";
import {makeData,createModel,forward,backprop,update,batchGradient,evaluate,LEARNING_RATE} from "../lib/neural-training.mjs";
test("ReLU forward pass and backprop match finite differences",()=>{
  const model=createModel(),sample=makeData()[7],trace=backprop(model,sample),epsilon=1e-5;
  for(let l=0;l<3;l++){
    for(let j=0;j<model.weights[l].length;j++){
      for(let i=0;i<model.weights[l][j].length;i++){
        const original=model.weights[l][j][i];
        model.weights[l][j][i]=original+epsilon;const plus=backprop(model,sample).loss;
        model.weights[l][j][i]=original-epsilon;const minus=backprop(model,sample).loss;
        model.weights[l][j][i]=original;
        assert.ok(Math.abs((plus-minus)/(2*epsilon)-trace.dw[l][j][i])<1e-5);
      }
    }
  }
  assert.ok(trace.activations[1].every(x=>x>=0));
  assert.ok(trace.p>0&&trace.p<1);
});
test("training really changes weights and reduces measured loss on synthetic XOR",()=>{
  const model=createModel(),data=makeData(),initial=evaluate(model,data),w=model.weights[0][0][0];
  for(let i=0;i<160;i++)update(model,batchGradient(model,data),LEARNING_RATE);
  const result=evaluate(model,data);
  assert.notEqual(model.weights[0][0][0],w);
  assert.equal(model.step,160);
  assert.ok(result.loss<initial.loss*.30,JSON.stringify({initial,result}));
  assert.ok(result.accuracy>.95);
  assert.ok(Number.isFinite(result.loss));
});
