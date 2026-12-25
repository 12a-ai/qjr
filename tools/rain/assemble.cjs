const path=require('node:path'),fs=require('node:fs')
const {W,H,rect,paper,svg,save,folder}=require('./layout.cjs')
const final=process.argv[2]==='final'
const components=['画风轨资产/江岸','画风轨资产/题名与印章',...['节气均值','年际矩阵','夏至放大','来源与署名'].map(s=>'数据轨资产/'+(final?'':'v1-')+s)]
let body=rect(0,0,W,H,paper)
components.forEach((key,i)=>{
  const asset=fs.readFileSync(path.join(folder(4),key+'.svg'),'utf8')
  body+='\n<g id="layer-'+i+'">'+asset.slice(asset.indexOf('</title>')+8,asset.lastIndexOf('</svg>'))+'</g>'
})
save(final?6:5,final?'雨落江城.svg':'初稿-v1.svg',svg(body,W,H,'雨落江城——二十四节气视角下芜湖降水变化的信息可视化设计'))
