/*
 * abc-layout island, converted from the research diagram of the same name.
 */

export function mount(node) {
  node.classList.add('sp-al');
  node.innerHTML = `<div class="qi-fig">
  <svg class="qi-svg" id="svg" viewBox="0 0 900 424" role="img" aria-label="How the abc index stores one term: ids cut into blocks, one bit per block, and a slice of offsets and weights per used block."></svg>
</div>`;

  const NS='http://www.w3.org/2000/svg';
  const $=s=>node.querySelector(s);
  function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!==undefined)e.textContent=text;if(parent)parent.appendChild(e);return e;}
  function fmt(x){return x.toFixed(1);}
  function player(frames,render,ms){
    let i=0,timer=null;
    const play=$('#play'),step=$('#step'),reset=$('#reset'),hint=$('#hint'),label=play.querySelector('span');
    function show(n){i=n;render(frames[i],i);hint.textContent=(i+1)+' / '+frames.length;step.disabled=i>=frames.length-1;}
    function stop(){if(timer)clearInterval(timer);timer=null;play.setAttribute('aria-pressed','false');label.textContent=(i>=frames.length-1?'Replay':'Play');}
    function start(){if(i>=frames.length-1)show(0);play.setAttribute('aria-pressed','true');label.textContent='Pause';
      timer=setInterval(()=>{if(i<frames.length-1)show(i+1);if(i>=frames.length-1)stop();},ms);}
    play.onclick=()=>{timer?stop():start();};
    step.onclick=()=>{stop();if(i<frames.length-1)show(i+1);};
    reset.onclick=()=>{stop();show(0);};
    const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(rm){show(frames.length-1);stop();}else{show(0);start();}
  }


  // Static diagram: no animation, no controls.
  const W=160, GAP=6, X0=40, BX=i=>X0+i*(W+GAP);
  const svg=$('#svg');
  const fmtn=n=>n.toLocaleString('en-US');
  const SM='font-size:12px';
  const COL={0:'c-love',2:'c-qdr'};
  S('rect',{class:'qi-frame',x:.5,y:.5,width:899,height:419,rx:8},svg);

  // 1. the id space, cut into blocks
  for(let i=0;i<5;i++){
    const g=S('g',{class:'cell c-we'},svg);
    S('rect',{class:'base',x:BX(i),y:20,width:W,height:40,rx:6},g);
    S('text',{class:'t t-b t-c',x:BX(i)+W/2,y:46},g,'block '+i);
  }
  [[0,3616],[2,20000]].forEach(([b,doc])=>{
    const x=BX(b)+W*(3616/8192);
    const cls=b===0?'lbl-love':'lbl-qdr';
    S('circle',{cx:x,cy:60,r:5,class:cls},svg);
    S('text',{class:'t t-c '+cls,x:x,y:80,style:SM},svg,'doc '+fmtn(doc));
  });

  // 2. one bit per block
  S('text',{class:'t t-m t-s',x:16,y:114},svg,'used_blocks');
  [1,0,1,0,0].forEach((bit,i)=>{
    const g=S('g',{class:'cell '+(COL[i]||'c-we')+(bit?' is-done':'')},svg);
    S('rect',{class:'base',x:BX(i),y:132,width:W,height:30,rx:5},g);
    S('rect',{class:'tint',x:BX(i),y:132,width:W,height:30,rx:5},g);
    S('text',{class:'t t-c t-b',x:BX(i)+W/2,y:153},g,String(bit));
  });

  // 3. the slice of each used block
  S('text',{class:'t t-m t-s',x:16,y:192},svg,'slices');
  const SL={0:{o:3616,w:82},2:{o:3616,w:194}};
  for(let i=0;i<5;i++){
    const s=SL[i];
    const g=S('g',{class:'cell '+(COL[i]||'c-we')+(s?' is-done':' is-dim')},svg);
    S('rect',{class:'base',x:BX(i),y:206,width:W,height:56,rx:6},g);
    S('rect',{class:'tint',x:BX(i),y:206,width:W,height:56,rx:6},g);
    if(s){
      S('text',{class:'t t-c',x:BX(i)+W/2,y:230},g,'offset '+s.o);
      S('text',{class:'t t-c t-m',x:BX(i)+W/2,y:250},g,'weight '+s.w);
    } else S('text',{class:'t t-c t-m',x:BX(i)+W/2,y:239},g,'–');
  }

  // 4. what is really stored: three flat arrays
  S('text',{class:'t t-m t-s',x:16,y:300},svg,'stored as');
  const rows=[
    {name:'block_ranges', y:314, vals:[0,1,2],     cls:['c-love','c-qdr','']},
    {name:'offsets',      y:348, vals:[3616,3616], cls:['c-love','c-qdr']},
    {name:'weights',      y:382, vals:[82,194],  cls:['c-love','c-qdr']}
  ];
  rows.forEach(r=>{
    S('text',{class:'t t-b t-s',x:40,y:r.y+19},svg,r.name);
    r.vals.forEach((v,k)=>{
      const x=190+k*72;
      const g=S('g',{class:'cell '+(r.cls[k]||'c-we')+(r.cls[k]?' is-done':'')},svg);
      S('rect',{class:'base',x,y:r.y,width:64,height:28,rx:5},g);
      S('rect',{class:'tint',x,y:r.y,width:64,height:28,rx:5},g);
      S('text',{class:'t t-c t-s',x:x+32,y:r.y+19},g,String(v));
    });
  });

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
