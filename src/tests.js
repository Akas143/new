/* ===== TESTING LABORATORY: controlled collision-avoidance verification ===== */
/* Both algorithms below are built-in. No user-supplied code is ever executed. */
function algoNaive(robots,moves,map){
  // Deliberately INCORRECT: applies every move that looks inside the upper bounds.
  const res=robots.map(r=>({id:r.id,x:r.x,y:r.y}));
  moves.forEach(m=>{
    const r=res.find(o=>o.id===m.id);
    if(r&&m.to.x<map.w&&m.to.y<map.h){r.x=m.to.x;r.y=m.to.y}
  });
  return{pos:res,events:[]};
}
function algoSafe(robots,moves,map){
  // CORRECTED: validates input, then resolves cell, swap and occupancy conflicts to a fixpoint.
  const ev=[],cur=new Map(robots.map(r=>[r.id,{x:r.x,y:r.y}])),order=robots.map(r=>r.id),intent=new Map();
  const valid=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0&&p.x<map.w&&p.y<map.h;
  const blocked=p=>map.blocked.some(b=>b[0]===p.x&&b[1]===p.y);
  moves.forEach(m=>{
    const c=cur.get(m.id);if(!c)return;
    if(!valid(m.to)){ev.push(m.id+': invalid coordinates rejected');return}
    if(Math.abs(m.to.x-c.x)+Math.abs(m.to.y-c.y)>1){ev.push(m.id+': move longer than one cell rejected');return}
    if(blocked(m.to)){ev.push(m.id+': blocked cell rejected');return}
    if(m.to.x!==c.x||m.to.y!==c.y)intent.set(m.id,m.to);
  });
  let changed=true;
  while(changed){
    changed=false;
    for(const[id,to]of[...intent]){
      if(!intent.has(id))continue;
      for(const[id2,to2]of[...intent]){
        if(id2===id||!intent.has(id2))continue;
        const c1=cur.get(id),c2=cur.get(id2);
        if(to.x===to2.x&&to.y===to2.y&&order.indexOf(id2)<order.indexOf(id)){intent.delete(id);ev.push(id+': same-cell conflict, '+id2+' has priority');changed=true;break}
        if(to.x===c2.x&&to.y===c2.y&&to2.x===c1.x&&to2.y===c1.y){intent.delete(id);intent.delete(id2);ev.push(id+' and '+id2+': swap prevented');changed=true;break}
      }
      if(!intent.has(id))continue;
      for(const r of robots){
        const c=cur.get(r.id);
        if(r.id!==id&&c.x===to.x&&c.y===to.y&&!intent.has(r.id)){intent.delete(id);ev.push(id+': target occupied by stationary '+r.id);changed=true;break}
      }
    }
  }
  return{pos:robots.map(r=>{const t=intent.get(r.id)||cur.get(r.id);return{id:r.id,x:t.x,y:t.y}}),events:ev};
}
const LABMAP={w:6,h:6,blocked:[[2,2]]};
const R=(id,x,y)=>({id,x,y}),Mv=(id,x,y)=>({id,to:{x,y}});
const pstr=p=>p.map(r=>`${r.id}(${r.x},${r.y})`).join(' ');
function labInv(res,robots,moves,map){const seen={},dupes=[];res.pos.forEach(r=>{const k=r.x+','+r.y;if(seen[k])dupes.push(k);seen[k]=1});
 const swaps=[];res.pos.forEach(a=>res.pos.forEach(b=>{if(a.id<b.id){const a0=robots.find(r=>r.id===a.id),b0=robots.find(r=>r.id===b.id);if(a.x===b0.x&&a.y===b0.y&&b.x===a0.x&&b.y===a0.y&&(a0.x!==b0.x||a0.y!==b0.y))swaps.push(a.id+'↔'+b.id)}}));
 const inblk=res.pos.filter(r=>map.blocked.some(b=>b[0]===r.x&&b[1]===r.y)).map(r=>r.id);
 const bad=res.pos.filter(r=>!(Number.isInteger(r.x)&&Number.isInteger(r.y)&&r.x>=0&&r.y>=0&&r.x<map.w&&r.y<map.h)).map(r=>r.id);return{dupes,swaps,inblk,bad}}
const LABTESTS=[
 {id:'T1',name:'Two robots moving into the same cell',robots:[R('A',1,1),R('B',3,1)],moves:[Mv('A',2,1),Mv('B',2,1)],expect:'Exactly one robot enters (2,1); no shared cell',
  check(res,i,inp){const moved=res.pos.filter((r,k)=>r.x!==inp.robots[k].x||r.y!==inp.robots[k].y).length;return i.dupes.length?[false,'Robots share cell '+i.dupes.join(', ')+': a collision.']:moved===1?[true,'One robot proceeded, the other held; no shared cell.']:[false,moved+' robots moved; exactly one should.']}},
 {id:'T2',name:'Two robots swapping positions',robots:[R('A',1,1),R('B',2,1)],moves:[Mv('A',2,1),Mv('B',1,1)],expect:'Swap is prevented: both robots remain in place',
  check(res,i){return i.swaps.length?[false,'Robots passed through each other ('+i.swaps.join(', ')+') — an edge conflict.']:i.dupes.length?[false,'Shared cell '+i.dupes.join(', ')]:[true,'Swap prevented; positions unchanged.']}},
 {id:'T3',name:'Two robots moving into separate cells',robots:[R('A',1,1),R('B',4,1)],moves:[Mv('A',1,2),Mv('B',4,2)],expect:'Both robots reach their targets: A(1,2) B(4,2)',
  check(res){const ok=res.pos[0].x===1&&res.pos[0].y===2&&res.pos[1].x===4&&res.pos[1].y===2;return ok?[true,'Non-conflicting moves are all granted — safety does not block valid movement.']:[false,'A valid, non-conflicting move was refused or altered: '+pstr(res.pos)]}},
 {id:'T4',name:'Movement into a blocked cell',robots:[R('A',1,2)],moves:[Mv('A',2,2)],expect:'Move into blocked cell (2,2) is refused; A stays at (1,2)',
  check(res,i){return i.inblk.length?[false,'Robot '+i.inblk.join(', ')+' is inside a blocked cell (rack or obstacle).']:[true,'Blocked cell respected.']}},
 {id:'T5',name:'Invalid movement coordinates',robots:[R('A',1,1)],moves:[Mv('A',-1,1)],multi:[[-1,1],[1.5,1],[99,99],[NaN,0]],expect:'All four invalid targets rejected; A stays at (1,1)',
  check(res,i,inp,sub){const f=sub.filter(s=>!s.ok);return f.length?[false,'Accepted invalid target(s): '+f.map(s=>`(${s.t}) → ${s.pos}`).join('; ')]:[true,'All invalid targets rejected; position unchanged.']}},
 {id:'T6',name:'Follow-chain into a vacated cell (extra)',robots:[R('A',1,1),R('B',2,1)],moves:[Mv('A',2,1),Mv('B',3,1)],expect:'A follows B: both move to A(2,1) B(3,1)',
  check(res){const ok=res.pos[0].x===2&&res.pos[1].x===3;return ok?[true,'Safe follow allowed — leader moved, so the follower may enter its cell.']:[false,'Valid follow was refused: '+pstr(res.pos)]}},
 {id:'T7',name:'Chain blocked by a stationary robot (extra)',robots:[R('A',1,1),R('B',2,1),R('C',3,1)],moves:[Mv('A',2,1),Mv('B',3,1)],expect:'B cannot enter occupied (3,1), so A must also hold',
  check(res,i){return i.dupes.length?[false,'Shared cell '+i.dupes.join(', ')+': chain was not held back.']:[true,'Whole chain held when its leader is blocked.']}}
];
const clone=o=>JSON.parse(JSON.stringify(o));
function runLab(fn){return LABTESTS.map(t=>{const inp={robots:clone(t.robots),moves:clone(t.moves)};let res,sub=null,err='';
  try{if(t.multi){sub=t.multi.map(tg=>{const r=fn(clone(t.robots),[Mv('A',tg[0],tg[1])],LABMAP);const ok=r.pos[0].x===1&&r.pos[0].y===1;return{t:tg.map(v=>Number.isNaN(v)?'NaN':v).join(','),ok,pos:`(${r.pos[0].x},${r.pos[0].y})`}});res=fn(clone(t.robots),clone(t.moves),LABMAP)}else res=fn(clone(t.robots),clone(t.moves),LABMAP)}catch(e){err=String(e)}
  if(err)return{t,inp,actual:'Exception: '+err,pass:false,why:'Algorithm threw an error.'};
  const i=labInv(res,t.robots,t.moves,LABMAP),[pass,why]=t.check(res,i,inp,sub);
  return{t,inp,actual:t.multi?sub.map(s=>`(${s.t})→${s.pos}`).join(' · '):pstr(res.pos)+(res.events.length?'  ['+res.events.join('; ')+']':''),pass,why}})}
function labResultTable(name,rows){const p=rows.filter(r=>r.pass).length;return `<div class="card" style="margin-bottom:16px"><div class="row"><h4 style="margin:0">${name}</h4><span class="sp"></span>${badge(p+' / '+rows.length+' passed',p===rows.length?'g':'r')}</div>${tbl(['Test','Input','Expected','Actual','Result','Technical explanation'],rows.map(r=>`<tr><td><b>${r.t.id}</b> ${r.t.name}</td><td class="mono tiny">${esc(r.t.multi?'A(1,1) → '+r.t.multi.map(x=>'('+(Number.isNaN(x[0])?'NaN':x[0])+','+x[1]+')').join(' | '):'robots: '+pstr(r.inp.robots)+'<br>moves: '+r.inp.moves.map(m=>m.id+'→('+m.to.x+','+m.to.y+')').join(' ')).replace(/&lt;br&gt;/g,'<br>')}</td><td class="small">${r.t.expect}</td><td class="mono tiny">${esc(r.actual)}</td><td>${r.pass?badge('PASS','g'):badge('FAIL','r')}</td><td class="small">${esc(r.why)}</td></tr>`),'')}</div>`}
function labHTML(){const R0=UI.labres;let out='<div class="note">Press a Run button. Results are calculated by JavaScript at the moment you click — nothing is pre-recorded.</div>';
 if(R0){out=R0.map(([n,rows])=>labResultTable(n,rows)).join('');if(R0.length===2){const a=R0[0][1].filter(r=>r.pass).length,b=R0[1][1].filter(r=>r.pass).length;out=`<div class="grid g3" style="margin-bottom:16px">${kpi('Incorrect algorithm',a+' / '+LABTESTS.length+' passed')}${kpi('Corrected algorithm',b+' / '+LABTESTS.length+' passed')}${kpi('Defects exposed',LABTESTS.length-a,'by the test suite')}</div>`+out}}
 return `<div class="grid g2" style="gap:24px"><div><p class="lead" style="font-size:1rem">Test cases for the collision-avoidance module (M07/M19) run against two built-in algorithms: one deliberately incorrect and one corrected. The grid is ${LABMAP.w}×${LABMAP.h} with a blocked cell at (2,2).</p></div><div class="card"><div class="row">${PROTO}</div><div class="row" style="margin-top:12px"><button class="btn red sm" data-act="labrun" data-arg="naive">Run incorrect algorithm</button><button class="btn green sm" data-act="labrun" data-arg="safe">Run corrected algorithm</button><button class="btn sm" data-act="labrun" data-arg="both">Compare both</button><button class="btn sec2 sm" data-act="labrun" data-arg="clear">Clear</button></div></div></div><div style="height:14px"></div>${out}
 <div class="grid g2"><div><h4>Incorrect algorithm (source)</h4><pre class="code">${esc(algoNaive.toString())}</pre></div><div><h4>Corrected algorithm (source)</h4><pre class="code">${esc(algoSafe.toString())}</pre></div></div>
 <div class="card" style="margin-top:18px"><h4>Proposed production verification</h4><div class="grid g3"><div><b>1. Independent isolated testing</b><p class="small muted">Each submission would run in a separate, resource-limited sandbox against hidden and public test cases, so a student’s code can never affect the platform or other students.</p></div><div><b>2. Integration testing</b><p class="small muted">Modules that pass alone are combined in dependency order and checked against interface contracts and shared scenarios.</p></div><div><b>3. Technical review</b><p class="small muted">Team leader, batch leader and mentor review evidence, can raise objections and test the student’s understanding.</p></div></div>${note('This prototype executes only the two built-in algorithms above. It does not run arbitrary student code.','warn')}</div>`}
ACT.labrun=a=>{if(a==='clear')UI.labres=null;else if(a==='naive')UI.labres=[['Incorrect algorithm',runLab(algoNaive)]];else if(a==='safe')UI.labres=[['Corrected algorithm',runLab(algoSafe)]];else UI.labres=[['Incorrect algorithm',runLab(algoNaive)],['Corrected algorithm',runLab(algoSafe)]];rerender()};
PAGES.lab=()=>pageHead('Technical verification','Controlled collision-avoidance testing laboratory','Compare a deliberately incorrect algorithm with a corrected one using actual computed results.')+sec(labHTML());
