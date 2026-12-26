/* Run with Node 22+. No browser or external packages needed for this audit. */
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict')
const {calculate,serial,dir,root}=require('./data.cjs')
const {folder}=require('./layout.cjs')
const read=(n,file)=>fs.readFileSync(path.join(folder(n),file),'utf8').replace(/\r\n/g,'\n')
const {tables,summary,years:cycles,total}=calculate()
for(const [key,rows] of Object.entries(tables))assert.equal(read(2,key+'.csv'),serial(rows),key)
assert.equal(total,134833)
assert.equal(summary[9].sum,21713)
assert.equal(summary[9].peaks,6)
assert.equal(summary[9].median,176.4)
assert.equal(Math.max(...summary.map(r=>r.avg)),217.13)
assert.equal(Math.max(...summary.map(r=>r.perDay)),summary[9].perDay)
assert.deepEqual(cycles.map(x=>x.peak.id),[10,13,10,9,10,10,6,10,10,9])
assert.deepEqual(tables.四季统计.slice(1).map(r=>r[3]),['20.2','48.9','20.7','10.3'])

const upper=read(6,'上卷-伞上节气.svg'),lower=read(6,'下卷-十年雨谱.svg')
const csv=n=>read(2,'核对资料/'+fs.readdirSync(path.join(dir,'核对资料')).find(s=>s.startsWith(n))).trim().split('\n').slice(1).map(s=>s.split(','))
const orig=read(2,'原始资料/ERA5逐日.csv').trim().split('\n').slice(1).map(s=>s.split(','))
const manifest=require('./marks.cjs')
assert.equal(read(2,'视觉标记.csv'),manifest)
const ids=svg=>[...svg.matchAll(/ id="((?:term|wet|thread|wave|valley|day|sun|rain5|month)-[^"]+)"/g)].map(m=>m[1]).sort()
for(const [v,svg] of [['上',upper],['下',lower]]){
 const expected=manifest.trim().split('\n').slice(1).map(s=>s.split(',')).filter(r=>r[0]===v).map(r=>r[1])
 assert.deepEqual(ids(svg),expected.sort())
 assert.equal(new Set(expected).size,expected.length)
 for(const label of ['钱佳蕊','3230608320','香港天文台','Open-Meteo','ERA5','CC BY 4.0'])assert(svg.includes(label),label)
}
for(const label of ['5.6','217.13','22.04','二十四节气视角下芜湖降水变化的信息可视化设计'])assert(upper.includes(label),label)
for(const label of ['41.9%','1,230','13,483.3','287.4','52.9%','1464.0','2024 年芜湖市水资源公报'])assert(lower.includes(label),label)
const rows=csv('01'),series=csv('02'),termlist=csv('03'),seasons=csv('04'),years=csv('05'),freq=csv('06'),regions=csv('07'),windows=csv('08')
const q=x=>Math.round(Number(x)*10),m=q=>(q/10).toFixed(1),sum=seq=>seq.reduce((a,r)=>a+q(r[1]),0),wet=seq=>seq.filter(r=>+r[1]>=1).length
const per=(x,n)=>m(Math.round(1000*x/n))
assert.deepEqual([rows.length,series.length,termlist.length,seasons.length,years.length,freq.length,regions.length,windows.length],[3653,240,24,4,10,5,8,3649])
assert.deepEqual(orig.map(x=>[x[0],+x[1]]),rows.map(x=>[x[0],+x[1]]))
const get=(svg,regex)=>new Map([...svg.matchAll(regex)].map(([,id,...values])=>[id,values.join('/')]))
const points=get(lower,/id="day-([^"]+)"[^>]+data-q="(\d+)"/g)
assert.equal(points.size,3653)
rows.forEach(([dt,v,,,,w])=>{
 assert.equal(points.get(dt),String(q(v)));assert.equal(+w,+(+v>=1))
})
const threads=get(upper,/id="thread-([^"]+)" data-mm="([^"]+)"/g),hills=get(lower,/id="valley-([^"]+)" data-q="([^"]+)"/g)
let pos=0
series.forEach(([y,t,b,e,n,v,w],i)=>{
 const seq=orig.slice(pos,pos+ +n);pos+=+n
 assert.equal(seq[0][0],b);assert.equal(seq.at(-1)[0],e);assert.equal(+w,wet(seq));assert.equal(q(v),sum(seq))
 const key=y+'-'+(i%24+1)
 assert.equal(threads.get(key),v);assert.equal(+hills.get(key),q(v))
 if(t==='夏至')assert(upper.includes('id="wave-'+y+'" data-mm="'+v+'"'))
})
assert.equal(pos,3653)
const ratios=get(upper,/id="wet-([^"]+)" data-count="(\d+)" data-days="(\d+)"/g)
for(const [i,[t,avg,,,n,v,w,p]] of termlist.entries()){
 const s=rows.filter(r=>r[3]===t)
 assert.equal(+n,s.length);assert.equal(q(v),sum(s));assert.equal(+w,wet(s));assert.equal(p,per(wet(s),s.length))
 assert.equal(ratios.get(String(i+1)),w+'/'+n)
 assert(upper.includes('id="term-'+(i+1)+'" data-mm="'+avg+'"'))
 assert.equal(+avg,sum(s)/100)
}
for(const [s,avg,w,p] of seasons){
 const a=rows.filter(r=>r[4]===s)
 assert.equal(+avg,sum(a)/100);assert.equal(q(w),wet(a));assert.equal(p,per(sum(a),sum(orig)))
 assert(upper.includes('季均 '+avg+' 毫米'));assert(upper.includes('湿日 '+w+' 天'))
}
for(const [y,,,name,peak,,,amount,w] of years){
 const r=rows.filter(u=>u[2]===y)
 assert.equal(sum(r),q(amount));assert.equal(wet(r),+w)
 const high=series.filter(u=>u[0]===y).sort((a,b)=>+b[5]-a[5])[0]
 assert.equal(name,high[1]);assert.equal(peak,high[5])
 assert(lower.includes('id="sun-'+y+'"'));assert(lower.includes('>'+peak+'</text>'))
}
const top=orig.filter(x=>+x[1]>=25)
assert.deepEqual([sum(orig),wet(orig),top.length,sum(top),per(sum(top),sum(orig)),per(top.length,orig.length)],[134833,1230,129,56433,'41.9','3.5'])
for(const [i,[b,e,v]] of windows.entries()){
 const sub=orig.slice(i,i+5);assert.equal(b,sub[0][0]);assert.equal(e,sub[4][0]);assert.equal(q(v),sum(sub))
}
const ranked=windows.sort((a,b)=>b[2]-a[2]);assert.deepEqual(ranked[0],['2020-07-02','2020-07-06','287.4']);assert(+ranked[1][2]<287.4)
assert.equal(per(1520,2874),'52.9')
const petals=get(lower,/id="month-([^"]+)" data-mm="([^"]+)"/g)
assert.equal(petals.size,84)
const district=regions.slice(0,-1).sort((a,b)=>+b[1]-a[1])
for(const [i,r] of [...district,regions.at(-1)].entries()){
 const months=r.slice(5)
 assert.equal(months.reduce((a,n)=>a+q(n),0),q(r[1]))
 assert.equal(Math.max(...months),+months[5])
 if(i<7)months.forEach((v,j)=>assert.equal(petals.get(i+'-'+(j+1)),v))
}
assert.equal(q(district[0][1])-q(district.at(-1)[1]),2925)
assert.equal(upper.includes('钱佳蕊   3230608320')&&lower.includes('钱佳蕊   3230608320'),true)

const {byBlock}=require('./statistics.cjs')
for(const [i,b] of byBlock.entries()){
 const year=2016+Math.floor(i/24), id=i%24+1
 const el=lower.match(new RegExp('<circle cx="([\\d.]+)" cy="([\\d.]+)"[^>]*id="valley-'+year+'-'+id+'"'))
 assert(el)
 assert.equal(+el[1],206+(id-.5)*50)
 assert(Math.abs(+el[2]-(668+108*Math.floor(i/24)-81*Math.sqrt(b.q/5033)))<.001)
}
for(const [i,b] of summary.entries()){
 assert(upper.includes('data-mm="'+b.avg.toFixed(2)+'" data-length="'+(.66*b.avg)+'"'))
}
assert.equal((upper.match(/class="peak"/g)||[]).length,10)
assert.equal(fs.readdirSync(folder(6)).length,4)
for(const [n,s] of [[3,'低保真线框稿'],[4,'风格试片'],[5,'初稿-v1'],[6,'上卷-伞上节气'],[6,'下卷-十年雨谱']]){
  const png=fs.readFileSync(path.join(folder(n),s+'.png'))
  assert.equal(png.toString('ascii',1,4),'PNG')
  if(n===6){
    assert.equal(png.readUInt32BE(16),3508)
    assert.equal(png.readUInt32BE(20),4961)
    const p=png.indexOf('pHYs')
    assert(p>0)
    assert.equal(Math.round(png.readUInt32BE(p+4)*.0254),300)
    assert.equal(Math.round(png.readUInt32BE(p+8)*.0254),300)
  }
}
const files=fs.readdirSync(root,{recursive:true})
assert(!files.some(s=>/(^|[\\/])README\.md$|\.pdf$/i.test(s)))
assert.equal(fs.readdirSync(root).length,8)
for (const f of files.filter(x=>x.endsWith('.csv'))) {
  const data=fs.readFileSync(path.join(root,f),'utf8').trim().split(/\r?\n/)
  const len=data[0].split(',').length
  for (const r of data)assert.equal(r.split(',').length,len,f)
}
console.log('OK · 3653 days, 241 boundaries, 240 intervals, 4290 linked marks, 2 posters 3508 x 4961 at 300 dpi.')
