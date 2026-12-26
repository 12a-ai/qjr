const path=require('node:path'), fs=require('node:fs'), {pathToFileURL}=require('node:url')
const sharp=require('sharp'), {chromium}=require('playwright')
const {folder,root}=require('./layout.cjs')
async function render(page,n,base,density=150){
  const dest=path.join(folder(n),base)
  await page.setViewportSize({width:3508,height:4961})
  await page.goto(pathToFileURL(dest+'.svg').href)
  await page.evaluate(()=>document.fonts.ready)
  const info=await page.evaluate(()=>{
    const s=document.querySelector('svg'), v=s.viewBox.baseVal
    const words=[...s.querySelectorAll('text')].map(el=>{
      const r=el.getBoundingClientRect(),b=s.getBoundingClientRect()
      return {x:r.x-b.x,y:r.y-b.y,w:r.width,h:r.height,s:el.textContent}
    })
    const out=words.filter(b=>b.x<0||b.y<0||b.x+b.w>v.width||b.y+b.h>v.height)
    const collisions=words.flatMap((b,i)=>words.slice(i+1).filter(c=>Math.min(c.x+c.w,b.x+b.w)-Math.max(b.x,c.x)>1 &&Math.min(c.y+c.h,b.y+b.h)-Math.max(b.y,c.y)>3).map(c=>[b.s,c.s]))
    return {width:v.width,height:v.height,labels:words.length,out,collisions:collisions.slice(0,15)}
  })
  console.log(base,info)
  const w=Math.round(info.width*2),h=Math.round(info.height*2)
  await page.setViewportSize({width:w,height:h})
  await page.evaluate(([w,h])=>{const s=document.querySelector('svg');s.style.width=w+'px';s.style.height=h+'px'},[w,h])
  const pixels=await page.screenshot({animations:'disabled'})
  if(n===6){
    await sharp(pixels).withMetadata({density}).png().toFile(dest+'.png')
    await sharp(pixels).resize(1250).png().toFile(path.resolve(root,'../../06-雨落江城信息图形设计/08-设计实施/03-最终交付',base+'-预览.png'))
  }else await sharp(pixels).resize(Math.round(w*density/300)).withMetadata({density}).png({compressionLevel:9}).toFile(dest+'.png')
  fs.mkdirSync('tools/.work/qjr',{recursive:true})
  await sharp(pixels).resize(1050).png().toFile('tools/.work/qjr/'+path.basename(base)+'.png')
}
;(async()=>{
  const browser=await chromium.launch({channel:process.env.RAIN_BROWSER||'msedge',headless:true,timeout:20000})
  try{
    const page=await browser.newPage({offline:true})
    if(process.argv.includes('wire')) await render(page,3,'低保真线框稿')
    if(process.argv.includes('proof')) await render(page,4,'风格试片')
    if(process.argv.includes('v1')) await render(page,5,'初稿-v1')
    if(process.argv.includes('final')) for(const poster of ['上卷-伞上节气','下卷-十年雨谱'])await render(page,6,poster,300)
  }finally{await browser.close()}
})()
