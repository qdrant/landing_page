/*
 * plain-search island, converted from the research diagram of the same name.
 */

export function mount(node) {
  node.classList.add('sp-ps');
  node.innerHTML = `<div class="qi-fig">
  <div class="qi-controls">
    <div class="qi-group">
      <button class="qi-chip" id="play" type="button" aria-pressed="false"><span>Play</span></button>
      <button class="qi-chip" id="step" type="button">Step</button>
      <button class="qi-chip" id="reset" type="button">Reset</button>
    </div>
    <span class="qi-hint" id="hint"></span>
  </div>

  <svg class="qi-svg" id="svg" viewBox="0 0 900 372" role="img" aria-label="Plain search: for each point that survives the filter, ask every posting list whether it holds that id, then score."></svg>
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


  const LISTS=[
    {name:'love',  qw:1.0, cls:'c-love', lbl:'lbl-love', items:[[2,.3],[5,1.2],[9,.2],[11,.4],[12,.1]]},
    {name:'Qdrant',qw:2.0, cls:'c-qdr',  lbl:'lbl-qdr',  items:[[5,3.9],[7,2.5],[11,3.0]]}
  ];
  const FILTER=[3,5,9,11];
  const NID=12, CW=50, GX=56, X0=200, CH=44, ROW0=104, ROWGAP=62;
  const colX=id=>X0+(id-1)*GX, dn=id=>'d'+id;
  function fmt1(x){return (Math.round(x*10)/10).toFixed(1);}
  const svg=$('#svg');
  const PY=ROW0+2*ROWGAP+14;
  S('rect',{class:'qi-frame',x:.5,y:.5,width:899,height:PY-8,rx:8},svg);
  S('text',{class:'t t-m t-s',x:16,y:30},svg,'record id');
  for(let id=1;id<=NID;id++)S('text',{class:'t t-m t-s t-c',x:colX(id)+CW/2,y:30},svg,dn(id));
  S('text',{class:'t t-b t-s',x:16,y:70},svg,'filter keeps');
  const chips=FILTER.map(id=>{
    const g=S('g',{class:'cell c-we'},svg);
    S('rect',{class:'base',x:colX(id),y:46,width:CW,height:34,rx:5},g);
    S('rect',{class:'tint',x:colX(id),y:46,width:CW,height:34,rx:5},g);
    S('text',{class:'t t-c t-s',x:colX(id)+CW/2,y:68},g,dn(id));
    return g;
  });
  const band=S('rect',{class:'band',x:0,y:40,width:CW+8,height:ROW0+ROWGAP+CH+8-40,rx:6},svg);
  const cells=LISTS.map((l,li)=>{
    const y=ROW0+li*ROWGAP;
    S('text',{class:'t t-b t-l '+l.lbl,x:16,y:y+22},svg,l.name);
    S('text',{class:'t t-m t-s',x:16,y:y+44},svg,'query weight '+l.qw.toFixed(1));
    return l.items.map(it=>{
      const g=S('g',{class:'cell '+l.cls},svg);
      S('rect',{class:'base',x:colX(it[0]),y,width:CW,height:CH,rx:5},g);
      S('rect',{class:'tint',x:colX(it[0]),y,width:CW,height:CH,rx:5},g);
      S('text',{class:'t t-c',x:colX(it[0])+CW/2,y:y+28},g,it[1].toFixed(1));
      return g;
    });
  });
  S('rect',{class:'qi-frame',x:.5,y:PY+.5,width:899,height:96,rx:8},svg);
  S('text',{class:'t t-b',x:16,y:PY+28},svg,'Scored points');
  const slots=FILTER.map((id,i)=>{
    const g=S('g',{class:'slot'},svg);
    S('rect',{x:16+i*218,y:PY+40,width:206,height:42,rx:5},g);
    const t=S('text',{class:'t t-c t-s',x:16+i*218+103,y:PY+66},g,'');
    return {g,t};
  });
  svg.setAttribute('viewBox','0 0 900 '+(PY+96+2));

  function simulate(){
    const frames=[], res=[], doneCells=[];
    const mk=o=>frames.push(Object.assign({cur:-1,now:[],done:doneCells.map(c=>c.slice()),res:res.map(r=>Object.assign({},r)),msg:''},o));
    mk({msg:'The filter keeps only 4 points: <code>d3</code>, <code>d5</code>, <code>d9</code> and <code>d11</code>. That is few enough that plain search is cheaper than walking whole lists. For each kept point, in id order, we ask every list: do you hold this id?'});
    FILTER.forEach((id,k)=>{
      const found=[], parts=[]; let score=0;
      LISTS.forEach((l,li)=>l.items.forEach((it,i)=>{if(it[0]===id){found.push([li,i]);parts.push(l.qw.toFixed(1)+' × '+it[1].toFixed(1));score+=l.qw*it[1];}}));
      score=Math.round(score*100)/100;
      let msg;
      if(!found.length){res.push({id,s:null});msg='Ask both lists about <code>'+dn(id)+'</code>. Neither holds it, so it shares no term with the query. It is skipped.';}
      else{res.push({id,s:score});msg='Ask both lists about <code>'+dn(id)+'</code>. '+(found.length===2?'Both hold it':'Only <code>'+LISTS[found[0][0]].name+'</code> holds it')+'. Score: <code>'+parts.join(' + ')+' = '+fmt1(score)+'</code>.';}
      mk({cur:k,now:found,msg});
      found.forEach(c=>doneCells.push(c));
    });
    const ranked=res.filter(r=>r.s!==null).sort((a,b)=>b.s-a.s).map(r=>dn(r.id)+' ('+fmt1(r.s)+')').join(', ');
    mk({cur:FILTER.length,msg:'Done. Ranking: '+ranked+'. <code>d2</code>, <code>d7</code> and <code>d12</code> are in the lists but not in the filter, so they were never scored.'});
    return frames;
  }
  const frames=simulate();
  const inF=id=>FILTER.includes(id);
  function render(f){
    chips.forEach((g,i)=>g.setAttribute('class','cell c-we'+(i<f.cur?' is-done':i===f.cur?' is-now':'')));
    if(f.cur>=0&&f.cur<FILTER.length){band.setAttribute('x',colX(FILTER[f.cur])-4);band.setAttribute('class','band on');}else band.setAttribute('class','band');
    cells.forEach((row,li)=>row.forEach((g,i)=>{
      const id=LISTS[li].items[i][0];
      const isNow=f.now.some(c=>c[0]===li&&c[1]===i), isDone=f.done.some(c=>c[0]===li&&c[1]===i);
      g.setAttribute('class','cell '+LISTS[li].cls+(isNow?' is-now':isDone?' is-done':'')+(inF(id)?'':' is-dim'));
    }));
    slots.forEach((s,i)=>{
      const r=f.res[i];
      s.t.textContent=r?(r.s===null?dn(r.id)+'  no list holds it':dn(r.id)+'  '+fmt1(r.s)):'';
      s.g.setAttribute('class','slot'+(r&&r.s!==null?' is-on':''));
    });
    $('#status').innerHTML=f.msg;
  }
  player(frames,render,2600);

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
