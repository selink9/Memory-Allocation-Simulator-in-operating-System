
/* algos.js — step generator for memory allocation strategies v2 */
function cloneBlocks(blocks){ return blocks.map((b,i)=>({size:b.size,index:i,allocatedTo:null})); }
function cloneProcesses(processes){ return processes.map((p,i)=>({pid:`P${i}`,size:p.size,status:'Waiting',blockIndex:null,fragmentation:null})); }
function snapshot(t,msg,blocks,processes,pi,bi){ return {time:t,msg,blocks:JSON.parse(JSON.stringify(blocks)),processes:JSON.parse(JSON.stringify(processes)),processIndex:pi,blockIndex:bi}; }

function generateSteps(blocksInput, processesInput, strategy){
  const blocks = cloneBlocks(blocksInput);
  const processes = cloneProcesses(processesInput);
  const steps = []; let t=0;
  for(let pi=0; pi<processes.length; pi++){
    const proc = processes[pi]; steps.push(snapshot(t++, `Start allocating ${proc.pid} (size=${proc.size})`, blocks, processes, pi, null));
    let candidates = blocks.map((b,i)=>i);
    if(strategy==='best') candidates.sort((a,b)=>blocks[a].size - blocks[b].size);
    if(strategy==='worst') candidates.sort((a,b)=>blocks[b].size - blocks[a].size);
    let allocated=false;
    for(const bi of candidates){
      const blk = blocks[bi];
      steps.push(snapshot(t++, `Check block #${bi} (size=${blk.size})`, blocks, processes, pi, bi));
      if(blk.allocatedTo!==null){ steps.push(snapshot(t++, `Block #${bi} already used`, blocks, processes, pi, bi)); continue; }
      if(blk.size >= proc.size){
        blk.allocatedTo = proc.pid; proc.status='Allocated'; proc.blockIndex=bi; proc.fragmentation = blk.size - proc.size;
        steps.push(snapshot(t++, `Allocated ${proc.pid} -> block #${bi} frag=${proc.fragmentation}`, blocks, processes, pi, bi));
        allocated=true; break;
      } else { steps.push(snapshot(t++, `Block #${bi} too small`, blocks, processes, pi, bi)); }
    }
    if(!allocated){ proc.status='Not Allocated'; steps.push(snapshot(t++, `Could not allocate ${proc.pid}`, blocks, processes, pi, null)); }
  }
  steps.push(snapshot(t++, 'Allocation complete', blocks, processes, null, null)); return steps;
}
window.generateSteps = generateSteps;
