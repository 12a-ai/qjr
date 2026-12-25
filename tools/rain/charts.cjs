const {W,H,save,tag,line,rect,dot,svg,ink,teal,red,dim,grid,paper,shades,font,serif,num,val,terms,summary,years,blocks,quarters,round,mm,paint,left,step,X}=require('./layout.cjs')
const {serial}=require('./data.cjs')
const final=process.argv[2]==='final'
const prefix=final?'数据轨资产/':'数据轨资产/v1-'
const marks=[['panel','cycle','term_id','x','y','width','height','fill','peak']]
const marker=(panel,cycle,id,x,y,w,h,c,peak)=>{
  marks.push([panel,cycle,id,val(x),val(y),val(w),val(h),c,+peak])
  return rect(x,y,w,h,c,'id="'+[panel,cycle,id].join('-')+'"')
}
const heading=(y,n,s)=>tag(93,y,'0'+n,33,red,700,'start',num)+line(154,y-32,154,y+2,red,2)+tag(179,y,s,41,ink,800,'start',serif)
const center=(x,y,s,z,c=ink,w=400,f=num)=>tag(x,y,s,z,c,w,'middle',f)
const mean=summary[9]
function meanChart(){
  let a=heading(564,1,'二十四节气里，夏至这段雨量最多')
  a+=tag(94,621,final?'从交节当天到下一节气前一天，累计这一段的降水，再对十个周期取平均。':'从交节当天算到下一节气前一天，先把每天的降水相加，再对十年取平均。',25,dim)
  a+=tag(1650,556,mean.avg.toFixed(2),72,red,700,'end',serif)
  a+=tag(1650,614,'夏至段十年均值  /  毫米',24,dim,500,'end')
  a+=tag(96,691,'平均累计降水量（毫米）',21,dim)
  for(let k=0;k<=4;k++){
    const y=1012-k*70
    a+=line(left,y,1650,y,k===0?dim:grid,k===0?2:1)+tag(126,y+7,50*k,21,dim,400,'end',num)
  }
  summary.forEach((b,i)=>{
    const x=X(i),h=b.avg*1.4,peak=b===mean
    a+=marker('mean','all',b.id,x-19,1012-h,38,h,peak?red:teal,peak)
    a+=center(x,1012-h-12,mm(round(b.sum,10)),21,peak?red:ink,700)
    a+=center(x,1055,b.t,24,peak?red:ink,peak?700:500,font)
  })
  quarters.forEach((b,i)=>{
    const x=left+375*i
    a+=line(x+4,1083,x+371,1083,grid,2)+center(x+187.5,1125,b.s+'季  '+b.pct+'%',25,ink,600,font)
  })
  a+=tag(1648,1170,final?'四季按立春、立夏、立秋、立冬划分。占比以十年总量为分母，各自保留一位小数。':'各季占十年总量的比例，独立四舍五入。',20,dim,400,'end')
  return a
}
function matrix(){
  let a=line(94,1200,1659,1200,grid,2)+heading(1272,2,'十年中，有六年的雨峰落在夏至')
  a+=tag(94,1329,'每行从当年立春开始，每格是一段的累计降水量。',25,dim)
  a+=tag(1650,1270,final?'每段累计降水量  /  毫米':'逐年累计量  /  毫米',23,dim,500,'end')
  const labels=['0','20','50','100','150','250+']
  shades.forEach((color,i)=>{
    const x=1130+i*86
    a+=rect(x,1312,84,19,color)+tag(x,1358,labels[i],21,dim,500,'start',num)
  })
  a+=rect(870,1308,30,24,'none','stroke="'+red+'" stroke-width="3"')+tag(913,1329,'当年最高值',22,dim)
  a+=tag(1130,1299,'各色档下限',18,dim)
  terms.forEach((s,i)=>{a+=center(X(i),1404,s,24,i===9?red:ink,i===9?700:500,font)})
  for(let j=0;j<10;j++){
    const y=1425+41*j
    a+=tag(132,y+26,2016+j,23,ink,600,'end',num)
    for(let i=0;i<24;i++){
      const b=blocks[24*j+i],peak=b===years[j].peak,k=paint(b.total)
      const x=X(i)-29.75
      a+=marker('grid',b.cycle,b.id,x,y,59.5,38,shades[k],peak)
      if(peak)a+=rect(x,y,59.5,38,'none','stroke="'+red+'" stroke-width="'+(final?4:2)+'"')
      if(final||peak)a+=center(X(i),y+25.5,mm(b.total),18.5,k>=4?'#FFFFFF':'#092D3A',peak?700:400)
    }
  }
  a+=tag(94,1892,'另外四年的峰值',24,red,700)+tag(307,1892,'2017 年在立秋，2022 年在谷雨，2019 和 2025 年都在芒种。',24,ink)
  return a
}
function closeUp(){
  let a=rect(0,1943,W,366,ink)
  const light='#AADBD0'
  a+=tag(93,2024,'03',33,light,700,'start',num)+line(154,1992,154,2026,light,2)+tag(179,2024,'同是夏至，雨量相差多少？',39,paper,700,'start',serif)
  a+=tag(94,2140,'5.6',82,paper,700,'start',serif)+tag(253,2137,'倍',34,paper,600)
  a+=tag(98,2200,final?'2016 年是 2019 年的约 5.6 倍，相差 412.7 毫米。':'2016 年夏至段的累计量约为 2019 年的 5.6 倍。',24,paper)
  a+=tag(98,2250,'十段中位数为 176.4 毫米，低于均值。',24,light)
  a+=tag(1650,1992,'夏至段累计降水量（毫米）',21,paper,500,'end')
  a+=line(729,2211,1650,2211,light,1.5)+tag(708,2218,'0',20,light,400,'end',num)
  const group=blocks.filter(b=>b.id===10)
  group.forEach((b,i)=>{
    const x=776+92*i, h=b.total*.036,peak=b.total===mean.max
    a+=marker('focus',b.cycle,b.id,x-22,2211-h,44,h,(peak||b.total===mean.min)?paper:light,peak)
    a+=center(x,2197-h,mm(b.total),22,paper,600)+center(x,2253,b.cycle,22,light,400)
  })
  return a
}
const footer=tag(94,2365,'2016.02.04 — 2026.02.03   /   北京时间   /   逐日降水含雪水当量   /   芜湖附近单一格点估计，不代表全市平均或测站实测。',21,ink,500)+
  tag(94,2416,'数据   Open-Meteo · ERA5（CC BY 4.0，分段汇总）     历表   香港天文台     格点   31.25°N  118.25°E',20,dim)+
  tag(1650,2416,final?'设计   钱佳蕊   /   3230608320':'设计   12a-ai',22,ink,600,'end')
for(const [name,content,y,h] of [['节气均值',meanChart(),505,690],['年际矩阵',matrix(),1196,744],['夏至放大',closeUp(),1943,366],['来源与署名',footer,2310,170]]){
  save(4,prefix+name+'.svg',svg(content,W,h,name).replace('viewBox="0 0 ','viewBox="0 '+y+' '))
}
if(final)save(2,'视觉标记.csv',serial(marks))
