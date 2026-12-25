const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {root,calculate}=require('./data.cjs')
const {blocks}=calculate()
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
          result.push([row.length,Math.round(row.reduce((a,b)=>a+b,0)*10)])
        }
      }
      return result
    })
    assert.deepEqual(rendered,blocks.map(b=>[b.n,b.total]))
    console.log(width,'240 intervals and 3653 day totals OK')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
