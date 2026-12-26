/* Validate all derived tables on import. --write explicitly refreshes them. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {calculate,dir,serial,terms,seasons}=require('./data.cjs')
const {tables,summary,blocks,years,total,quarters,mm,round}=calculate()
const output=path.join(dir,'核对资料')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').trimEnd().replace(/\r\n/g,'\n')
const save=(name,rows)=>{
 const dest=path.join(output,name+'.csv')
 const content=serial(rows)
 if(require.main===module&&process.argv.includes('--write'))fs.writeFileSync(dest,'\uFEFF'+content)
 else assert.equal(read(dest),content.trimEnd(),name)
}
const pct=(a,b)=>mm(round(a*1000,b))
const fmt=q=>Number(q).toFixed(2)
const daily=tables.基础数据集.slice(1).map(([date,m,y,i,t,s])=>({date,q:Math.round(+m*10),y,i,t,s}))
assert.equal(new Set(daily.map(d=>d.date)).size,3653)
const sum=a=>a.reduce((n,r)=>n+r.q,0)
const largest=a=>a.reduce((a,b)=>a.q>b.q?a:b)
const bins=[0,10,100,250,500],binNames=['不足1','1至不足10','10至不足25','25至不足50','50及以上']
const bin=d=>bins.findLastIndex(b=>b<=d.q)
function stats(a) {
  const wet=a.filter(d=>d.q>=10), groups=bins.map((_,i)=>a.filter(d=>bin(d)===i))
  const n=a.length,q=sum(a),w=wet.length,freq=pct(w,n),intensity=w?fmt(round(sum(wet)*10,w)/100):''
  const top=largest(a),maxDates=a.filter(x=>x.q===top.q).map(d=>d.date).join(' / ')
  assert.equal(groups.flat().length,n)
  assert.equal(sum(groups.flat()),q)
  let run=0,long=0,stop
  for (const d of a) {
    run=d.q>=10?run+1:0
    if(run>long){long=run;stop=d.date}
  }
  return {a,wet,n,w,q,freq,intensity,top,maxDates,groups,long,stop,vals:[n,mm(q),w,freq,mm(sum(wet)),intensity,mm(top.q),maxDates,...groups.map(b=>b.length)]}
}
const fields=['样本天数','累计降水量_mm','湿日数','湿日率_pct','湿日累计_mm','湿日平均_mm','最高单日_mm','最高日期',...binNames.map(n=>n+'毫米_天数')]
const all=stats(daily),byYear=years.map(y=>stats(daily.filter(d=>d.y===y.cycle))),bySeason=seasons.map(s=>stats(daily.filter(d=>d.s===s))),byTerm=terms.map(t=>stats(daily.filter(d=>d.t===t))),byBlock=blocks.map(b=>stats(daily.filter(d=>d.i===b.id&&d.y===b.cycle)))
for(const [aa,bb] of [[byYear,years],[byBlock,blocks],[byTerm,summary],[bySeason,quarters]]) {
 assert.equal(sum(aa),total);assert.equal(aa.reduce((s,x)=>s+x.w,0),all.w)
 aa.forEach((r,i)=>assert.equal(r.q,bb[i].total??bb[i].sum))
}
const study=stats(daily.filter(r=>r.y===2020&&r.i>=9&&r.i<=11))
const concentration=stats(daily.filter(x=>x.q>=250))
const rolling=daily.slice(4).map((d,i)=>({first:daily[i].date,last:d.date,q:sum(daily.slice(i,i+5))}))
const max5=largest(rolling)
// Report tables 1 and 3 are independent of the ERA5 aggregates.
const govdata=read(path.join(output,'07-芜湖市水务局2024年行政分区.csv')).split('\n').slice(1).map(row=>row.split(','))
const city=govdata.at(-1),districts=govdata.slice(0,-1)
assert.equal(govdata.length,8)
for (const a of govdata){
 assert.equal(a.length,17);assert.equal(a.slice(5).reduce((n,x)=>n+Math.round(x*10),0),Math.round(+a[1]*10))
 assert.equal(+a[10],Math.max(...a.slice(5).map(Number)))
}
save('01-逐日降水',[['北京时间','日降水_mm','立春年','节气','季节','是否湿日','日量分组_mm'],...daily.map(d=>[d.date,mm(d.q),d.y,d.t,d.s,d.q>=10?1:0,binNames[bin(d)]])])
save('02-逐段统计',[['立春年','节气','首日','末日_含',...fields],...byBlock.map((b,i)=>[blocks[i].cycle,blocks[i].term,b.a[0].date,b.a.at(-1).date,...b.vals])])
save('03-二十四节气',[['节气','十年段均_mm','段中位数_mm','年内居首次数',...fields],...byTerm.map((b,i)=>[terms[i],fmt(summary[i].avg),fmt(summary[i].median),summary[i].peaks,...b.vals])])
save('04-四季',[['季节','每周期平均_mm','每周期平均湿日数','降水占比_pct',...fields],...bySeason.map((b,i)=>[seasons[i],fmt(b.q/100),mm(b.w),quarters[i].pct,...b.vals])])
save('05-立春周期',[['立春年','首日','末日_含','最高节气段','最高段雨量_mm','最长连续湿日数',...fields],...byYear.map((b,i)=>[years[i].cycle,b.a[0].date,b.a.at(-1).date,years[i].peak.term,mm(years[i].peak.total),b.long,...b.vals])])
save('06-十年分布',[['日降水_mm','天数','天数占比_pct','降水量_mm','降水量占比_pct'],...all.groups.map((a,i)=>[binNames[i],a.length,pct(a.length,all.n),mm(sum(a)),pct(sum(a),total)])])
save('08-连续五日降水量',[['首日','末日_含','累计_mm'],...rolling.map(d=>[d.first,d.last,mm(d.q)])])
if(require.main===module){
 console.log('241 边界、240 段、3653 个独立日期。公报 8 行月量与年量相符。')
 console.log({all:all.vals,study:study.vals,max5,concentration:concentration.vals,share:pct(concentration.q,total),days:pct(concentration.n,all.n),long:all.long,stop:all.stop})
}
module.exports={byBlock,byTerm,bySeason,byYear,all,study,concentration,max5,city,districts,bin,pct,sum,fmt,binNames}
