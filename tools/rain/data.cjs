/* From repository root: node tools/rain/data.cjs [--write]. No network required.
   --import <dir> is for the initial dated download only. See 原始资料/来源.md. */
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const root = path.resolve(__dirname, '../../99-信息图形设计项目/PROJECT-0001-雨落江城')
const dir = path.join(root, '02-数据集与逻辑定稿')
const terms = '立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split(' ')
const norm = file => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
const serial = rows => rows.map(row=>row.join(',')).join('\n')+'\n'
const seasons = [...'春夏秋冬']
function readSource(cache) {
  const starts = []
  for(let year=2016; year<=2026; year++){
    const source = norm(path.join(cache,'HKO'+year+'.txt'))
    const hits = [...source.matchAll(/^(\d+)年(\d+)月(\d+)日\s+\S+\s+星期\S[ \t]+(\S+)[ \t]*$/gm)]
    assert.equal(hits.length,24,'calendar '+year)
    for (const [,y,m,d,t] of hits) {
      const dt = [y,m.padStart(2,'0'),d.padStart(2,'0')].join('-')
      if (dt>='2016-02-04' && dt<='2026-02-04') starts.push([dt,t])
    }
  }
  const csv = norm(path.join(cache,'era5.csv'))
  const [meta,daily] = csv.trimEnd().split('\n\n')
  assert(meta.includes('31.25,118.25,9.0,28800,Asia/Shanghai,GMT+8'))
  assert(daily.startsWith('time,precipitation_sum (mm)\n'))
  fs.mkdirSync(path.join(dir,'原始资料'),{recursive:true})
  for(const [name,body] of Object.entries({'格点元数据':meta+'\n','ERA5逐日':daily+'\n','交节日':serial([['date','term_hko'],...starts])})) {
    fs.writeFileSync(path.join(dir,'原始资料',name+'.csv'),body,{flag:'wx'})
  }
}
function calculate() {
  const raw=name=>norm(path.join(dir,'原始资料',name+'.csv')).trimEnd().split('\n').slice(1).map(l=>l.split(','))
  assert.deepEqual(raw('格点元数据'),[['31.25','118.25','9.0','28800','Asia/Shanghai','GMT+8']])
  const daily=raw('ERA5逐日'), dates=raw('交节日')
  assert.equal(daily.length,3653)
  assert.equal(dates.length,241)
  const day = dt => Date.parse(dt+'T00:00:00Z')/86400000
  const tenth = s=>{assert.match(s,/^\d+\.\d0$/);return Math.round(Number(s)*10)}
  const simplify = str=>str.replace(/[驚蟄穀滿種處]/g, c=>'惊蛰谷满种处'['驚蟄穀滿種處'.indexOf(c)])
  dates.forEach(([dt,t],i)=>{assert.equal(simplify(t),terms[i%24]);assert(dt.endsWith(new Date(dt).toISOString().slice(0,10)))})
  const base=[['date','precip_mm','cycle','term_id','term','season','start','grid_id']]
  const blocks=[],years=[],summary=[],quarters=[]
  let pos=0
  for(let i=0;i<240;i++){
    const cycle=2016+Math.floor(i/24), id=i%24+1, term=terms[id-1], season=seasons[Math.floor((id-1)/6)]
    const start=dates[i][0], next=dates[i+1][0], n=day(next)-day(start)
    assert(n>=14&&n<=16)
    if(id===1)assert(start.startsWith(cycle+'-02-'))
    let total=0
    for(let k=0;k<n;k++){
      const [dt,s]=daily[pos++]
      assert.equal(dt,new Date((day(start)+k)*86400000).toISOString().slice(0,10))
      const q=tenth(s)
      total+=q
      base.push([dt,(q/10).toFixed(1),cycle,id,term,season,start,'WH01'])
    }
    blocks.push({cycle,id,term,season,start,next,n,total})
  }
  assert.equal(pos,daily.length)
  const sum=arr=>arr.reduce((s,b)=>s+b.total,0)
  const total=sum(blocks)
  assert.equal(total,daily.reduce((a,[,s])=>a+tenth(s),0))
  const round=(a,b)=>Math.floor((2*a+b)/(2*b))
  const mm=q=>(q/10).toFixed(1)
  const pct=q=>mm(round(q*1000,total))
  for(let y=2016;y<=2025;y++){
    const row=blocks.filter(b=>b.cycle===y)
    const peak=row.reduce((a,b)=>a.total>=b.total?a:b)
    assert.equal(row.filter(b=>b.total===peak.total).length,1)
    years.push({cycle:y,total:sum(row),peak})
  }
  for(const [i,t] of terms.entries()){
    const col=blocks.filter(b=>b.term===t)
    const sorted=col.map(b=>b.total).sort((a,b)=>a-b)
    const days=col.reduce((a,b)=>a+b.n,0)
    summary.push({id:i+1,t,season:col[0].season,days,sum:sum(col),avg:sum(col)/100,median:(sorted[4]+sorted[5])/20,
      min:sorted[0],max:sorted[9],perDay:sum(col)/10/days,peaks:years.filter(y=>y.peak.term===t).length})
  }
  for(const s of seasons){
    const row=blocks.filter(b=>b.season===s)
    quarters.push({s,sum:sum(row),pct:pct(sum(row))})
  }
  const tables={
    基础数据集:base,
    逐年节气:[['cycle','term_id','term','season','start','end_exclusive','days','total_mm'],...blocks.map(b=>[b.cycle,b.id,b.term,b.season,b.start,b.next,b.n,mm(b.total)])],
    派生统计表:[['term_id','term','season','cycles','days','sum_mm','mean_mm','median_mm','min_mm','max_mm','daily_mean_mm','peak_count'],
      ...summary.map(b=>[b.id,b.t,b.season,10,b.days,mm(b.sum),b.avg.toFixed(2),b.median.toFixed(2),mm(b.min),mm(b.max),b.perDay.toFixed(3),b.peaks])],
    年度统计:[['cycle','year_mm','peak_id','peak_term','peak_mm'],...years.map(y=>[y.cycle,mm(y.total),y.peak.id,y.peak.term,mm(y.peak.total)])],
    四季统计:[['season','sum_mm','mean_mm','share_pct'],...quarters.map(q=>[q.s,mm(q.sum),(q.sum/100).toFixed(2),q.pct])]
  }
  return {tables,summary,years,blocks,quarters,total,mm,round}
}
if(require.main===module){
  const [, ,mode,cache]=process.argv
  if(mode==='--import')readSource(cache)
  const model=calculate()
  for(const [file,rows] of Object.entries(model.tables)){
    const dest=path.join(dir,file+'.csv')
    if(mode==='--write'||mode==='--import')fs.writeFileSync(dest,serial(rows))
    assert.equal(norm(dest),serial(rows))
    console.log(file,rows.length-1)
    if(rows.length<=25)console.log(serial(rows))
  }
  console.log('Grand total (0.1 mm)',model.total)
}
module.exports={root,dir,terms,seasons,calculate,serial}
