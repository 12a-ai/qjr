/* Run with Node 22+. No browser or external packages needed for this audit. */
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict')
const {calculate,serial,dir,root}=require('./data.cjs')
const {folder}=require('./layout.cjs')
const read=(n,file)=>fs.readFileSync(path.join(folder(n),file),'utf8').replace(/\r\n/g,'\n')
const {tables,blocks,summary,years,total}=calculate()
for(const [key,rows] of Object.entries(tables))assert.equal(read(2,key+'.csv'),serial(rows),key)
assert.equal(total,134833)
assert.equal(summary[9].sum,21713)
assert.equal(summary[9].peaks,6)
assert.equal(summary[9].median,176.4)
assert.equal(Math.max(...summary.map(r=>r.avg)),217.13)
assert.equal(Math.max(...summary.map(r=>r.perDay)),summary[9].perDay)
assert.deepEqual(years.map(x=>x.peak.id),[10,13,10,9,10,10,6,10,10,9])
assert.deepEqual(tables.四季统计.slice(1).map(r=>r[3]),['20.2','48.9','20.7','10.3'])
const svg=read(6,'雨落江城.svg')
const marks=read(2,'视觉标记.csv').trim().split('\n').slice(1).map(x=>x.split(','))
assert.equal(marks.length,274)
assert.equal((svg.match(/<rect [^>]* id="/g)||[]).length,274)
const keys=new Set()
const labels=[...svg.matchAll(/<text x="([^"]+)" y="([^"]+)"[^>]*>([^<]*)<\/text>/g)]
for(const [k,y,t,x,y0,w,h,c,peak] of marks){
  const key=[k,y,t].join('-')
  assert(!keys.has(key))
  keys.add(key)
  const elem='<rect x="'+x+'" y="'+y0+'" width="'+w+'" height="'+h+'" fill="'+c+'" id="'+key+'"/>'
  assert(svg.includes(elem),key)
  const block=blocks.find(r=>r.cycle===+y && r.id===+t)
  let value,baseline,expectedX,expectedY,expectedPeak,target
  if(k==='grid'){
    value=(block.total/10).toFixed(1)
    expectedX=150+(+t-.5)*62.5
    expectedY=1425+(+y-2016)*41
    expectedPeak=years[+y-2016].peak.id===+t
    assert.equal(+y0,expectedY)
    assert.equal(+w,59.5)
    assert.equal(+h,38)
    const band=[0,20,50,100,150,250].filter(l=>+value>=l).length-1
    assert.equal(c,['#E7EFEC','#CDE3DC','#9DCFC3','#549F9F','#21647A','#102F48'][band])
    target=expectedY+25.5
    assert.equal(svg.includes('<rect x="'+x+'" y="'+y0+'" width="59.5" height="38" fill="none" stroke="#BE452E"'),expectedPeak)
  }else if(k==='mean'){
    assert.equal(y,'all')
    const stat=summary[+t-1]
    value=(Math.round(stat.sum/10)/10).toFixed(1)
    baseline=1012
    expectedX=150+(+t-.5)*62.5
    expectedPeak=+t===10
    assert.equal(+w,38)
    assert(Math.abs(+h-1.4*stat.avg)<.0001)
    target=+y0-12
  }else{
    assert.equal(k,'focus')
    assert.equal(t,'10')
    value=(block.total/10).toFixed(1)
    baseline=2211
    expectedX=776+(+y-2016)*92
    expectedPeak=+y===2016
    assert.equal(+w,44)
    assert(Math.abs(+h-.036*block.total)<.0001)
    target=+y0-14
  }
  assert.equal(peak,String(+expectedPeak))
  if(baseline) assert(Math.abs(+y0+(+h)-baseline)<.0001)
  assert.equal(+x+w/2,expectedX)
  assert(labels.some(([,xx,yy,s])=>+xx===expectedX && Math.abs(+yy-target)<.0001&&s===value),key+' '+value)
}
for(const term of ['钱佳蕊','3230608320','香港天文台','Open-Meteo','ERA5','5.6','412.7','217.13','176.4','31.25°N','118.25°E','二十四节气视角下芜湖降水变化的信息可视化设计'])assert(svg.includes(term),term)
for(const [n,s] of [[3,'低保真线框稿'],[4,'风格试片'],[5,'初稿-v1'],[6,'雨落江城']]){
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
console.log('OK · 3653 days, 241 boundaries, 240 intervals, 274 SVG marks and numeric labels, 3508 x 4961 at 300 dpi.')
