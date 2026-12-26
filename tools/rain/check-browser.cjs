const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {root,calculate}=require('./data.cjs')
const {blocks}=calculate()
const {city,districts,byBlock}=require('./statistics.cjs')
require('node:fs').mkdirSync('tools/.work/qjr',{recursive:true})
;(async()=>{
const browser=await chromium.launch({channel:process.env.RAIN_BROWSER||'msedge',headless:true,timeout:20000})
try{
  const page=await browser.newPage({offline:true})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(pathToFileURL(path.join(root,'../../06-雨落江城信息图形设计/08-设计实施/03-最终交付/雨落江城.html')).href)
  for(const [width,height] of [[1366,960],[390,844]]){
    await page.setViewportSize({width,height})
    await page.click('#reset')
    await page.evaluate(()=>scrollTo(0,0))
    await page.screenshot({path:'tools/.work/qjr/web'+width+'.png',fullPage:true})
    assert.equal(await page.locator('#chart button').count(),24)
    assert.equal(await page.locator('#years button').count(),10)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    for(const poster of await page.locator('#works button').all()){
      await poster.click()
      const full=page.locator('#viewer img')
      assert(await full.isVisible())
      assert.equal(await full.evaluate(async img=>{await img.decode();return img.naturalWidth}),1250)
      await page.click('#close')
    }
    for(const [i,row] of [city,...districts].entries()){
      await page.selectOption('#district',String(i))
      assert.deepEqual(await page.locator('#months b').allTextContents(),row.slice(5))
      assert((await page.innerText('#annual')).includes(row[1]))
    }
    await page.selectOption('#district','0')
    await page.selectOption('#cycle','6')
    await page.click('#chart button:nth-child(6)')
    assert.match(await page.innerText('#sum'),/155.9/)
    await page.click('#years button:nth-child(10)')
    await page.click('#chart button:last-child')
    assert.match(await page.innerText('#period'),/2026 年 · 大寒/)
    const rendered=await page.evaluate(()=>{
      const result=[]
      for(let y=0;y<10;y++){
        document.getElementById('years').children[y].click()
        for(let t=0;t<24;t++){
          document.getElementById('chart').children[t].click()
          const row=[...document.querySelectorAll('#daily em')].map(el=>Number(el.textContent))
          result.push([row.length,document.getElementById("sum").textContent,Math.round(row.reduce((a,b)=>a+b,0)*10)])
        }
      }
      return result
    })
    assert.deepEqual(rendered,blocks.map((b,i)=>[b.n,b.n+' 天，湿日 '+byBlock[i].w+' 天，共 '+(b.total/10).toFixed(1)+' 毫米',b.total]))
    console.log(width,'both posters, 96 monthly values, 240 wet-day counts and 3653 day totals OK')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
