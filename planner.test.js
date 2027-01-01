const {test}=require('node:test'),a=require('node:assert/strict'),{solve,demo}=require('./planner')
test('demonstration',()=>{
 const {best,fifo,count}=solve(demo)
 a.equal(count,6);a.equal(fifo.total,42);a.equal(best.total,0)
 a.deepEqual(best.steps.map(s=>s.i),[1,2,0])
})
test('delayed supply permits intentional idle time',()=>{
 const p=solve([demo[0],{...demo[1],eta:2}])
 a.equal(p.best.steps[0].start,2);a.equal(p.best.total,0)
})
test('hold and transfer cause unavoidable losses',()=>{
 a.equal(solve(demo,12).best.total,18)
 a.equal(solve([demo[1]],4).best.total,1)
})
test('all first choices bounded by optimum',()=>{
 const p=solve(demo)
 for(const q of p.first)a.ok(q.total>=p.best.total)
})
test('reject duplicate lines and invalid inputs',()=>{
 for(const rows of [[],[demo[0],demo[0]],[{...demo[0],rate:0}]])a.throws(()=>solve(rows))
})
test('supply disruption and exact reserve requirement',()=>{
 const rows=structuredClone(demo)
 rows[1].eta=12
 const {best}=solve(rows)
 a.equal(best.steps[0].i,2)
 a.equal(best.total,11)
 a.equal(best.steps[1].shortfall,22)
 rows[1].stock+=22
 a.equal(solve(rows).best.total,0)
})

test('dual bay optimizer agrees with independent partition search',()=>{
 const rows=[...demo,{...demo[0],id:'X',part:'X',eta:11,stock:27}]
 for(const hold of [0,10,21]){
 let minimum=Infinity
 for(let mask=1;mask<(1<<rows.length)-1;mask++){
 const left=rows.filter((_,i)=>mask&(1<<i))
 const right=rows.filter((_,i)=>!(mask&(1<<i)))
 minimum=Math.min(minimum,solve(left,hold).best.total+solve(right,hold).best.total)
 }
 const {best,first}=solve(rows,hold,2)
 a.equal(best.total,minimum)
 for(const p of first){
 const until=[0,hold,hold]
 p.steps.forEach(s=>{
 a.ok(s.start>=until[s.bay]&&s.start>=s.eta&&s.start>=p.steps[0].start)
 until[s.bay]=s.end
 })
 }
 }
})
test('capacity bounds and single truck with a second bay',()=>{
 a.throws(()=>solve(demo,0,3))
 a.equal(solve([demo[0]],0,2).best.time,24)
})

