
/* anim.js — Animator controller v2 final */
function Animator(steps){
  this.steps = steps||[]; this.idx = 0; this.timer = null; this.playing=false; this.speed = 3;
}
Animator.prototype.setSteps = function(s){
  this.steps = s||[]; this.idx = 0; this.playing=false; clearInterval(this.timer);
  if(this.steps.length) UI.updateSnapshot(this.steps[0].blocks, this.steps[0].processes, {time:0,msg:this.steps[0].msg});
};
Animator.prototype.setSpeed = function(s){ this.speed = Math.max(1, Number(s)||1); if(this.playing){ this.pause(); this.play(); } };
Animator.prototype.play = function(){
  if(this.playing) return; this.playing=true; document.body.classList.add('playing');
  const self=this; const delay = 1000/this.speed;
  this.timer = setInterval(()=>{ if(self.idx < self.steps.length-1) self.next(); else self.pause(); }, delay);
};
Animator.prototype.pause = function(){ this.playing=false; clearInterval(this.timer); this.timer=null; document.body.classList.remove('playing'); };
Animator.prototype.next = function () {
  if (this.idx >= this.steps.length - 1) return;
  // find next allocation / not allocated step
  let newIdx = this.idx + 1;
  for (let i = this.idx + 1; i < this.steps.length; i++) {
    const m = this.steps[i].msg.toLowerCase();
    if (m.includes('allocated') || m.includes('could not allocate')) {
      newIdx = i;
      break;
    }
  }
  this.idx = newIdx;
  const s = this.steps[this.idx];
  UI.updateSnapshot(s.blocks, s.processes, { time: this.idx, msg: s.msg });
};
Animator.prototype.prev = function () {
  if (this.idx <= 0) return;
  // find previous allocation / not allocated step
  let newIdx = this.idx - 1;
  for (let i = this.idx - 1; i >= 0; i--) {
    const m = this.steps[i].msg.toLowerCase();
    if (m.includes('allocated') || m.includes('could not allocate')) {
      newIdx = i;
      break;
    }
  }
  this.idx = newIdx;
  const s = this.steps[this.idx];
  UI.updateSnapshot(s.blocks, s.processes, { time: this.idx, msg: s.msg });
};

window.Animator = Animator;
