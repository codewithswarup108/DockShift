const demo=[
 {id:'MH 14 • 2841',part:'Door panels',stock:150,rate:2,unload:24,transfer:6,eta:0},
 {id:'MH 12 • 7096',part:'Brake kits',stock:36,rate:2,unload:10,transfer:5,eta:0},
 {id:'MH 04 • 5312',part:'Steering racks',stock:34,rate:1,unload:14,transfer:7,eta:0}
]
function solve(rows,hold=0,bays=1){
 if(![1,2].includes(bays))throw Error('Select one or two bays.')
 if(!Array.isArray(rows)||rows.length<1||rows.length>8||!Number.isInteger(hold)||hold<0||hold>180)throw Error('Use 1–8 trucks and a hold of 0–180 minutes.')
 for(const key of ['id','part']){
 const names=rows.map(r=>String(r[key]??'').trim().toUpperCase())
 if(names.some(n=>!n||n.length>32)||new Set(names).size!==names.length)throw Error('Give each truck and line a unique name (1–32 characters).')
 }
 for(const r of rows)for(const k of ['stock','rate','unload','transfer','eta']){
 if(!Number.isInteger(r[k])||r[k]<(['rate','unload'].includes(k)?1:0)||r[k]>99999)throw Error('Use whole numbers up to 99999. Rate and unloading must be positive.')
 }
 function plan(order){
 // Each permutation fixes chronological start order. Identical bays allow
 // assigning the earliest free bay without delaying any later start.
 const free=Array(bays).fill(hold)
 let last=hold,total=0,peak=0
 const steps=order.map(i=>{
 const bay=free.indexOf(Math.min(...free))
 const r=rows[i],start=Math.max(last,free[bay],r.eta),end=start+r.unload,ready=end+r.transfer,cover=r.stock/r.rate,loss=Math.max(0,ready-cover)
 free[bay]=end;last=start
 total+=loss; peak=Math.max(peak,loss)
 return {...r,i,bay:bay+1,start,end,ready,cover,loss,shortfall:Math.max(0,ready*r.rate-r.stock)}
 })
 return {steps,total,peak,time:Math.max(...free)}
 }
 const indexes=rows.map((_,i)=>i).sort((a,b)=>rows[a].eta-rows[b].eta)
 const fifo=plan(indexes),first=[],order=[]
 let best=fifo,count=0
 function better(a,b){
 if(!b)return true
 if(Math.abs(a.total-b.total)>1e-8)return a.total<b.total
 if(a.peak!==b.peak)return a.peak<b.peak
 return a.time<b.time
 }
 function visit(mask){
 if(!mask){
 const p=plan(order);count++
 if(better(p,best))best=p
 if(better(p,first[order[0]]))first[order[0]]=p
 return
 }
 for(const i of indexes)if(mask&(1<<i)){order.push(i);visit(mask^(1<<i));order.pop()}
 }
 visit((1<<rows.length)-1)
 return {fifo,best,first,count}
}
if(typeof module!=='undefined')module.exports={solve,demo}

