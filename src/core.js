/* ===== CORE: utilities, state, workflow engine ===== */
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtT=ts=>new Date(ts).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const ACT={},FORM={},INPUT={},INIT=[],CLEAN=[],PAGES={},POST={};
const UI={};
const ICON={grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',folder:'M3 6h6l2 2h10v11H3z',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',users:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 11a3 3 0 100-6M21 20c0-2-1.5-4-4-4.6',flag:'M5 21V4h12l-2 4 2 4H5',check:'M4 12l5 5L20 6',book:'M4 4h7a3 3 0 013 3v13a3 3 0 00-3-3H4zM20 4h-6v13h6z',cube:'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',git:'M6 3v12M6 21a3 3 0 100-6 3 3 0 000 6zM18 9a3 3 0 100-6 3 3 0 000 6zM18 9c0 5-12 3-12 6',code:'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',flask:'M9 3h6M10 3v6L4 20h16L14 9V3',upload:'M12 16V4M7 9l5-5 5 5M4 20h16',alert:'M12 3l10 18H2zM12 10v5M12 18v.5',help:'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 115 0c0 2-2.5 2-2.5 4M12 17v.5',chat:'M4 5h16v11H9l-5 4z',mail:'M3 5h18v14H3zM3 6l9 7 9-7',file:'M6 3h8l4 4v14H6zM14 3v4h4',cal:'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4',chart:'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',award:'M12 14a6 6 0 100-12 6 6 0 000 12zM8 13l-2 8 6-3 6 3-2-8',bell:'M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4',search:'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5',settings:'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12a7 7 0 00-.1-1.4l2-1.5-2-3.5-2.3 1a7 7 0 00-2.4-1.4L14 3h-4l-.3 2.2a7 7 0 00-2.4 1.4l-2.3-1-2 3.5 2 1.5a7 7 0 000 2.8l-2 1.5 2 3.5 2.3-1a7 7 0 002.4 1.4L10 21h4l.3-2.2a7 7 0 002.4-1.4l2.3 1 2-3.5-2-1.5c.1-.5.1-.9.1-1.4z',building:'M4 21V6l8-3 8 3v15M9 21v-5h6v5M8 10h2M14 10h2M8 14h2M14 14h2',list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',play:'M6 4l14 8-14 8z',cpu:'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',target:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8z',trend:'M3 17l6-6 4 4 8-8M15 7h6v6',menu:'M4 6h16M4 12h16M4 18h16',x:'M6 6l12 12M18 6L6 18'};
const ico=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[n]||ICON.grid}"/></svg>`;
const badge=(t,c='')=>`<span class="badge ${c}">${esc(t)}</span>`;
const bar=(p,c='')=>`<div class="bar"><i class="${c}" style="width:${Math.max(0,Math.min(100,p))}%"></i></div>`;
const kpi=(l,v,s='',id='')=>`<div class="kpi"><div class="kl">${l}</div><div class="kv" ${id?`id="${id}"`:''}>${v}</div>${s?`<div class="ks">${s}</div>`:''}</div>`;
const note=(t,c='')=>`<div class="note ${c}">${t}</div>`;
const li=a=>`<ul class="ul">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const tbl=(h,rows,cls='')=>`<div class="tw"><table class="t ${cls}"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const tabBar=(g,items)=>{const cur=UI[g]||items[0][0];return `<div class="subtabs">${items.map(([k,l])=>`<button class="tab ${cur===k?'on':''}" data-act="tab" data-arg="${g}:${k}">${l}</button>`).join('')}</div>`};
const curTab=(g,items)=>UI[g]||items[0][0];
ACT.tab=a=>{const[g,k]=a.split(':');UI[g]=k;rerender()};
const accItem=(q,a,open)=>`<div class="acc ${open?'open':''}"><button data-act="acc">${q}</button><div>${a}</div></div>`;
ACT.acc=(a,el)=>el.parentElement.classList.toggle('open');
function toast(m,bad){const t=document.createElement('div');t.className='toast'+(bad?' bad':'');t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),3600)}
function modal(title,html){closeModal();const m=document.createElement('div');m.className='modalbg';m.id='modal';m.innerHTML=`<div class="modal" role="dialog" aria-label="${esc(title)}"><header><h3>${title}</h3><button class="x" data-act="mclose" aria-label="Close">×</button></header><div class="mb">${html}</div></div>`;m.addEventListener('mousedown',e=>{if(e.target===m)closeModal()});document.body.appendChild(m)}
function closeModal(){$('#modal')&&$('#modal').remove()}
ACT.mclose=closeModal;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
function copyText(t){const done=()=>toast('Copied to clipboard');const fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove();done()};try{navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(done,fb):fb()}catch(e){fb()}}
const LONG=(t,n=140)=>t.length>n?t.slice(0,n)+'…':t;
function prng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
/* ---------- charts ---------- */
function barChart(items,o={}){const w=o.w||520,h=o.h||220,max=o.max||Math.max(1,...items.map(i=>i.v))*1.15,pl=34,pb=44,n=items.length,bw=(w-pl-10)/n;
 let s=`<svg viewBox="0 0 ${w} ${h}" width="100%" role="img">`;for(let g=0;g<=4;g++){const y=10+(h-pb-10)*g/4;s+=`<line x1="${pl}" x2="${w}" y1="${y}" y2="${y}" stroke="#E4E9F0"/><text x="${pl-6}" y="${y+4}" font-size="10" text-anchor="end" fill="#6B7A8D">${Math.round(max*(1-g/4))}</text>`}
 items.forEach((it,i)=>{const bh=(h-pb-10)*it.v/max,x=pl+i*bw+bw*.18,y=h-pb-bh;s+=`<rect x="${x}" y="${y}" width="${bw*.64}" height="${bh}" rx="2" fill="${it.c||'#2563C9'}"><title>${esc(it.l)}: ${it.v}${o.u||''}</title></rect><text x="${x+bw*.32}" y="${y-4}" font-size="10" text-anchor="middle" fill="#27364A">${it.v}${o.u||''}</text><text x="${x+bw*.32}" y="${h-pb+14}" font-size="10" text-anchor="middle" fill="#586779">${esc(LONG(it.l,12))}</text>`});
 return s+'</svg>'}
function lineChart(series,labels,o={}){const w=o.w||560,h=o.h||220,pl=34,pb=28,max=o.max||Math.max(1,...series.flatMap(s=>s.d))*1.1,n=labels.length;
 let s=`<svg viewBox="0 0 ${w} ${h}" width="100%">`;for(let g=0;g<=4;g++){const y=10+(h-pb-10)*g/4;s+=`<line x1="${pl}" x2="${w-8}" y1="${y}" y2="${y}" stroke="#E4E9F0"/><text x="${pl-6}" y="${y+4}" font-size="10" text-anchor="end" fill="#6B7A8D">${Math.round(max*(1-g/4))}</text>`}
 labels.forEach((l,i)=>{if(n<14||i%Math.ceil(n/12)===0)s+=`<text x="${pl+(w-pl-8)*i/(n-1||1)}" y="${h-8}" font-size="10" text-anchor="middle" fill="#6B7A8D">${l}</text>`});
 series.forEach(se=>{const pts=se.d.map((v,i)=>[pl+(w-pl-8)*i/(n-1||1),10+(h-pb-10)*(1-v/max)]);s+=`<polyline fill="none" stroke="${se.c}" stroke-width="2.2" points="${pts.map(p=>p.join(',')).join(' ')}"/>`+pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${se.c}"><title>${esc(se.n)}: ${se.d[i]}</title></circle>`).join('')});
 if(series.length>1)s+=series.map((se,i)=>`<g transform="translate(${pl+i*130},${h-24})" style="display:none"></g>`).join('');return s+'</svg>'}
function donut(items,o={}){const r=o.r||60,c=2*Math.PI*r,tot=items.reduce((a,b)=>a+b.v,0)||1;let off=0,s=`<svg viewBox="0 0 ${r*2+20} ${r*2+20}" width="${o.size||170}">`;
 items.forEach(it=>{const l=c*it.v/tot;s+=`<circle cx="${r+10}" cy="${r+10}" r="${r}" fill="none" stroke="${it.c}" stroke-width="22" stroke-dasharray="${l} ${c-l}" stroke-dashoffset="${-off}" transform="rotate(-90 ${r+10} ${r+10})"><title>${esc(it.l)}: ${it.v}</title></circle>`;off+=l});
 return s+`<text x="${r+10}" y="${r+8}" text-anchor="middle" font-size="22" font-weight="700" fill="#0F1B2D">${o.center??tot}</text><text x="${r+10}" y="${r+26}" text-anchor="middle" font-size="10" fill="#586779">${o.cl||'total'}</text></svg>`}
const legend=items=>`<div class="col" style="gap:4px;font-size:.85rem">${items.map(i=>`<div class="row" style="gap:8px"><i style="width:10px;height:10px;background:${i.c};border-radius:2px"></i>${esc(i.l)} <b class="sp" style="text-align:right">${i.v}</b></div>`).join('')}</div>`;
function radar(labels,sets,o={}){const s=o.s||300,c=s/2,r=s/2-56,n=labels.length;const pt=(i,v)=>{const a=-Math.PI/2+2*Math.PI*i/n;return[c+Math.cos(a)*r*v/100,c+Math.sin(a)*r*v/100]};
 let g=`<svg viewBox="0 0 ${s} ${s}" width="100%" style="max-width:${s+40}px">`;[25,50,75,100].forEach(v=>g+=`<polygon points="${labels.map((_,i)=>pt(i,v).join(',')).join(' ')}" fill="none" stroke="#DCE2EA"/>`);
 labels.forEach((l,i)=>{const[x,y]=pt(i,100),[tx,ty]=pt(i,118);g+=`<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="#E4E9F0"/><text x="${tx}" y="${ty+3}" font-size="10" text-anchor="${tx<c-5?'end':tx>c+5?'start':'middle'}" fill="#33445A">${esc(l)}</text>`});
 sets.forEach(st=>{g+=`<polygon points="${st.d.map((v,i)=>pt(i,v).join(',')).join(' ')}" fill="${st.c}" fill-opacity=".18" stroke="${st.c}" stroke-width="2"/>`+st.d.map((v,i)=>{const[x,y]=pt(i,v);return `<circle cx="${x}" cy="${y}" r="3" fill="${st.c}"><title>${esc(labels[i])}: ${v}</title></circle>`}).join('')});return g+'</svg>'}
function spark(d,c='#0FB0C8',w=100,h=28){const mx=Math.max(...d,1),mn=Math.min(...d,0);return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline fill="none" stroke="${c}" stroke-width="1.6" points="${d.map((v,i)=>`${i*w/(d.length-1||1)},${h-3-(h-6)*(v-mn)/((mx-mn)||1)}`).join(' ')}"/></svg>`}
/* ---------- diagrams ---------- */
function flowDiagram(nodes,edges,o={}){const id=o.id||'dg',W=o.w||720,H=o.h||310;const N=Object.fromEntries(nodes.map(n=>[n[0],n]));const sel=UI['dg_'+id];
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" class="diagram"><defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8CA3BD"/></marker></defs>`;
 edges.forEach(([a,b,l])=>{const A=N[a],B=N[b];if(!A||!B)return;const on=sel&&(sel===a||sel===b);const dx=B[2]-A[2],dy=B[3]-A[3],hw=64,hh=20;let x1=A[2],y1=A[3],x2=B[2],y2=B[3];if(Math.abs(dx)>Math.abs(dy)*1.3){x1+=Math.sign(dx)*hw;x2-=Math.sign(dx)*hw}else{y1+=Math.sign(dy)*hh;y2-=Math.sign(dy)*hh;if(Math.abs(dx)>20){x1+=Math.sign(dx)*20;x2-=Math.sign(dx)*20}}
  s+=`<path class="edge ${on?'on':''}" d="M${x1} ${y1} L${x2} ${y2}"/>${l?`<text x="${(x1+x2)/2}" y="${(y1+y2)/2-4}" font-size="9" fill="#6B7A8D" text-anchor="middle">${esc(l)}</text>`:''}`});
 nodes.forEach(([k,lb,x,y])=>s+=`<g class="node ${sel===k?'on':''}" data-act="dnode" data-arg="${id}:${k}"><rect x="${x-64}" y="${y-20}" width="128" height="40" rx="4"/><text x="${x}" y="${y+4}" text-anchor="middle">${esc(lb)}</text></g>`);
 return s+'</svg>'}
ACT.dnode=a=>{const[g,k]=a.split(':');UI['dg_'+g]=k;const d=window.DG&&DG[g];if(d)d(k);rerender()};
/* ---------- state ---------- */
const KEY='ancd_prototype_state_v2';
const ROLES={student:{label:'Student',name:'Aarav Menon',id:'S-0147',sub:'Year 3 batch · Team 3-04 · Navigation and Mapping'},tl:{label:'Team Leader',name:'Diya Nair',id:'S-0132',sub:'Leader, Team 3-04'},bl:{label:'Batch Leader',name:'Rohan Iyer',id:'S-0311',sub:'Leader, Year 3 batch'},mentor:{label:'Mentor',name:'ANCD Mentor',id:'M-01',sub:'Warehouse Intelligence project'},college:{label:'College Administrator',name:'Institutional Administrator',id:'C-01',sub:'Demonstration Institute of Engineering'},faculty:{label:'Faculty Coordinator',name:'Faculty Coordinator',id:'F-01',sub:'Computer Science department'},central:{label:'Central Administrator',name:'ANCD Central Administration',id:'A-01',sub:'Programme operations'}};
const RK=Object.keys(ROLES);
let S;
const STAT={assigned:['Assigned','b'],submitted:['Submitted','c'],objection:['Objection raised','r'],resubmitted:['Corrected version','a'],tl_approved:['Team leader approved','g'],bl_approved:['Batch leader approved','g'],integrated:['Integrated','g']};
function seed(){const t=Date.now();const mk=(id,ref,due,i)=>({id,ref,title:TASKMAP[ref].title,assignee:'S-0147',by:'mentor',status:'assigned',due,created:t-i*3600e3,subs:[],objs:[],hist:[{ts:t-i*3600e3,role:'mentor',action:'Assigned task',to:'assigned'}],wf:{1:true},pts:TASKMAP[ref].pts});
 const S0={v:2,seq:100,role:'student',day:12,settings:{showFee:true},tasks:[mk('T-1','ANCD-NV-003',18,26),mk('T-2','ANCD-NV-002',22,20),mk('T-3','ANCD-QA-003',25,10)],focus:'T-1',
 notifs:[{id:'n1',to:'student',text:'Mentor assigned you task ANCD-NV-003: Implement A* on the warehouse grid',ts:t-26*3600e3,read:false,link:'#/ws/student/tasks/T-1'},{id:'n2',to:'student',text:'Mentor assigned you task ANCD-NV-002: Dynamic obstacles with expiry',ts:t-20*3600e3,read:false,link:'#/ws/student/tasks/T-2'},{id:'n3',to:'student',text:'Mentor assigned you task ANCD-QA-003: Write the five collision test cases',ts:t-10*3600e3,read:false,link:'#/ws/student/tasks/T-3'}],
 acts:[{ts:t-26*3600e3,role:'mentor',text:'Assigned ANCD-NV-003 to Aarav Menon',task:'T-1'},{ts:t-20*3600e3,role:'mentor',text:'Assigned ANCD-NV-002 to Aarav Menon',task:'T-2'},{ts:t-10*3600e3,role:'mentor',text:'Assigned ANCD-QA-003 to Aarav Menon',task:'T-3'}],
 msgs:[{id:'m1',ts:t-30*3600e3,from:'tl',conv:'ch:team',text:'Welcome to Team 3-04. Please read the architecture overview before starting your first task.'},{id:'m2',ts:t-29*3600e3,from:'mentor',conv:'ch:project',text:'Project channel is open. Module guides are in Engineering Guides; ask questions in the relevant department channel.'},{id:'m3',ts:t-28*3600e3,from:'bl',conv:'ch:batch',text:'Year 3 batch: weekly integration review is on Friday of each week (programme days 7, 14, 21…).'}],
 mails:[{id:'ml1',ts:t-40*3600e3,from:'mentor',to:['student'],subject:'Welcome to the Warehouse Intelligence project',body:'Welcome. Your first tasks are assigned. Read the module guide first, use the AI instruction as a starting point, and make sure you can explain everything you submit.',read:{}},{id:'ml2',ts:t-36*3600e3,from:'bl',to:['tl'],subject:'Weekly integration checklist',body:'Please make sure all approved work for this week carries test evidence before it comes to me.',read:{}}],
 tickets:[{id:'tk1',ts:t-60*3600e3,from:'student',subject:'Which heuristic is admissible on a 4-connected grid?',body:'I am unsure whether Euclidean distance is acceptable for A* here.',status:'closed',reply:'Manhattan distance is admissible for 4-neighbour movement. Euclidean also never overestimates, but it is less informative. See module M06.',by:'faculty'}],
 events:[{id:'e1',day:14,title:'Weekly integration review',who:'Year 3 batch',by:'bl'},{id:'e2',day:20,title:'Individual development checkpoint',who:'All teams',by:'mentor'},{id:'e3',day:30,title:'Team integration review',who:'All teams',by:'mentor'}],
 resources:[{id:'r1',title:'Warehouse architecture overview',by:'mentor',ts:t-70*3600e3,note:'Departments, modules and data flow (see Technical Documentation).',link:'#/docs'},{id:'r2',title:'Collision test case table',by:'faculty',ts:t-50*3600e3,note:'Five categories used by the Testing Laboratory.',link:'#/lab'}],
 reads:{},contacts:[],institutions:[],allocations:[],teamsFormed:[],importRows:null,
 repo:{files:{'README.md':'# Warehouse Intelligence — local demonstration repository\nThis repository exists only in your browser. It is not connected to GitHub.\n','map/grid.js':'// GridMap: bounds-checked walkability queries\nclass GridMap{\n  constructor(w,h){this.w=w;this.h=h;this.blocked=new Set()}\n  inBounds(x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<this.w&&y<this.h}\n  isWalkable(x,y){return this.inBounds(x,y)&&!this.blocked.has(x+","+y)}\n}\n','planner/astar.js':'// TODO(student): implement A* (task ANCD-NV-003)\nfunction plan(map,start,goal){\n  // return {status:"ok"|"unreachable", path:[{x,y}], cost}\n}\n','tests/collision.test.js':'// Collision tests are run in the Testing Laboratory\n'},commits:[{id:'a1f09c2',msg:'Initial repository layout',by:'mentor',ts:t-90*3600e3,files:['README.md','map/grid.js','planner/astar.js']},{id:'b72e4d8',msg:'Add GridMap bounds checks',by:'tl',ts:t-60*3600e3,files:['map/grid.js']}],prs:[]},
 drafts:{},notes:{}};
 return S0}
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}if(!S||S.v!==2)S=seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function resetDemo(){S=seed();save();toast('Demonstration reset to its starting state');location.hash='#/how';rerender()}
ACT.reset=()=>{if(confirm('Reset all demonstration data (tasks, messages, mail, submissions)?'))resetDemo()};
const nid=p=>p+(++S.seq);
function notify(to,text,link){(Array.isArray(to)?to:[to]).forEach(r=>S.notifs.unshift({id:nid('n'),to:r,text,ts:Date.now(),read:false,link:link||''}))}
function act(role,text,task){S.acts.unshift({ts:Date.now(),role,text,task})}
const task=id=>S.tasks.find(t=>t.id===id);
const mark=(t,n)=>{if(t&&!t.wf[n]){t.wf[n]=true;save()}};
const unreadN=r=>S.notifs.filter(n=>n.to===r&&!n.read).length;
/* ---------- workflow engine ---------- */
const FLOW={
 submit:{role:'student',from:{assigned:'submitted',objection:'resubmitted'},label:'Submit'},
 objection:{role:'tl',from:{submitted:'objection',resubmitted:'objection'},label:'Raise objection'},
 tlApprove:{role:'tl',from:{submitted:'tl_approved',resubmitted:'tl_approved'},label:'Approve contribution'},
 blApprove:{role:'bl',from:{tl_approved:'bl_approved'},label:'Approve integration review'},
 blReturn:{role:'bl',from:{tl_approved:'objection'},label:'Return for revision'},
 mApprove:{role:'mentor',from:{bl_approved:'integrated'},label:'Approve and integrate'},
 mReturn:{role:'mentor',from:{bl_approved:'objection'},label:'Return for revision'}
};
function check(t,action,role){const f=FLOW[action];if(!t)return{ok:false,msg:'Task not found'};if(!f)return{ok:false,msg:'Unknown action'};if(f.role!==role)return{ok:false,msg:`Only the ${ROLES[f.role].label} can perform “${f.label}”.`};if(!f.from[t.status])return{ok:false,msg:`“${f.label}” is not valid while the task is “${STAT[t.status][0]}”.`};return{ok:true}}
function perform(taskId,action,role,p={}){const t=task(taskId),c=check(t,action,role);if(!c.ok){toast(c.msg,true);return false}
 const from=t.status,to=FLOW[action].from[from],me=ROLES[role].name;const stud=ROLES.student.name;
 if(action==='submit'){if(!t.wf[3]||!t.wf[4]){toast('Open the engineering guide and read the technical requirements before submitting (workflow steps 3–4).',true);return false}
  if((p.text||'').trim().length<30){toast('Enter at least 30 characters of source code or technical explanation.',true);return false}
  if((p.expl||'').trim().length<30){toast('Add your own understanding statement (at least 30 characters).',true);return false}
  const v=t.subs.length+1;t.subs.push({v,text:p.text.trim(),expl:p.expl.trim(),commit:p.commit||'',ts:Date.now(),by:'student',state:'under review'});
  if(v===1){mark(t,6)}else{mark(t,12)}
  notify('tl',`${stud} submitted ${t.ref} version ${v}`,'#/ws/tl/queue');t.objs.forEach(o=>{if(!o.resolved)o.resolved=true})}
 if(action==='objection'){if((p.text||'').trim().length<10){toast('Describe the technical objection (at least 10 characters).',true);return false}
  const cur=t.subs[t.subs.length-1];t.objs.push({id:nid('o'),by:role,kind:p.kind||'Technical objection',sev:p.sev||'Major',text:p.text.trim(),ts:Date.now(),sub:cur.v,resolved:false});cur.state='objection raised';mark(t,9);
  notify('student',`${me} raised a ${(p.kind||'technical objection').toLowerCase()} on ${t.ref} (v${cur.v})`,'#/ws/student/reviews/'+t.id)}
 if(action==='blReturn'||action==='mReturn'){if((p.text||'').trim().length<10){toast('Explain what must be revised (at least 10 characters).',true);return false}
  const cur=t.subs[t.subs.length-1];t.objs.push({id:nid('o'),by:role,kind:'Return for revision',sev:'Major',text:p.text.trim(),ts:Date.now(),sub:cur.v,resolved:false});cur.state='returned';
  notify(['student','tl'],`${me} returned ${t.ref} for revision`,'#/ws/student/reviews/'+t.id)}
 if(action==='tlApprove'){t.subs[t.subs.length-1].state='team leader approved';mark(t,13);mark(t,14);notify(['bl','student'],`${t.ref} approved by team leader`,'#/ws/bl/queue')}
 if(action==='blApprove'){t.subs[t.subs.length-1].state='batch leader approved';mark(t,15);mark(t,16);notify(['mentor','student'],`${t.ref} passed batch integration review`,'#/ws/mentor/review')}
 if(action==='mApprove'){t.subs[t.subs.length-1].state='integrated';mark(t,17);mark(t,18);mark(t,19);mark(t,20);notify(['student','tl','bl','college'],`${t.ref} approved by mentor and recorded as integrated (simulated)`,'#/ws/college/overview');t.integratedAt=Date.now()}
 t.status=to;t.hist.push({ts:Date.now(),role,action:FLOW[action].label,from,to,note:p.text||''});act(role,`${FLOW[action].label}: ${t.ref}`,t.id);save();
 toast(`${FLOW[action].label} — ${t.ref} is now “${STAT[to][0]}”`);return true}
function stats(){const done=S.tasks.filter(t=>t.status==='integrated'),n=done.length;const base=[62,55,48,40,35,44,38,41,30,24];const dp=DEPTS.map((d,i)=>{const live=done.filter(t=>TASKMAP[t.ref].dept===d.id).length;return Math.min(100,base[i]+live*4)});
 const pts=120+done.reduce((a,t)=>a+t.pts,0);const dims=[72,70,68,75,66,58,64,80].map((v,i)=>Math.min(98,v+n*[3,3,2,1,2,2,2,1][i]));
 return{live:n,contrib:25+n,progress:Math.round((25+n)/60*1000)/10,dp,pts,dims,pend:S.tasks.filter(t=>['submitted','resubmitted','tl_approved','bl_approved'].includes(t.status)).length,objOpen:S.tasks.reduce((a,t)=>a+t.objs.filter(o=>!o.resolved).length,0)}}
/* ---------- messaging ---------- */
const CONV={'ch:team':{n:'#team-3-04',m:['student','tl','mentor','faculty']},'ch:batch':{n:'#batch-year-3',m:['student','tl','bl','mentor']},'ch:project':{n:'#project-warehouse',m:['student','tl','bl','mentor','faculty','college','central']},'ch:dept':{n:'#dept-navigation-mapping',m:['student','tl','bl','mentor','faculty']}};
const dmId=(a,b)=>'dm:'+[a,b].sort().join('|');
function convsFor(r){const l=Object.keys(CONV).filter(k=>CONV[k].m.includes(r)).map(k=>({id:k,name:CONV[k].n,ch:true}));RK.filter(x=>x!==r).forEach(x=>l.push({id:dmId(r,x),name:ROLES[x].name+' · '+ROLES[x].label,ch:false}));return l}
const convMsgs=c=>S.msgs.filter(m=>m.conv===c);
function readUpTo(r,c){S.reads[r]=S.reads[r]||{};const ms=convMsgs(c);S.reads[r][c]=ms.length?ms[ms.length-1].ts:0}
const unreadConv=(r,c)=>convMsgs(c).filter(m=>m.from!==r&&m.ts>((S.reads[r]||{})[c]||0)).length;
const unreadMsgs=r=>convsFor(r).reduce((a,c)=>a+unreadConv(r,c.id),0);
const unreadMail=r=>S.mails.filter(m=>m.to.includes(r)&&!m.read[r]).length;
function sendMsg(from,conv,text,tk){text=(text||'').trim();if(!text){toast('Type a message first',true);return false}
 S.msgs.push({id:nid('m'),ts:Date.now(),from,conv,text,task:tk||''});readUpTo(from,conv);
 if(tk){const t=task(tk);if(t&&from==='student'&&conv===dmId('student','tl'))mark(t,11)}
 save();return true}
