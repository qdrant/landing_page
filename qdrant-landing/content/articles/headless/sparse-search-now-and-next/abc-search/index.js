/*
 * abc-search island, converted from the research diagram of the same name.
 */

export function mount(node) {
  node.classList.add('sp-as');
  node.innerHTML = `<div class="qi-fig">
  <div class="qi-controls">
    <div class="qi-group">
      <button class="qi-chip" id="play" type="button" aria-pressed="false"><span>Play</span></button>
      <button class="qi-chip" id="step" type="button">Step</button>
      <button class="qi-chip" id="reset" type="button">Reset</button>
    </div>
    <span class="qi-hint" id="hint"></span>
  </div>

  <svg class="qi-svg" id="svg" viewBox="0 0 900 250" role="img" aria-label="Side by side: abc reads every block in id order, abc-bmms reads blocks by upper bound and stops early."></svg>
  <p class="qi-status" id="status" aria-live="polite"></p>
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


  const K=2, TOT=215, BWID=58, BH=78, BGAP=10, BY=62;
  // illustrative numbers: postings in the block, upper bound of the block, best scores inside it
  const BL=[
    {id:0,n:40,b:3.2,s:[2.1,1.0]},
    {id:1,n:55,b:9.1,s:[8.4,3.0]},
    {id:2,n:30,b:6.0,s:[5.2,2.2]},
    {id:3,n:25,b:1.1,s:[0.9,0.4]},
    {id:4,n:45,b:7.4,s:[6.8,4.1]},
    {id:5,n:20,b:2.5,s:[2.0,1.1]}
  ];
  function fmt1(x){return (Math.round(x*10)/10).toFixed(1);}
  function runSide(order,pruned){
    let pool=[],read=0; const visited=[], states=[];
    const thr=()=>pool.length>=K?Math.min(...pool):-Infinity;
    const push=()=>states.push({visited:visited.slice(),read,pool:pool.slice(),thr:thr(),off:[]});
    push();
    for(let k=0;k<order.length;k++){
      const b=BL[order[k]];
      if(pruned&&pool.length>=K&&b.b<=thr()){
        states.push({visited:visited.slice(),read,pool:pool.slice(),thr:thr(),off:order.slice(k),stop:true});break;
      }
      const r=(pruned&&pool.length>=K)?Math.round(b.n*0.62):b.n;
      b.s.forEach(s=>{if(pool.length<K)pool.push(s);else{const m=Math.min(...pool);if(s>m)pool[pool.indexOf(m)]=s;}});
      visited.push(b.id);read+=r;push();
    }
    return states;
  }
  const LEFT=runSide([0,1,2,3,4,5],false);
  const RIGHT=runSide([1,4,2,0,5,3],true);
  const panels=[
    {x0:10, title:'abc (exact)', pruned:false},
    {x0:460,title:'abc-bmms (with pruning)', pruned:true}
  ];
  const svg=$('#svg');
  panels.forEach(p=>{
    const x0=p.x0;
    S('rect',{class:'qi-frame',x:x0+.5,y:4.5,width:429,height:234,rx:8},svg);
    S('text',{class:'t t-b',x:x0+16,y:30},svg,p.title);
    p.badges=[];p.cells=[];
    BL.forEach((b,i)=>{
      const x=x0+16+i*(BWID+BGAP);
      p.badges.push(S('text',{class:'t t-a t-b t-c',x:x+BWID/2,y:BY-6,style:'font-size:13px'},svg,''));
      const g=S('g',{class:'cell c-love'},svg);
      S('rect',{class:'base',x,y:BY,width:BWID,height:BH,rx:5},g);
      S('rect',{class:'tint',x,y:BY,width:BWID,height:BH,rx:5},g);
      S('text',{class:'t t-b t-c',x:x+BWID/2,y:BY+24},g,'b'+b.id);
      S('text',{class:'t t-c t-s',x:x+BWID/2,y:BY+48},g,String(b.n));
      if(p.pruned)S('text',{class:'t t-c t-s t-m',x:x+BWID/2,y:BY+68},g,'▲\u00A0'+b.b.toFixed(1));
      S('line',{class:'strike',x1:x+4,y1:BY+BH-4,x2:x+BWID-4,y2:BY+4},g);
      p.cells.push(g);
    });
    S('text',{class:'t t-m',x:x0+16,y:160,style:'font-size:12px'},svg,p.pruned?'number = postings in the block, ▲ = its upper bound':'number = postings in the block');
    S('text',{class:'t t-m t-s',x:x0+16,y:184},svg,'threshold');
    p.thr=S('text',{class:'t t-l',x:x0+16,y:208},svg,'-∞');
    S('text',{class:'t t-m t-s',x:x0+120,y:184},svg,'top-'+K+' scores');
    p.pool=S('text',{class:'t t-l',x:x0+120,y:208},svg,'–');
    S('text',{class:'t t-m t-s',x:x0+290,y:184},svg,'postings read');
    p.read=S('text',{class:'t t-l t-a',x:x0+290,y:208},svg,'0');
    S('rect',{class:'bar-bg',x:x0+16,y:220,width:398,height:8,rx:4},svg);
    p.bar=S('rect',{class:'bar',x:x0+16,y:220,width:0,height:8,rx:4},svg);
  });
  svg.setAttribute('viewBox','0 0 900 244');

  const MSG=[
   'Same query, same index, same top-'+K+'. Left, <code>abc</code> reads every block in id order. Right, <code>abc-bmms</code> ranks blocks by an upper bound and may stop early. (The numbers are illustrative.)',
   'Left reads <code>b0</code>, the first block. Right reads <code>b1</code> first: it has the highest bound (9.1). The pool is empty, so it reads all 55 postings.',
   'Left reads <code>b1</code>. Right reads <code>b4</code>, the next highest bound (7.4). The threshold is already 3.0, so the weak terms are only looked up for a few candidates: it reads 28 of 45 postings.',
   'Left reads <code>b2</code>. Right: the next bound is 6.0 and the threshold is 6.8. No unread block can beat 6.8, so it stops. <code>b2</code>, <code>b0</code>, <code>b5</code> and <code>b3</code> are never read.',
   'Left reads <code>b3</code>. Right is done: its top-'+K+' came after reading 83 of 215 postings.',
   'Left reads <code>b4</code>. Only now does it find 6.8, the second best score.',
   'Left reads <code>b5</code>. Both give the same top-'+K+' (8.4 and 6.8). Left read all 215 postings, right read 83.'
  ];
  const frames=MSG.map((m,i)=>({L:LEFT[i],R:RIGHT[Math.min(i,RIGHT.length-1)],msg:m}));
  function draw(p,st){
    p.cells.forEach((g,i)=>{
      const vi=st.visited.indexOf(i);
      const cur=vi===st.visited.length-1&&vi>=0&&!st.stop&&st.visited.length>0;
      let c='cell c-love';
      if(vi>=0)c+=(vi===st.visited.length-1&&st.justVisited)?' is-now':' is-done';
      if(st.off.includes(i))c+=' is-skip';
      g.setAttribute('class',c);
      p.badges[i].textContent=vi>=0?String(vi+1):'';
    });
    p.thr.textContent=st.thr===-Infinity?'-∞':fmt1(st.thr);
    p.pool.textContent=st.pool.length?st.pool.slice().sort((a,b)=>b-a).map(fmt1).join('  '):'–';
    p.read.textContent=st.read+' / '+TOT;
    p.bar.setAttribute('width',398*st.read/TOT);
  }
  function render(f,i){
    const l=Object.assign({},f.L,{justVisited:i>0&&!(i>=LEFT.length)});
    const prev=RIGHT[Math.min(i,RIGHT.length-1)];
    const r=Object.assign({},f.R,{justVisited:i>0&&i<RIGHT.length&&!f.R.stop});
    draw(panels[0],l);draw(panels[1],r);
    $('#status').innerHTML=f.msg;
  }
  player(frames,render,3200);

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
