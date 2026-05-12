
/* ui.js — DOM helpers and rendering (glass UI v3 final) */
const DOM = {
  blockSize: document.getElementById('blockSize'),
  addBlock: document.getElementById('addBlock'),
  clearBlocks: document.getElementById('clearBlocks'),
  processSize: document.getElementById('processSize'),
  addProcess: document.getElementById('addProcess'),
  clearProcesses: document.getElementById('clearProcesses'),
  algorithm: document.getElementById('algorithm'),
  speed: document.getElementById('speed'),
  init: document.getElementById('init'),
  play: document.getElementById('play'),
  pause: document.getElementById('pause'),
  stepBack: document.getElementById('stepBack'),
  stepFwd: document.getElementById('stepFwd'),
  reset: document.getElementById('reset'),
  memoryCanvas: document.getElementById('memoryCanvas'),
  processTableBody: document.querySelector('#processTable tbody'),
  traceLog: document.getElementById('traceLog'),
  statAllocated: document.getElementById('statAllocated'),
  statUnallocated: document.getElementById('statUnallocated'),
  statFrag: document.getElementById('statFrag'),
  themeToggle: document.getElementById('themeToggle'),
  downloadPNG: document.getElementById('downloadPNG'),
  downloadTrace: document.getElementById('downloadTrace'),
  sampleSelect: document.getElementById('sampleSelect'),
  tabs: document.querySelectorAll('.tab'),
  tabPanels: document.querySelectorAll('.tab-panel')
};

let uiBlocks = [];
let uiProcesses = [];
let uiTrace = [];

const canvas = DOM.memoryCanvas;
const ctx = canvas.getContext('2d');
function resize(){ const r = canvas.getBoundingClientRect(); canvas.width = Math.floor(r.width); canvas.height = 140; }
window.addEventListener('resize', resize);
resize();

const UI = {
  setData(blocks, processes){
    uiBlocks = (blocks||[]).map((b,i)=>({size:b.size ?? b, index:i, allocatedTo:null}));
    uiProcesses = (processes||[]).map((p,i)=>({pid:`P${i}`, size:p.size ?? p, status:'Waiting', blockIndex:null, fragmentation:null}));
    uiTrace = [];
    renderAll();
  },
  updateSnapshot(blocksSnapshot, processesSnapshot, traceEntry){
    uiBlocks = blocksSnapshot.map(b=>({size:b.size,index:b.index,allocatedTo:b.allocatedTo ?? null}));
    uiProcesses = processesSnapshot.map(p=>({pid:p.pid,size:p.size,status:p.status,blockIndex:p.blockIndex,fragmentation:p.fragmentation}));
    if(traceEntry) { uiTrace.push(traceEntry); autoScrollTrace(); }
    renderAll();
  },
  exportTrace(){ return {blocks:uiBlocks, processes:uiProcesses, trace:uiTrace}; },
  exportPNG(){ return new Promise(resolve=>{ const off = document.createElement('canvas'); off.width = canvas.width; off.height = canvas.height + 220; const c = off.getContext('2d'); c.fillStyle = '#021029'; c.fillRect(0,0,off.width,canvas.height); c.drawImage(canvas,0,0); c.fillStyle = '#e6eef8'; c.font='14px Arial'; let y = canvas.height + 20; uiProcesses.forEach(p=>{ c.fillText(`${p.pid} size=${p.size} status=${p.status} block=${p.blockIndex ?? '-'} frag=${p.fragmentation ?? '-'}`, 8, y); y+=18; }); resolve(off.toDataURL('image/png')); }); }
};

function renderAll(){ renderTable(); renderTrace(); renderStats(); renderCanvas(); updatePlayHighlight(); }
function renderTable(){ DOM.processTableBody.innerHTML = ''; uiProcesses.forEach(p=>{ const tr = document.createElement('tr'); tr.innerHTML = `<td>${p.pid}</td><td>${p.size}</td><td>${p.status}</td><td>${p.blockIndex===null?'-':p.blockIndex}</td><td>${p.fragmentation===null?'-':p.fragmentation}</td>`; DOM.processTableBody.appendChild(tr); }); }
function renderTrace(){ DOM.traceLog.innerHTML = uiTrace.map((t,i)=>`<div class="muted">[${t.time}]</div><div>${t.msg}</div>`).join('<hr/>'); }
function autoScrollTrace(){ DOM.traceLog.scrollTop = DOM.traceLog.scrollHeight; }
function renderStats(){ const alloc = uiProcesses.filter(p=>p.status==='Allocated').length; const un = uiProcesses.length - alloc; const frags = uiProcesses.filter(p=>p.fragmentation!==null).map(p=>p.fragmentation); const avg = frags.length? (frags.reduce((a,b)=>a+b,0)/frags.length).toFixed(2) : '-'; DOM.statAllocated.innerText = alloc; DOM.statUnallocated.innerText = un; DOM.statFrag.innerText = avg; }

function renderCanvas(){ resize(); ctx.clearRect(0,0,canvas.width,canvas.height); const padding = 12; const total = uiBlocks.reduce((s,b)=>s+b.size,0) || 1; let x = padding; const w = canvas.width - padding*2; uiBlocks.forEach(b=>{ const bw = Math.max(28,(b.size/total)*w); ctx.fillStyle = b.allocatedTo? 'rgba(99,102,241,0.95)' : 'rgba(6,182,212,0.92)'; roundRect(ctx,x,18,bw,72,10,true); ctx.fillStyle = '#021029'; ctx.font = '12px Inter, Arial'; ctx.fillText(`#${b.index} (${b.size})`, x+8, 52); if(b.allocatedTo){ ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x,92,bw,6); ctx.fillStyle = '#fff'; ctx.font='11px Arial'; ctx.fillText(b.allocatedTo, x+8, 78); } x += bw+8; }); }

function roundRect(ctx,x,y,w,h,r,fill){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); if(fill) ctx.fill(); }

DOM.tabs.forEach(t=> t.addEventListener('click', ()=>{ DOM.tabs.forEach(tb=>tb.classList.remove('active')); t.classList.add('active'); const name = t.dataset.tab; DOM.tabPanels.forEach(p=> p.id===name? p.classList.remove('hidden') : p.classList.add('hidden')); }));

// Theme toggle and click glow helper
DOM.themeToggle.addEventListener('click', ()=>{ document.body.classList.toggle('theme-light'); document.body.classList.toggle('theme-dark'); triggerClickGlow(DOM.themeToggle); });

function triggerClickGlow(el){ el.classList.add('play-glow'); setTimeout(()=> el.classList.remove('play-glow'), 320); }

function updatePlayHighlight(){ if(document.body.classList.contains('playing')){ DOM.play.classList.add('play-highlight'); } else { DOM.play.classList.remove('play-highlight'); } }

window.UI = UI;
