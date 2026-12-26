const {serial,terms,calculate}=require('./data.cjs')
const {byBlock,byTerm,max5,all,districts}=require('./statistics.cjs')
const {years,blocks,summary,mm}=calculate()
// ID and original value can be joined to either SVG, without parsing coordinates.
const marks=[['volume','svg_id','source','period','label','value','unit']]
const add=(...row)=>marks.push(row)
for(const [j,t] of terms.entries()){
 const id=j+1
 add('上','term-'+id,'03','2016-2025',t,summary[j].avg.toFixed(2),'mm')
 add('上','wet-'+id,'03','2016-2025',t,byTerm[j].freq,'pct')
}
for(const [i,b] of blocks.entries()){
 const key=b.cycle+'-'+b.id
 add('上','thread-'+key,'02',b.cycle,b.term,mm(b.total),'mm')
 if(b.id===10)add('上','wave-'+b.cycle,'02',b.cycle,b.term,mm(b.total),'mm')
 add('下','valley-'+key,'02',b.cycle,b.term,mm(b.total),'mm')
 for(const d of byBlock[i].a)add('下','day-'+d.date,'01',d.date,d.t,mm(d.q),'mm')
}
for (const b of years)add('下','sun-'+b.cycle,'05',b.cycle,b.peak.term,mm(b.peak.total),'mm')
for(const d of all.a.filter(d=>d.date>=max5.first&&d.date<=max5.last))add('下','rain5-'+d.date,'01',d.date,d.t,mm(d.q),'mm')
for(const [i,r] of [...districts].sort((a,b)=>b[1]-a[1]).entries()){
 for(let m=1;m<=12;m++)add('下','month-'+i+'-'+m,'07','2024-'+String(m).padStart(2,'0'),r[0],r[m+4],'mm')
}
module.exports=serial(marks)
