let rows,plan,holdTime
const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),n=x=>+x.toFixed(2)
const colors=['#415776','#225ede','#078271','#7e51c2','#ac5311','#b63469','#00769d','#705849']
function reset(){rows=structuredClone(demo);holdTime=0;$('hold').value=0;render()}
function changeHold(){const h=$('hold');if(h.value===''||!h.checkValidity()){h.value=holdTime;return}holdTime=+h.value;render()}
function delayKit(){const r=rows.find(r=>r.part==='Brake kits');r.eta=r.eta===12?0:12;render()}
function render(){
 plan=solve(rows,holdTime)
 const {best,fifo,count}=plan,t=best.steps[0],scale=Math.max(fifo.time,best.time)
 const track=(label,p)=>'<div class=track>'+label+'<div class=lane>'+p.steps.map(s=>'<button onclick="inspect('+s.i+')" title="'+esc(s.part)+' • '+s.start+'–'+s.end+' min" style="background:'+colors[s.i]+';left:'+100*s.start/scale+'%;width:'+100*s.unload/scale+'%">'+esc(s.part)+'</button>').join('')+'</div></div>'
 $('impact').innerHTML='<div class=row><h2>Projected line stoppage</h2><span class=badge>'+count.toLocaleString()+' ORDERS CHECKED</span></div><div class=metrics><div><b>'+n(fifo.total)+'</b><span>Arrival order</span></div><div><b>'+n(best.total)+'</b><span>Recommended</span></div><div class=good><b>'+n(fifo.total-best.total)+'</b><span>Line-minutes saved</span></div></div>'+track('Arrival order',fifo)+track('DockShift',best)+'<div class=axis>'+[0,1,2,3,4].map(i=>'<span>'+n(scale*i/4)+(i===4?' min':'')+'</span>').join('')+'</div><div class=note>Bay occupancy · Grey gaps show waiting. Transfer continues off the bay.</div>'
 $('call').innerHTML='<small>01　/　'+(t.start?'START IN '+t.start+' MIN':'DISPATCH NOW')+'</small><h2>'+esc(t.part)+'</h2>'+esc(t.id)+'　·　'+t.unload+' min unload<p>Parts reach the line in '+t.ready+' min. Stock lasts '+n(t.cover)+' min. '+(best.total?'Escalate '+n(best.total)+' lost line-minutes. See reserve needs below.':'All lines stay supplied in this scenario.')+'</p>'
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
 show('<h2>What if '+esc(s.part)+' goes first?</h2><p>'+q.steps.map(t=>esc(t.part)).join(' → ')+'</p><p>Best possible with this choice · <b>'+n(q.total)+' lost line-minutes</b> ('+n(q.total-plan.best.total)+' more than recommended).</p>'+q.steps.map(t=>'<p><b>'+esc(t.part)+'</b><br>Available at '+t.ready+' min · stock lasts '+n(t.cover)+' min<br>'+n(t.loss)+' min stoppage</p>').join(''))
}
function ticket(){
 show('<small>DOCKSHIFT / BAY 01 · SIMULATION</small><h2>Unloading order</h2><p>Minutes from plan start · '+n(plan.best.total)+' projected lost line-minutes</p>'+plan.best.steps.map((s,i)=>'<p><b>'+(i+1)+'. '+esc(s.id)+' · '+esc(s.part)+'</b><br>Unload '+s.start+'–'+s.end+' min · Deliver by minute '+s.ready+(s.loss?'<br><strong class=bad>Escalate '+n(s.loss)+' min stoppage · request '+s.shortfall+' spare units before stockout</strong>':'')+'</p>').join('')+'<p>Supervisor sign-off __________________</p><button class=primary onclick="window.print()">Print / Save PDF</button> ')
}
function edit(i){
 const data=rows[i]||{id:'',part:'',stock:30,rate:1,unload:10,transfer:5,eta:0}
 const labels={id:'Truck ID',part:'Line / part',stock:'Stock on hand (units)',rate:'Consumption (units/min)',unload:'Unload (min)',transfer:'Transfer to line (min)',eta:'Arrival in minutes (0 if waiting)'}
 show('<h2>'+(i<0?'Add truck':'Edit truck')+'</h2><form id=entry>'+Object.keys(labels).map(k=>'<label>'+labels[k]+'<input required name="'+k+'" value="'+esc(data[k])+'" '+(typeof data[k]==='string'?'maxlength=32':'type=number max=99999 min='+(['rate','unload'].includes(k)?1:0))+'></label>').join('')+'<div id=error role=alert></div><div class=row><button class=primary>Save & recalculate</button>'+(i>=0&&rows.length>1?'<button type=button onclick="rows.splice('+i+',1);modal.close();render()">Remove truck</button>':'')+'</div></form><br>')
 $('entry').onsubmit=e=>{
 e.preventDefault()
 const next=rows.slice(),r={}
 for(const [k,v] of new FormData(e.target))r[k]=typeof data[k]==='number'?+v:v.trim()
 next[i<0?rows.length:i]=r
 try{solve(next,holdTime)}catch(err){$('error').textContent=err.message;return}
 rows=next;$('modal').close();render()
 }
}
reset()

