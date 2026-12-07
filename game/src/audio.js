// All sounds are original oscillator and noise synthesis; there are no media assets.
export class StadiumAudio {
  constructor() { this.muted=false; this.ctx=null; this.events={ kick:0, whistle:0, cheer:0 }; }
  unlock() {
    if (!this.ctx) {
      this.ctx=new AudioContext(); this.master=this.ctx.createGain(); this.master.gain.value=0.42; this.master.connect(this.ctx.destination);
      const buffer=this.ctx.createBuffer(1,this.ctx.sampleRate*3,this.ctx.sampleRate);
      const data=buffer.getChannelData(0); let last=0;
      for (let i=0;i<data.length;i++) { last=(last+Math.random()*0.12-0.06)*0.98; data[i]=last; }
      this.noise=buffer;
      const crowd=this.ctx.createBufferSource(); crowd.buffer=buffer; crowd.loop=true;
      const filter=this.ctx.createBiquadFilter(); filter.type='lowpass'; filter.frequency.value=850;
      this.crowd=this.ctx.createGain(); this.crowd.gain.value=0.08;
      crowd.connect(filter).connect(this.crowd).connect(this.master); crowd.start();
    }
    this.ctx.resume();
  }
  toggle() { this.muted=!this.muted; if(this.master) this.master.gain.value=this.muted?0:0.42; }
  tone(start,end,duration,volume,type='sine') {
    if(!this.ctx) return;
    const t=this.ctx.currentTime, o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(start,t); o.frequency.exponentialRampToValueAtTime(end,t+duration);
    g.gain.setValueAtTime(volume,t); g.gain.exponentialRampToValueAtTime(0.001,t+duration);
    o.connect(g).connect(this.master); o.start(t); o.stop(t+duration);
  }
  kick() { this.events.kick++; this.tone(150,42,0.13,0.7); }
  whistle() { this.events.whistle++; this.tone(2600,2200,0.5,0.16,'triangle'); }
  cheer() {
    this.events.cheer++;
    if(!this.ctx) return;
    const s=this.ctx.createBufferSource(), g=this.ctx.createGain(), t=this.ctx.currentTime;
    s.buffer=this.noise; g.gain.setValueAtTime(0.2,t); g.gain.linearRampToValueAtTime(2,t+0.18); g.gain.exponentialRampToValueAtTime(0.01,t+2.8);
    s.connect(g).connect(this.master); s.start();
    this.tone(330,660,0.8,0.12,'triangle');
  }
  swell(threat) { if(this.crowd) this.crowd.gain.setTargetAtTime(0.07+threat*0.3,this.ctx.currentTime,0.3); }
}
