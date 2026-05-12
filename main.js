
/* main.js  wiring, samples, and fixed control logic v3 final */
let blocks = []; let processes = []; let steps = []; const animator = new Animator([]);

// Sample datasets
const SAMPLES = {
  sample1: {
    blocks: [100,500,200,300,600].map(s=>({size:s})),
    processes: [212,417,112,426].map(s=>({size:s}))
  },
  sample2: {
    blocks: [300,350,200,100,400].map(s=>({size:s})),
    processes: [275,100,210,50,425].map(s=>({size:s}))
  },
  sample3: {
    blocks: [120,300,250,180].map(s=>({size:s})),
    processes: [100,250,120,150].map(s=>({size:s}))
  }
};

function loadSample(key){ const s = SAMPLES[key]; if(!s) return; blocks = JSON.parse(JSON.stringify(s.blocks)); processes = JSON.parse(JSON.stringify(s.processes)); UI.setData(blocks, processes); document.getElementById('sampleSelect').value = key; }

// Buttons
document.getElementById('addBlock').onclick = ()=>{ triggerClickGlow(document.getElementById('addBlock')); const v = Number(document.getElementById('blockSize').value); if(!v||v<=0){ alert('Enter valid block size'); return; } blocks.push({size:v}); document.getElementById('blockSize').value=''; UI.setData(blocks, processes); };
document.getElementById('clearBlocks').onclick = ()=>{ triggerClickGlow(document.getElementById('clearBlocks')); if(confirm('Clear blocks?')){ blocks=[]; UI.setData(blocks, processes);} };
document.getElementById('addProcess').onclick = ()=>{ triggerClickGlow(document.getElementById('addProcess')); const v = Number(document.getElementById('processSize').value); if(!v||v<=0){ alert('Enter valid process size'); return; } processes.push({size:v}); document.getElementById('processSize').value=''; UI.setData(blocks, processes); };
document.getElementById('clearProcesses').onclick = ()=>{ triggerClickGlow(document.getElementById('clearProcesses')); if(confirm('Clear processes?')){ processes=[]; UI.setData(blocks, processes);} };

// Sample loader
document.getElementById('sampleSelect').addEventListener('change', (e)=>{ triggerClickGlow(document.getElementById('sampleSelect')); const val = e.target.value; if(val) loadSample(val); });

// Init simulation
document.getElementById('init').onclick = ()=>{ triggerClickGlow(document.getElementById('init')); if(blocks.length===0 || processes.length===0){ alert('Add blocks and processes first'); return; } const alg = document.getElementById('algorithm').value; steps = generateSteps(blocks, processes, alg); animator.setSteps(steps); animator.setSpeed(document.getElementById('speed').value||3);  };

// Play / Pause / Step logic (fixed)
document.getElementById('play').onclick = ()=>{ triggerClickGlow(document.getElementById('play')); if(animator.steps.length===0){ alert('Init simulation first'); return; } animator.setSpeed(document.getElementById('speed').value||3); animator.play(); };
document.getElementById('pause').onclick = ()=>{ triggerClickGlow(document.getElementById('pause')); animator.pause(); };
document.getElementById('stepFwd').onclick = ()=>{ triggerClickGlow(document.getElementById('stepFwd')); if(animator.playing){ animator.pause(); } animator.next(); };
document.getElementById('stepBack').onclick = ()=>{ triggerClickGlow(document.getElementById('stepBack')); if(animator.playing){ animator.pause(); } animator.prev(); };

// Reset: stops animation and clears everything
document.getElementById('reset').onclick = ()=>{ triggerClickGlow(document.getElementById('reset')); if(!confirm('Reset all data and stop animation?')) return; animator.pause(); blocks=[]; processes=[]; steps=[]; animator.setSteps([]); UI.setData(blocks, processes); document.getElementById('traceLog').innerHTML=''; document.getElementById('sampleSelect').value=''; };

// Exports
document.getElementById('downloadTrace').onclick = ()=>{ triggerClickGlow(document.getElementById('downloadTrace')); const payload = UI.exportTrace(); const a = document.createElement('a'); a.href = 'data:text/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(payload,null,2)); a.download = 'memory_trace.json'; document.body.appendChild(a); a.click(); a.remove(); };
document.getElementById('downloadPNG').onclick = ()=>{ triggerClickGlow(document.getElementById('downloadPNG')); UI.exportPNG().then(url=>{ const a=document.createElement('a'); a.href=url; a.download='memory_snapshot.png'; document.body.appendChild(a); a.click(); a.remove(); }); };

// Theme toggle wired in ui.js as well; keep initial UI state
UI.setData(blocks, processes);
