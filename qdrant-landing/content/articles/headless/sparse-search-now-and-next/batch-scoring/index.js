/*
 * batch-scoring island, converted from the research diagram of the same name.
 */

export function mount(node) {
  node.classList.add('sp-bs');
  node.innerHTML = `<div class="qi-fig">
  <div class="qi-controls">
    <div class="qi-group">
      <button class="qi-chip" id="play" type="button" aria-pressed="false"><span>Play</span></button>
      <button class="qi-chip" id="step" type="button">Step</button>
      <button class="qi-chip" id="reset" type="button">Reset</button>
    </div>
    <span class="qi-hint" id="hint"></span>
  </div>

  <svg class="qi-svg" id="svg" viewBox="0 0 900 340" role="img" aria-label="Indexed search in batches: a window of ids, a dense score array, a top-K pool and the next_min_id jump."></svg>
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


  const BS=5, K=2, NID=16, CW=38, GX=44, X0=150, CH=40, ROW0=56, ROWGAP=54, ARRY=176;
  const LISTS=[
    {name:'love',  qw:1.0, cls:'c-love', lbl:'lbl-love', items:[[1,.3],[2,1.2],[4,.2],[9,.4],[10,.1],[15,.3]]},
    {name:'Qdrant',qw:2.0, cls:'c-qdr',  lbl:'lbl-qdr',  items:[[2,3.9],[4,2.5],[13,3.0],[15,1.0]]}
  ];
  const colX=id=>X0+(id-1)*GX, dn=id=>'d'+id;
  function fmt1(x){return (Math.round(x*10)/10).toFixed(1);}
  const svg=$('#svg');
  const PY=ARRY+CH+26;
  S('rect',{class:'qi-frame',x:.5,y:.5,width:899,height:PY-8,rx:8},svg);
  S('text',{class:'t t-m t-s',x:16,y:40},svg,'record id');
  for(let id=1;id<=NID;id++)S('text',{class:'t t-m t-s t-c',x:colX(id)+CW/2,y:40},svg,dn(id));
  const gap=S('rect',{class:'gap',x:0,y:46,width:10,height:ARRY+CH+6-46,rx:4},svg);
  const band=S('rect',{class:'band',x:0,y:46,width:10,height:ARRY+CH+6-46,rx:6},svg);
  const mark=S('text',{class:'mark',x:0,y:18},svg,'▼ next_min_id');
  const cells=LISTS.map((l,li)=>{
    const y=ROW0+li*ROWGAP;
    S('text',{class:'t t-b t-l '+l.lbl,x:16,y:y+20},svg,l.name);
    S('text',{class:'t t-m t-s',x:16,y:y+38},svg,'q weight '+l.qw.toFixed(1));
    return l.items.map(it=>{
      const g=S('g',{class:'cell '+l.cls},svg);
      S('rect',{class:'base',x:colX(it[0]),y,width:CW,height:CH,rx:5},g);
      S('rect',{class:'tint',x:colX(it[0]),y,width:CW,height:CH,rx:5},g);
      S('text',{class:'t t-c t-s',x:colX(it[0])+CW/2,y:y+25},g,it[1].toFixed(1));
      return g;
    });
  });
  S('text',{class:'t t-b t-s',x:16,y:ARRY+18},svg,'score array');
  S('text',{class:'t t-m t-s',x:16,y:ARRY+36},svg,'1 slot per id');
  const arr=[];
  for(let id=1;id<=NID;id++){
    const g=S('g',{class:'slot',opacity:0},svg);
    S('rect',{x:colX(id),y:ARRY,width:CW,height:CH,rx:5},g);
    const t=S('text',{class:'t t-c t-s',x:colX(id)+CW/2,y:ARRY+25},g,'');
    arr[id]={g,t};
  }
  S('rect',{class:'qi-frame',x:.5,y:PY+.5,width:899,height:86,rx:8},svg);
  S('text',{class:'t t-b',x:16,y:PY+28},svg,'Top-'+K+' pool');
  const pslots=[0,1].map(i=>{
    const g=S('g',{class:'slot'},svg);
    S('rect',{x:16+i*150,y:PY+40,width:138,height:34,rx:5},g);
    const t=S('text',{class:'t t-c t-s',x:16+i*150+69,y:PY+63},g,'empty');
    return {g,t};
  });
  S('text',{class:'t t-m t-s',x:350,y:PY+28},svg,'threshold (worst score in pool)');
  const thrT=S('text',{class:'t t-l',x:350,y:PY+66},svg,'-∞');
  svg.setAttribute('viewBox','0 0 900 '+(PY+86+2));

  function simulate(){
    const pos=[0,0]; let pool=[]; const frames=[]; let doneCells=[]; let n=1;
    const thr=()=>pool.length>=K?Math.min(...pool.map(p=>p.s)):-Infinity;
    const snap=o=>frames.push(Object.assign({win:null,now:[],done:doneCells.map(c=>c.slice()),arr:null,pool:pool.map(p=>Object.assign({},p)),thr:thr(),mark:null,gap:null,msg:''},o));
    snap({msg:'Query: <code>love</code> weight 1.0 and <code>Qdrant</code> weight 2.0, top-'+K+'. We never score all ids at once. We score one window of ids at a time. (Here a window is '+BS+' ids. In Qdrant it is up to 10,000.)'});
    while(true){
      const heads=LISTS.map((l,i)=>pos[i]<l.items.length?l.items[pos[i]][0]:Infinity);
      const start=Math.min(...heads); if(start===Infinity)break;
      const end=Math.min(start+BS-1,NID), win=[start,end];
      snap({win,arr:new Array(end-start+1).fill(0),msg:'<b>Batch '+n+'.</b> The window starts at the smallest id under any cursor: <code>'+dn(start)+'</code>. It covers '+dn(start)+' to '+dn(end)+'. The score array has one slot per id of the window.'});
      const a=new Array(end-start+1).fill(0), now=[], parts={};
      LISTS.forEach((l,li)=>{while(pos[li]<l.items.length&&l.items[pos[li]][0]<=end){
        const [id,w]=l.items[pos[li]]; a[id-start]+=l.qw*w; now.push([li,pos[li]]);
        (parts[id]=parts[id]||[]).push(l.qw.toFixed(1)+' × '+w.toFixed(1)); pos[li]++;}});
      for(let j=0;j<a.length;j++)a[j]=Math.round(a[j]*100)/100;
      const desc=Object.keys(parts).map(id=>'<code>'+dn(id)+' = '+parts[id].join(' + ')+' = '+fmt1(a[id-start])+'</code>').join(', ');
      snap({win,now,arr:a,msg:'Each list adds the elements that fall in the window, into slot <code>id - start</code>: '+desc+'.'});
      now.forEach(c=>doneCells.push(c));
      const notes=[];
      a.forEach((s,j)=>{ if(s>0){const id=start+j, t0=thr();
        if(pool.length<K){pool.push({id,s});notes.push('<code>'+dn(id)+'</code> ('+fmt1(s)+') enters: the pool has room');}
        else if(s>t0){const w=pool.findIndex(p=>p.s===t0);const out=pool[w].id;pool[w]={id,s};notes.push('<code>'+dn(id)+'</code> ('+fmt1(s)+') beats '+fmt1(t0)+' and replaces '+dn(out));}
        else notes.push('<code>'+dn(id)+'</code> ('+fmt1(s)+') does not beat '+fmt1(t0)+': dropped');}});
      snap({win,arr:a,msg:'Now we read the array once. '+notes.join('; ')+'. Slots at 0 were touched by no list and are never returned.'});
      const heads2=LISTS.map((l,i)=>pos[i]<l.items.length?l.items[pos[i]][0]:Infinity);
      const nxt=Math.min(...heads2);
      if(nxt===Infinity){
        const top=pool.slice().sort((x,y)=>y.s-x.s).map(p=>dn(p.id)+' ('+fmt1(p.s)+')').join(' and ');
        snap({win,arr:a,msg:'No list has elements left. Top-'+K+': '+top+'.'});
      } else {
        const g=nxt>end+1?[end+1,nxt-1]:null;
        snap({win:null,gap:g,mark:nxt,msg:'Every cursor is now past '+dn(end)+'. <code>next_min_id</code> is the smallest id under any cursor: <code>'+dn(nxt)+'</code>. '+(g?'The ids between ('+dn(g[0])+' to '+dn(g[1])+') hold nothing, so they cost nothing.':'')});
      }
      n++;
    }
    return frames;
  }
  const frames=simulate();
  function render(f){
    cells.forEach((row,li)=>row.forEach((g,i)=>{
      const isNow=f.now.some(c=>c[0]===li&&c[1]===i), isDone=f.done.some(c=>c[0]===li&&c[1]===i);
      g.setAttribute('class','cell '+LISTS[li].cls+(isNow?' is-now':isDone?' is-done':''));
    }));
    for(let id=1;id<=NID;id++)arr[id].g.setAttribute('opacity',0);
    if(f.win){
      const [s,e]=f.win;
      band.setAttribute('x',colX(s)-4);band.setAttribute('width',(e-s)*GX+CW+8);band.setAttribute('class','band on');
      for(let id=s;id<=e;id++){const v=f.arr?f.arr[id-s]:0;arr[id].g.setAttribute('opacity',1);
        arr[id].t.textContent=v>0?fmt1(v):'0';arr[id].g.setAttribute('class','slot'+(v>0?' is-on':''));}
    } else band.setAttribute('class','band');
    if(f.gap){gap.setAttribute('x',colX(f.gap[0])-4);gap.setAttribute('width',(f.gap[1]-f.gap[0])*GX+CW+8);gap.setAttribute('class','gap on');}else gap.setAttribute('class','gap');
    if(f.mark){mark.setAttribute('x',colX(f.mark));mark.setAttribute('class','mark on');}else mark.setAttribute('class','mark');
    const sorted=f.pool.slice().sort((a,b)=>b.s-a.s);
    pslots.forEach((s,i)=>{const p=sorted[i];s.t.textContent=p?dn(p.id)+'  '+fmt1(p.s):'empty';s.g.setAttribute('class','slot'+(p?' is-on':''));});
    thrT.textContent=f.thr===-Infinity?'-∞':fmt1(f.thr);
    $('#status').innerHTML=f.msg;
  }
  player(frames,render,2800);

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
