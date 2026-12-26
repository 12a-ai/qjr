const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp')
const {calculate,terms,root}=require('./data.cjs')
const {byTerm,districts,city}=require('./statistics.cjs')
const {summary,blocks,tables}=calculate()
const delivery=path.resolve(root,'../../06-雨落江城信息图形设计/08-设计实施/03-最终交付')
const rain=tables.基础数据集.slice(1).map(row=>Number(row[1]))
let index=0
const rows=blocks.map(b=>[b.start,b.total/10,rain.slice(index,index+=b.n)])
const payload={terms,rows,means:summary.map(s=>s.avg),counts:summary.map(s=>s.peaks),
  wetRates:byTerm.map(r=>r.freq),cityRows:[city,...districts].map(r=>[r[0],r[1],...r.slice(5)])}
async function build(){
 let html=fs.readFileSync(path.join(__dirname,'explorer.html'),'utf8').replace('/*values*/null',JSON.stringify(payload))
 for(const [slot,file] of [['upper','上卷-伞上节气'],['lower','下卷-十年雨谱']]){
   const data=await sharp(path.join(delivery,file+'-预览.png')).webp({quality:92}).toBuffer()
   html=html.replace('<!--'+slot+'-->','data:image/webp;base64,'+data.toString('base64'))
 }
 fs.writeFileSync(path.join(delivery,'雨落江城.html'),html)
}
build()
