let rows,plan,holdTime,bays=1,previous=null
const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),n=x=>+x.toFixed(2)
const colors=['#415776','#225ede','#078271','#7e51c2','#ac5311','#b63469','#00769d','#705849']
function reset(){bays=1;previous=null;rows=structuredClone(demo);holdTime=0;$('hold').value=0;render()}
function changeHold(){const h=$('hold');if(h.value===''||!h.checkValidity()){h.value=holdTime;return}holdTime=+h.value;render()}
function delayKit(){const r=rows.find(r=>r.part==='Brake kits');r.eta=r.eta===12?0:12;render()}
function render(){
 const single=solve(rows,holdTime),dual=solve(rows,holdTime,2)
 plan=bays===1?single:dual
 for(const [i,id] of ['one','two'].entries())$(id).setAttribute('aria-pressed',i+1===bays)
 recoveryPanel(single,dual)
 const {best,fifo,count}=plan,t=best.steps[0],scale=Math.max(fifo.time,best.time)
 const track=(label,p)=>Array.from({length:bays},(_,k)=>'<div class=track><span>'+label+(bays===2?' · B'+(k+1):'')+'</span><div class=lane>'+p.steps.filter(s=>s.bay===k+1).map(s=>'<button onclick="inspect('+s.i+')" title="'+esc(s.part)+' • '+s.start+'–'+s.end+' min" style="background:'+colors[s.i]+';left:'+100*s.start/scale+'%;width:'+100*s.unload/scale+'%">'+esc(s.part)+'</button>').join('')+'</div></div>').join('')
 $('impact').innerHTML='<div class=row><h2>Projected line stoppage</h2><span class=badge>'+count.toLocaleString()+' ORDERS CHECKED</span></div><div class=metrics><div><b>'+n(fifo.total)+'</b><span>Arrival order</span></div><div><b>'+n(best.total)+'</b><span>Recommended</span></div><div class=good><b>'+n(fifo.total-best.total)+'</b><span>Line-minutes saved</span></div></div>'+track(bays===2?'FIFO':'Arrival order',fifo)+track('DockShift',best)+'<div class=axis>'+[0,1,2,3,4].map(i=>'<span>'+n(scale*i/4)+(i===4?' min':'')+'</span>').join('')+'</div><div class=note>Bay occupancy · Grey gaps show waiting. Transfer continues off the bay.</div>'
 $('call').innerHTML='<small>BAY 1　/　'+(t.start?'START IN '+t.start+' MIN':'DISPATCH NOW')+'</small><h2>'+esc(t.part)+'</h2>'+esc(t.id)+'　·　'+t.unload+' min unload<p>Parts reach the line in '+t.ready+' min. Stock lasts '+n(t.cover)+' min. '+(best.total?'Escalate '+n(best.total)+' lost line-minutes. See reserve needs below.':'All lines stay supplied in this scenario.')+'</p>'
 const other=best.steps.find(s=>s.bay===2)
 if(other)$('call').innerHTML+='<hr><small>BAY 2　/　'+(other.start?'START IN '+other.start+' MIN':'DISPATCH NOW')+'</small><h2>'+esc(other.part)+'</h2>'+esc(other.id)+' · '+other.unload+' min unload'
 $('queueTitle').textContent='Gate queue · '+rows.length
 $('add').disabled=rows.length>=8
 const kit=rows.find(r=>r.part==='Brake kits')
 $('delay').hidden=!kit;$('delay').textContent=kit?.eta===12?'Bring brake kits back now':'Brake kits ETA 12 min'
 $('list').innerHTML=rows.map((r,i)=>{
 const s=best.steps.find(t=>t.i===i)
 return '<tr><td><span class=dot style="background:'+colors[i]+'"></span><b>'+esc(r.id)+'</b>'+(r.eta?' · ETA '+r.eta+'m':'')+'</td><td>'+esc(r.part)+'</td><td>'+r.stock+' ÷ '+r.rate+'</td><td>'+n(s.cover)+' min</td><td>'+r.unload+' + '+r.transfer+' min</td><td class='+(s.loss?'bad':'good')+'>'+s.ready+' min · '+(s.loss?n(s.loss)+' late · need '+s.shortfall+' spare units':'on time')+'</td><td><button onclick="edit('+i+')">Edit</button> <button onclick="inspect('+i+')">Why?</button></td></tr>'
 }).join('')
}
function show(html){$('modal').innerHTML=html+'<button onclick="modal.close()">Close</button>';$('modal').showModal()}
function inspect(i){
 const q=plan.first[i],s=q.steps[0]
 show('<h2>What if '+esc(s.part)+' goes first?</h2><p>'+q.steps.map(t=>'B'+t.bay+' @ '+t.start+'m · '+esc(t.part)).join(' → ')+'</p><p>Best possible with this choice · <b>'+n(q.total)+' lost line-minutes</b> ('+n(q.total-plan.best.total)+' more than recommended).</p>'+q.steps.map(t=>'<p><b>'+esc(t.part)+'</b><br>Available at '+t.ready+' min · stock lasts '+n(t.cover)+' min<br>'+n(t.loss)+' min stoppage</p>').join(''))
}
function ticket(){
 show('<small>DOCKSHIFT / '+bays+' BAY(S) · SIMULATION</small><h2>Unloading order</h2><p>Minutes from plan start · '+n(plan.best.total)+' projected lost line-minutes</p>'+plan.best.steps.map((s,i)=>'<p><b>'+(i+1)+'. '+esc(s.id)+' · '+esc(s.part)+'</b><br>Bay '+s.bay+' · Unload '+s.start+'–'+s.end+' min · Deliver by minute '+s.ready+(s.loss?'<br><strong class=bad>Escalate '+n(s.loss)+' min stoppage · request '+s.shortfall+' spare units before stockout</strong>':'')+'</p>').join('')+'<p>Supervisor sign-off __________________</p><button class=primary onclick="window.print()">Print / Save PDF</button> ')
}
function edit(i){
 const data=rows[i]||{id:'',part:'',stock:30,rate:1,unload:10,transfer:5,eta:0}
 const labels={id:'Truck ID',part:'Line / part',stock:'Stock on hand (units)',rate:'Consumption (units/min)',unload:'Unload (min)',transfer:'Transfer to line (min)',eta:'Arrival in minutes (0 if waiting)'}
 show('<h2>'+(i<0?'Add truck':'Edit truck')+'</h2><form id=entry>'+Object.keys(labels).map(k=>'<label>'+labels[k]+'<input required name="'+k+'" value="'+esc(data[k])+'" '+(typeof data[k]==='string'?'maxlength=32':'type=number max=99999 min='+(['rate','unload'].includes(k)?1:0))+'></label>').join('')+'<div id=error role=alert></div><div class=row><button class=primary>Save & recalculate</button>'+(i>=0&&rows.length>1?'<button type=button onclick="previous=null;rows.splice('+i+',1);modal.close();render()">Remove truck</button>':'')+'</div></form><br>')
 $('entry').onsubmit=e=>{
 e.preventDefault()
 const next=rows.slice(),r={}
 for(const [k,v] of new FormData(e.target))r[k]=typeof data[k]==='number'?+v:v.trim()
 next[i<0?rows.length:i]=r
 try{solve(next,holdTime,bays)}catch(err){$('error').textContent=err.message;return}
 previous=null;rows=next;$('modal').close();render()
 }
}

function selectBays(value){bays=value;render()}
function rush(){
 rows=structuredClone(demo).concat([
 {id:'MH 14 • 3091',part:'Wheel hubs',stock:64,rate:2,unload:16,transfer:5,eta:3},
 {id:'MH 12 • 0281',part:'Seat frames',stock:51,rate:1,unload:15,transfer:4,eta:6},
 {id:'MH 14 • 6725',part:'Axle shafts',stock:126,rate:3,unload:12,transfer:6,eta:9}
 ])
 previous=null;holdTime=0;$('hold').value=0;bays=1;render()
}
function recoveryPanel(single,dual){
 const a=n(single.best.total),b=n(dual.best.total)
 const risk=plan.best.steps.filter(s=>s.shortfall>0)
 const feasible=risk.every(s=>s.shortfall+s.stock<=99999)
 $('recovery').innerHTML=`<div class=row><div><small>CAPACITY COMPARISON · LOST LINE-MINUTES</small>
 <h2>1 bay · ${a}　→　2 bays · ${b}</h2></div>
 <strong class=good>${a>b?'Second bay saves '+n(a-b)+' line-minutes':'No further reduction from a second bay'}</strong></div>
 ${risk.length?`<div class="row need"><div><h2>Reserve stock needed</h2>
 ${risk.map(s=>'<div><b>'+esc(s.part)+'</b> · '+s.shortfall+' units '+(s.cover?'before minute '+n(s.cover):'now')+' to cover '+n(s.loss)+' min</div>').join('')}
 </div>${feasible?'<button class=primary onclick="applyReserve()">Simulate reserves</button>':'Stock exceeds demo limit'}</div>`:''}
 ${previous?'<div class="row confirm">Reserve stock added in simulation only.<button onclick="undoReserve()">Undo last allocation</button></div>':''}`
}
function applyReserve(){
 previous=structuredClone(rows)
 for(const s of plan.best.steps)rows[s.i].stock+=s.shortfall
 render()
}
function undoReserve(){
 previous.forEach((r,i)=>rows[i].stock=r.stock)
 previous=null;render()
}
function exportPlan(){
 const cells=[['Truck ID','Line','Bay','ETA min','Start min','End min','At line min','Stock','Units per min','Stockout min','Lost line min','Reserve units']]
 for(const s of plan.best.steps)cells.push([s.id,s.part,s.bay,s.eta,s.start,s.end,s.ready,s.stock,s.rate,n(s.cover),n(s.loss),s.shortfall])
 const quote=value=>{
 let str=String(value)
 if(/^\s*[=+@-]/.test(str))str="'"+str
 return '"'+str.replaceAll('"','""')+'"'
 }
 const csv=cells.map(row=>row.map(quote).join(',')).join('\r\n')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
 link.download='DockShift-'+bays+'bay-plan.csv'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
reset()


function watchDemo(time=0){
 const dialog=$('cinema'),video=$('movie')
 if(!dialog.open)dialog.showModal()
 video.currentTime=time
 video.play().catch(()=>{ /* Native play remains available. */ })
}
$('cinema').addEventListener('close',()=>$('movie').pause())

