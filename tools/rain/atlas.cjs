const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),sharp=require('sharp')
const {W,H,folder,save,terms,years,blocks,summary,quarters,tag,rect,line,dot,pathD,serif,font,mm,round}=require('./layout.cjs')
const {byBlock,byTerm,bySeason,byYear,all,study,concentration,max5,city,districts,bin,pct,sum,fmt,binNames}=require('./statistics.cjs')
const scene=fs.readFileSync(path.join(folder(4),'画风轨资产','江城烟雨.png')).toString('base64')
const parts=[]
function section(name,y,h,body){
 parts.push({name,y,h,body})
 return body
}
const ink='#0D3541',dark='#0B303B',muted='#3E615F',paper='#F7F1E1',gold='#B18A4F',cream='#FFE4A3',hot='#BD3928',num='Georgia, Times New Roman, serif',kai='KaiTi, STKaiti, Noto Serif SC, serif'
const C=877,Y=1077,rad=n=>n*Math.PI/180,fix=n=>+n.toFixed(3),P=(r,a,cx=C,cy=Y)=>[fix(cx+Math.sin(rad(a))*r),fix(cy-Math.cos(rad(a))*r)],S=(r,a)=>P(r,a).join(' ')
const text=(x,y,t,s=24,col=ink,wt=500,face=serif,anchor='middle',extra='')=>tag(x,y,t,s,col,wt,anchor,face,extra)
const stroke=(d,c=ink,w=1,opt='')=>pathD(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+opt)
const ring=(x,y,r,c,w,extra='')=>dot(x,y,r,'none','stroke="'+c+'" stroke-width="'+w+'" '+extra)
const circ=(r,c,w,extra='')=>ring(C,Y,r,c,w,extra)
const arc=(r,a,b)=>'M'+S(r,a)+' A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+S(r,b)
const rays=(r1,r2,t,c,w,extra='')=>line(...P(r1,t),...P(r2,t),c,w,extra)
const diamond=(x,y,r,c)=>pathD('M'+x+' '+(y-r)+'l'+r*.62+' '+r+' -'+r*.62+' '+r+' -'+r*.62+' -'+r+'Z',c)
const g=(x,y,s,a=0,z=1,atts='')=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+z+')" '+atts+'>'+s+'</g>'
const many=(n,cb)=>Array.from({length:n},(_,i)=>cb(i)).join('')
const gradient=(id,colors,horiz=false)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(horiz?'1':'0')+'" y2="'+(horiz?'0':'1')+'">'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
let seed=4216
const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
const sea=['#0D5758','#144957','#564630','#143951'],tint=['#7BD4AB','#7ACECA','#EDBE67','#90C4E4'],leaf=['#208169','#147A81','#A16026','#36597A']
const starts=['#1C5548','#095558','#55452C','#163954']
const stops=['#6BB78D','#58B6AF','#E19F47','#75ACCC']
const grad=(id)=>'url(#'+id+')'
function defs(tile){
return '<defs>'+gradient('metal',['#9D7848','#F4CF86','#FFEBB2','#C5904C','#F3CE86'],true)+gradient('goldrib',['#EDD898','#A37B3E','#E8CE93'])+
gradient('water',['#134B55','#0C3644','#092D3A'])+gradient('ruby',['#FBCA72','#F3673E','#CC3825'])+
gradient('ground',['#F9F3E5','#F5ECD7','#FBF5E9'])+
tint.map((c,i)=>gradient('petal'+i,[cream,c,stops[i]])).join('')+
'<radialGradient id="silk"><stop stop-color="#07202C"/><stop offset=".5" stop-color="#164B55"/><stop offset="1" stop-color="#092B3B"/></radialGradient>'+
'<clipPath id="hub"><circle cx="877" cy="1077" r="328"/></clipPath>'+
'<pattern id="dust" width="235" height="235" patternUnits="userSpaceOnUse"><image width="235" height="235" href="data:image/png;base64,'+tile+'"/></pattern>'+
'</defs>'
}
function plume(n,k,t){
 const b=summary[n],h=.66*b.avg,w=Math.min(32,5.4+.122*b.avg)
 const p='M0 0 C'+(-w*.78)+' 0 '+(-w*1.32)+' '+(-.28*h)+' '+(-w*.7)+' '+(-.48*h)+' Q'+(-w*.19)+' '+(-.68*h)+' 0 '+(-h)+' Q'+(w*.19)+' '+(-.68*h)+' '+(w*.7)+' '+(-.48*h)+' C'+(w*1.32)+' '+(-.28*h)+' '+(w*.78)+' 0 0 0Z'
 let a=pathD(p,grad(n===9?'ruby':'petal'+k),'id="term-'+(n+1)+'" data-mm="'+b.avg.toFixed(2)+'" data-length="'+h+'"')
 a+=pathD('M0 0 Q'+w+' '+(-h*.07)+' 0 '+(-h)+' Q'+w*1.8+' '+(-.21*h)+' 0 0',n===9?'#BD3928':sea[k],'opacity=".36"')
 a+=stroke('M0 -4 Q'+w*.24+' '+(-h*.27)+' 0 '+(-h+1),cream,1.8)
 if(h>46)a+=stroke('M-3 -5 Q'+(-w*1.20)+' '+(-h*.17)+' '+(-w*.32)+' '+(-h*.59),cream,1.8)
 if(h>85) a+=stroke('M-6 -6 Q'+(-w*1.36)+' '+(-h*.17)+' '+(-w*.41)+' '+(-h*.61),cream,1.1)
 if(h>125)a+=stroke('M-8 -7 Q'+(-w*1.5)+' '+(-h*.17)+' '+(-w*.51)+' '+(-h*.61),cream,1)
 return g(...P(350,t),a,t)
}
function umbrella(){
 let a=circ(717,gold,1.2)+circ(710,gold,1)+circ(733,gold,1,'stroke-dasharray="1 7"')
 a+=dot(C,Y,601,grad('silk'))
 for(let n=0;n<24;n++){
   const k=Math.floor(n/6),u=n*15,v=u+15,t=u+7.5
   // The ribs divide the calendar into equal chronological positions.
   const fan='M'+S(332,u)+'L'+S(718,u)+' Q'+S(676,t)+' '+S(718,v)+' L'+S(332,v)+'Z'
   a+=pathD(fan,sea[k],'opacity=".94"')
   a+=pathD('M'+S(335,u)+'L'+S(715,u)+'Q'+S(698,u+4)+' '+S(694,t)+'L'+S(331,t)+'Z',tint[k],'opacity=".09"')
   for(let j=1;j<14;j++)a+=rays(344,691,u+j*15/14,j%2?'#fff0c4':'#081A2A',.9,'opacity=".115"')
   for(let j=0;j<10;j++){
     const v=blocks[24*j+n],ang=t+(j<5?-6.65+.74*j:3.69+.74*(j-5)),outer=350+v.total*.0282
     a+=rays(349,497,ang,tint[k],1,'opacity=".36" stroke-dasharray="2 7"')
     a+=rays(350,outer,ang,tint[k],2.35,'opacity=".9" id="thread-'+v.cycle+'-'+v.id+'" data-mm="'+mm(v.total)+'"')
     a+=dot(...P(outer,ang),2.08,cream,'opacity=".95"')
   }
   const c=n===9?'#FFAA76':cream
   a+=rays(348,495,t,c,.95,'opacity=".66" stroke-dasharray="2 6"')
   a+=plume(n,k,t)
   a+=stroke('M'+S(718,u)+'Q'+S(676,t)+' '+S(718,v),gold,3.4)+stroke('M'+S(710,u)+'Q'+S(669,t)+' '+S(710,v),cream,1.2)
   a+=rays(331,723,u,grad('goldrib'),n%6?2:4.7)+dot(...P(719,u),6.5,ink)+dot(...P(719,u),3.9,cream)
   a+=g(...P(736,u),diamond(0,0,n%6?6.6:11,gold),u)
 }
 a+=circ(592,grad('metal'),1.5)+circ(598,grad('metal'),.75)+circ(346,grad('metal'),2.5)
 for(let j=1;j<=4;j++){
  const r=350+.66*j*50
  a+=circ(r,'#FCDF9C',.8,'opacity=".34" stroke-dasharray="1 5"')
  for(let k=0;k<24;k++)a+=stroke(arc(r,k*15-.55,k*15+.55),cream,1.8)
 }
 for(let i=0;i<24;i++){
   const t=i*15+7.5,b=summary[i],k=Math.floor(i/6)
   let [x,y]=P(647,t)
   const row=byTerm[i],r=38,sw=2*Math.PI*r
   const shade=i===9?'#FF9770':tint[k]
   let jewel=dot(0,0,r-1,'#102F38','fill-opacity=".64"')+ring(0,0,r,cream,1.6,'opacity=".53"')
   jewel+=ring(0,0,r,shade,5.2,'transform="rotate(-90)" stroke-dasharray="'+fix(sw*row.w/row.n)+' '+fix(sw)+'" stroke-linecap="round" id="wet-'+(i+1)+'" data-count="'+row.w+'" data-days="'+row.n+'"')
   jewel+=dot(0,-r,3.1,cream)
   jewel+=text(0,7,row.freq+'%',21,'#FAF3DD',600,num)
   a+=g(...P(536,t),jewel)
   const c=i===9?'#FA6838':cream
   if(i===9)a+=dot(x,y,45,'#AD3526','stroke="#FFDC8D" stroke-width="2"')
   a+=text(x,y-3,b.t,31,'#FFF6DA',800)+text(x,y+28,mm(round(b.sum,10)),25,i===9?'#FFF9DA':'#FFE0A7',500,num)
   for(let j=0;j<b.peaks;j++)a+=dot(...P(583,t+(j-(b.peaks-1)/2)*1.54),5.3,'#F4623D','stroke="#FFE7A4" stroke-width="1.7" class="peak"')
 }
 a+=circ(334,grad('metal'),10)+circ(341,cream,1.5)
 a+='<image x="549" y="749" width="656" height="656" href="data:image/png;base64,'+scene+'" clip-path="url(#hub)"/>'
 a+=circ(328,cream,2)
 // Tiny inward pinpricks between the ribs, like gold threads around the hub.
 for(let i=0;i<144;i++)a+=dot(...P(340,i*2.5),i%6?1.1:2.8,cream)
 return a
}
function sakura(x,y,s,c){
 return g(x,y,many(5,i=>g(0,0,pathD('M0 0Q-12 -6 -7 -16Q-4 -22 0 -18Q5 -22 8 -16Q12 -6 0 0Z',c,'stroke="#F8E2A9" stroke-width="1"')+line(0,0,0,-9,cream,1.1),i*72))+dot(0,0,3,gold),-23,s)
}
function flower(k){
 let a='',c=leaf[k]
 if(k===0){
  a+=stroke('M-62 25Q-24 22 8 -10L32 -33M-20 14L-33 -18M6 -7L49 -6',ink,3)
  a+=sakura(-36,-15,.82,'#C96256')+sakura(26,-28,1.14,'#D76D54')+sakura(39,1,.82,'#C75245')+sakura(-8,2,1.12,'#D35B49')
  a+=pathD('M-38 22 Q-24 13 -5 32Q-25 37 -38 22M9 -12 Q-9 -17 -12 -32Q6 -29 9 -12M43 -5 Q57 -4 66 -19Q51 -21 43 -5',c)
 }else if(k===1){
  a+=pathD('M-70 22 Q-31 6 0 19 Q54 4 70 24 Q33 38 0 27 Q-38 39 -70 22',c)
  for(const i of [-3,3,-2,2,-1,1,0])a+=g(0,19,pathD('M0 0 Q-27 -19 0 -58 Q27 -19 0 0',i?'#DD715B':'#B73726','stroke="#F9F0C9" stroke-width="2"')+line(0,-5,0,-42,cream,1),i*20)
 }else if(k===2){
  for(const [x,y,ang,z] of [[4,10,-56,1.05],[-5,3,41,1.03],[-8,20,-8,.89]]){
   a+=g(x,y,pathD('M0 10L-29 -25 Q-24 -43 -3 -43L0 -23L5 -43Q21 -43 32 -24Z',z===.89?'#BD5E38':'#C28C38','stroke="#FAE9BE" stroke-width="1.3"')+many(10,i=>line(0,8,-25+5.7*i,-30+Math.abs(i-5),cream,1))+line(0,10,1,33,c,1.6),ang,z)
  }
 }else{
  for(let j=0;j<6;j++)a+=g(0,-5,stroke('M0 0V-46M-11 -34L0 -21L11 -34M-8 -23L0 -14L8 -23',c,3)+diamond(0,-43,6,c),j*60)
  a+=ring(0,-5,13,gold,2)+dot(0,-5,6,c)
 }
 return a
}
function corner(x,y,k){
 const q=quarters[k]
 return g(x,y,flower(k)+text(0,99,q.s,65,leaf[k],800,kai)+text(0,149,q.pct+'%',39,ink,600,num)+line(-60,173,-10,173,gold,1.5)+line(10,173,60,173,gold,1.5)+diamond(0,173,6,gold)+
   text(0,211,'季均 '+fmt(q.sum/100)+' 毫米',23,ink,650,font)+text(0,247,'湿日 '+mm(bySeason[k].w)+' 天',23,muted,550,font))
}
function clouds(x,y,z=1,flip=1){
 let a=''
 for(let j=0;j<5;j++){
  const d=j*6
  a+=stroke('M-28 '+(62+d)+'H230q35 0 35 -19q0 -11 -12 -11H205Q179 32 172 9Q161 -34 108 -24Q61 -20 58 13Q15 -9 -2 33',gold,1.7)
  a+=stroke('M0 '+(92+d)+'H134 Q162 '+(92+d)+' 162 '+(83+d)+' H101 Q74 '+(83+d)+' 68 '+(65+d),gold,1)
  a+=stroke('M187 '+(90+d*1.3)+'H349Q387 '+(90+d*1.3)+' 399 '+(75+d*1.3)+'Q375 '+(75+d*1.3)+' 381 '+(54+d*1.3),gold,1)
 }
 return '<g transform="translate('+x+' '+y+') scale('+z*flip+' '+z+')" opacity=".62">'+a+'</g>'
}
function top(second=false){
 let a=clouds(0,42,1.09)+clouds(W,42,1.09,-1)
 a+=text(C,56,second?'雨 落 江 城    ·    下 卷':'芜 湖 节 气 雨 历   ·   上 卷',23,muted,700)
 a+=line(530,47,690,47,gold,1.4)+line(1064,47,1224,47,gold,1.4)+diamond(530,47,5,gold)+diamond(1224,47,5,gold)
 const brush=[[588,226,180,-6],[763,224,168,4],[945,229,171,-4],[1118,218,184,5]]
 ;[...(second?'十年雨谱':'雨落江城')].forEach((s,i)=>{const[x,y,size,a0]=brush[i];a+=g(x,y,text(0,0,s,size,ink,900,kai,'middle','stroke="'+ink+'" stroke-width="1.6"'),a0)})
 a+=g(1235,114,rect(0,0,52,99,hot,'rx="5"')+rect(4,4,44,91,'none','stroke="#F3D8A9" stroke-width="1.6" rx="3"')+text(26,43,second?'逐':'廿',35,paper,700,kai)+text(26,82,second?'日':'四',35,paper,700,kai),2)
 a+=text(C,296,second?'芜湖的 3,653 天，雨都下在什么时候？':'二十四节气视角下芜湖降水变化的信息可视化设计',30,ink,700,serif,'middle','letter-spacing="4"')
 a+=text(104,290,'2016 — 2025',30,ink,600,num,'start')+text(1650,290,'安徽   /   芜湖',25,ink,600,serif,'end')
 return a
}
function background(){
 let a=rect(0,0,W,H,grad('ground'))
 a+=rect(39,24,W-78,1940,'none','stroke="#B6955E" stroke-width="1.6"')+rect(47,32,W-94,1940,'none','stroke="#B6955E" stroke-width=".9"')
 for(let i=0;i<4;i++){
    const x=i%2?W-43:43,y=i<2?28:1955
    a+=g(x,y,rect(-9,-9,18,18,gold)+rect(-6,-6,12,12,paper)+rect(-3,-3,6,6,gold),45)
 }
 for(let i=0;i<72;i++){
   const x=61+rand()*1630,y=310+rand()*1400
   if(Math.hypot(x-C,y-Y)<743||Math.abs(x-C)>728||y<675||y>1410)continue
   a+=line(x,y,x-4,y+17,gold,1.1,'opacity=".3"')
 }
 for(let j=0;j<2;j++){
   let p=''
   for(let i=0;i<10;i++){
     const d=15*i
     p+=stroke('M0 '+(810+d)+'Q175 '+(922+d)+' 73 '+(1069+d)+'T163 '+(1262+d),gold,1.35)
     p+=stroke('M0 '+(1170+d)+'Q117 '+(1238+d)+' 0 '+(1402+d),gold,1.2)
   }
   a+='<g opacity=".39" transform="translate('+(j?W:0)+',0) scale('+(j?-1:1)+',1)">'+p+'</g>'
 }
 return a
}
function waves(){
 let a=rect(0,1936,W,H-1936,grad('water'))
 for(let i=0;i<14;i++){
   const h=1928+i*4.2
   const d='M0 '+(h-40)+'Q127 '+(h-87)+' 314 '+(h-37)+'T690 '+(h-10)+'T1120 '+(h-12)+'T1480 '+(h-36)+'T1770 '+(h-35)+'V2010H0Z'
   a+=pathD(d,i<4?'#C7D4BD':i<7?'#6C9994':i<10?'#27636A':'#134B55','stroke="#EAC782" stroke-width="1.1"')
 }
 return a+rect(0,2007,W,6,'#134B55')
}
function ripples(){
 let a=waves()+text(96,2064,'十年夏至，雨落几重？',48,cream,800,serif,'start')
 a+=text(1658,2022,'夏至段十年均值 217.13 毫米，有六年在全年节气中居首。',26,paper,500,font,'end')
 a+=text(1658,2066,'十个夏至段共 158 天，湿日有 98 天，湿日平均降水 22.04 毫米。',25,'#BCD9CF',400,font,'end')
 let summer=blocks.filter(b=>b.id===10)
 for(let i=0;i<10;i++){
  const x=153+161*i,y=2210+Math.sin(i*.95)*6
  const b=summer[i],isPeak=b===years[i].peak,high=i===0,low=i===3
  const r=61*Math.sqrt(b.total/5033)
  for(let j=0;j<4;j++)a+=ring(x,y,r+5+j*4,'#AACAC1',1.25,'opacity="'+(.42-j*.09)+'"')
  a+=dot(x,y,r,high?'#E16A46':low?'#CFA25F':'#5DA69C','stroke="#FDE1A6" stroke-width="1.4" id="wave-'+b.cycle+'" data-mm="'+mm(b.total)+'"')
  for(let q=22;q<r-1;q+=5)a+=ring(x,y,q,'#FFF0BF',1.2,'opacity=".63"')
  a+=dot(x,y,20,ink,'stroke="#FFE7A7" stroke-width="1.1"')
  a+=text(x,y+8,byBlock[i*24+9].w,24,'#FFF3C8',600,num)
  a+=text(x,2119,mm(b.total),30,high||low?'#FFCE84':paper,600,num)
  a+=text(x,2336,b.cycle,27,paper,500,num)
  if(isPeak)a+=dot(x,2299,5.8,'#F4623D','stroke="#FFE7A4" stroke-width="1.6"')
 }
 a+=text(C,2384,'圆上数字与圆面积表示夏至段降水量（毫米），圆心为湿日天数。2016 年雨量约为 2019 年的 5.6 倍。',23,'#C8DED4',400,font)
 a+=line(86,2410,1668,2410,'#688A86',1)
 a+=text(90,2454,'Open-Meteo / ERA5（CC BY 4.0） · 香港天文台历表　｜　芜湖附近单格点估算，含雪水当量。从交节日计至下个节气前一天。',19,'#DBE3D3',400,font,'start')+text(1664,2454,'钱佳蕊   3230608320',22,cream,600,serif,'end')
 return a
}

function parasol(){
 let a=background()+top()+section('节气伞',320,1510,umbrella())
 a+=corner(1559,395,0)+corner(1559,1498,1)+corner(195,1498,2)+corner(195,395,3)
 a+=text(C,1846,'立春起顺时针读　·　水滴长度与外圈数值为节气段平均降水量（毫米）　·　圆环为湿日率（日降水 ≥ 1 毫米的天数占比）',22.4,ink,650,font)
 a+=text(C,1885,'十根细线按顺时针排列，另用统一尺度表示逐年段雨量。朱点标出年内最高。四季标出降水占比和每季平均雨量、湿日数。',20,muted,500,font)
 return a+section('夏至水纹',1850,630.5,ripples())
}

// 逐日线迹与年际山形
const lx=206,dx=50,rx=lx+24*dx,xcol=j=>lx+(j+.5)*dx
const palette=['#AAA997','#5FAFA4','#0D565E','#C98426','#B63320']
const ht=q=>fix(81*Math.sqrt(q/5033))
const mtd=q=>mm(q).replace(/\B(?=(\d{3})+\.)/g,',')
function thinrule(y){
 return line(90,y,1664,y,gold,1.3)+diamond(90,y,6,gold)+diamond(1664,y,6,gold)
}
function mountainHead(){
 let a=thinrule(328)
 const items=[[269,mtd(all.q),'单格点十年降水量（毫米）'],[658,all.w.toLocaleString('en-US'),'湿日数（日降水 ≥ 1 毫米）'],[1058,concentration.n,'日降水 ≥ 25 毫米的天数'],[1466,pct(concentration.q,all.q)+'%','这 '+concentration.n+' 天贡献的降水占比']]
 items.forEach(([x,t,l],i)=>{
   a+=text(x,399,t,62,i<2?ink:hot,600,num)+text(x,441,l,24,ink,600,font)
   if(i<3)a+=line(x+193,351,x+193,431,gold,1.2)+diamond(x+193,391,6,gold)
 })
 a+=thinrule(462)
 a+=text(89,502,'山高按各段雨量的平方根绘制，红日标出年内最高值（毫米）。',21,ink,550,font,'start')
 a+=text(717,502,'每日一点，颜色表示日降水量（毫米）',21,ink,550,font,'start')
 ;[['＜1',1120],['1–＜10',1210],['10–＜25',1335],['25–＜50',1470],['≥50',1605]].forEach(([t,x],i)=>{
   a+=dot(x,494,6.5,palette[i])+text(x+13,502,t,21,ink,650,num,'start')
 })
 const colors=['#42836B','#00787C','#A56634','#285572']
 for(let j=0;j<=24;j++){
  const x=lx+dx*j
  a+=line(x,536,x,1662,j%6?'#7E9888':gold,j%6?.85:1.4,'opacity="'+(j%6?.32:.7)+'" stroke-dasharray="'+(j%6?'2 5':'6 4')+'"')
  if(j%6===0)a+=diamond(x,530,5,gold)
  if(j<24) {
   const k=Math.floor(j/6)
   a+=text(xcol(j),557,terms[j],20.8,j===9?hot:colors[k],750,serif)
   if(j%6===0)a+=line(x+4,570,x+296,570,colors[k],2.3)
  }
 }
 a+=text(133,555,'立春年',25,ink,700)+text(1496,555,'总量 / 毫米',22,ink,700)+text(1628,555,'湿日 / 天',22,ink,700)
 return a
}
function hills(i){
 const yr=years[i],cohort=byYear[i],best=yr.peak.id-1,y=668+108*i,lk=byBlock.slice(24*i,24*i+24)
 let a=''
 // The connecting profiles use monotone cubic segments. Every value is at the centre of its term.
 const curve=factor=>{
   let d='M'+lx+' '+y
   for(let j=0;j<=24;j++){
    const x=j<24?xcol(j):rx,prev=j===0?lx:xcol(j-1),height=j<24?ht(lk[j].q)*factor:0,h0=j===0?0:ht(lk[j-1].q)*factor
    d+=' C'+fix(prev+.38*(x-prev))+' '+fix(y-h0)+' '+fix(prev+.65*(x-prev))+' '+fix(y-height)+' '+x+' '+fix(y-height)
   }
   return d
 }
 const fill=curve(1)+'Z'
 a+='<defs><clipPath id="hills'+i+'"><path d="'+fill+'"/></clipPath></defs>'
 a+=pathD(fill,grad('range'+(i%3)))
 let strata=''
 for(let k=1;k<11;k++){
   const depth=.1*k
   strata+=stroke(curve(depth),k%3===0?cream:'#C3E1CE',k%3===0?.85:.62,'opacity="'+(k%3===0?.62:.47)+'"')
 }
 for(let j=0;j<455;j++){
    const x=lx+rand()*1200,base=y-rand()*84
    strata+=line(x,base,x+1.95,base-4.5,cream,.7,'opacity=".34"')
 }
 a+='<g clip-path="url(#hills'+i+')">'+strata+'</g>'
 a+=stroke(curve(1),'#105458',1.75)
 a+=line(lx,y,rx,y,muted,1.1)
 const color=i===4?hot:ink
 a+=text(131,y-22,yr.cycle,36,color,650,num)+text(131,y+10,yr.peak.term,22,hot,650,serif)
 a+=text(1495,y-7,mtd(yr.total),31,color,600,num)+text(1628,y-7,cohort.w,30,ink,500,num)
 a+=line(1425,y+14,1676,y+14,gold,1,'opacity=".55"')
 for(const [j,seg] of lk.entries()){
   const x=xcol(j),yy=y-ht(seg.q)
   if(j===best){
    a+=ring(x,yy,13.1,gold,1.3)+dot(x,yy,9.4,hot,'stroke="'+paper+'" stroke-width="1.6" id="sun-'+yr.cycle+'"')
    const x2=x+22,yy2=yy-(i===0?1:15)
    a+=text(x2,yy2+6,mm(seg.q),21,hot,700,num,'start','style="paint-order:stroke;stroke:#F8F0DF;stroke-width:5px"')
   }
   a+=dot(x,yy,j===best?2:2.1,cream,'stroke="'+(j===best?hot:ink)+'" stroke-width=".77" id="valley-'+yr.cycle+'-'+(j+1)+'" data-q="'+seg.q+'"')
   for(const [k,d] of seg.a.entries()){
     const c=bin(d),xx=x-25+(k+.5)*dx/seg.n
     const h=[1.12,2.7,4.3,6.2,8.3][c]
     a+='<ellipse id="day-'+d.date+'" cx="'+fix(xx)+'" cy="'+(y+12)+'" rx="'+(c===0?1.07:1.34)+'" ry="'+h+'" fill="'+palette[c]+'" data-q="'+d.q+'"/>'
   }
 }
 return a
}
function storm(){
 let a=thinrule(1680)
 const values=all.a.filter(d=>d.date>=max5.first&&d.date<=max5.last)
 assert.equal(sum(values),max5.q)
 a+=text(95,1742,'十年中雨量最多的连续五天',40,ink,800,serif,'start')
 a+=text(96,1796,'2020 年 7 月 2 日至 6 日，共降水 '+mm(max5.q)+' 毫米。',27,ink,550,font,'start')
 a+=text(96,1841,'小暑首日占五天总量的 '+pct(values[4].q,max5.q)+'%。圆面积表示日降水量（毫米）。',23,muted,500,font,'start')
 a+=line(817,1700,817,1853,gold,1.2)+diamond(817,1780,7,gold)
 a+=line(859,1766,1656,1766,'#9C9F80',1.2,'stroke-dasharray="2 5"')
 const ds=values.map((d,i)=>{
   const x=941+i*157,cy=1766,r=33*Math.sqrt(d.q/1520)
   const c=i===4?hot:'#196B70'
   return text(x,1718,mm(d.q),28,c,700,num)+many(3,k=>ring(x,cy,r+3+k*3,c,1,'opacity="'+(.54-k*.16)+'"'))+
   dot(x,cy,r,i===4?grad('ruby'):grad('dropv'),'id="rain5-'+d.date+'"')+
   text(x,1829,'7 月 '+(2+i)+' 日',22,c,650,serif)
 }).join('')
 a+=ds
 a+=text(1175,1861,'夏至段',21,muted,600,serif)+line(903,1854,1114,1854,gold,1.1)+line(1233,1854,1444,1854,gold,1.1)+text(1569,1861,'小暑段',21,hot,600,serif)
 return a
}
function monthflowers(){
 let a=waves()
 const ordered=districts.slice().sort((a,b)=>+b[1]-a[1])
 a+=text(91,2046,'同一座城，七地雨量各有多少？',41,cream,800,serif,'start')
 a+=text(1662,2010,'2024 自然年   /   芜湖市水务局行政分区统计',25,paper,600,font,'end')
 a+=text(1662,2054,'全市平均 '+city[1]+' 毫米，较 2023 年偏多 '+city[3]+'%。',25,'#BDD8CC',500,font,'end')
 for(const [i,row] of ordered.entries()){
   const x=205+224*i,y=2182
   let jewel=ring(0,0,91,'#92B5A5',.9,'stroke-dasharray="2 4"')+ring(0,0,52,'#92B5A5',.9,'opacity=".5"')
   for(let m=0;m<12;m++){
    const ang=m*30,val=+row[5+m],h=val*.197,w=2+h*.154,col=m===5?'ruby':m===6?'petal2':'petal'+(i%2)
    const shape='M0 -12C'+(-w*1.62)+' '+(-12-h*.25)+' '+(-w*.88)+' '+(-12-h*.68)+' 0 '+fix(-12-h)+'C'+(w*.88)+' '+(-12-h*.68)+' '+(w*1.62)+' '+(-12-h*.25)+' 0 -12Z'
    jewel+=g(0,0,line(0,-11,0,-87,'#78ACAA',.9,'opacity=".57"')+diamond(0,-91,m===0?5.4:2.5,m===0?cream:'#8EB7AC')+pathD(shape,grad(col),'stroke="#FFEDBE" stroke-width=".72" id="month-'+i+'-'+(m+1)+'" data-mm="'+row[5+m]+'"')+line(0,-12,0,-12-h,cream,.9),ang)
   }
   jewel+=dot(0,0,11.7,'#155058','stroke="#FFDF96" stroke-width="1.5"')+dot(0,0,4.3,cream)
   a+=g(x,y,jewel)+text(x,2311,row[0],27,paper,700,serif)+text(x,2350,row[1],31,cream,600,num)
 }
 a+=text(C,2392,'花下为全年降水量（毫米）。从正上方的 1 月顺时针读，花瓣长度代表月降水量。七地均在 6 月达到峰值。',22,'#CCE3D8',400,font)
 a+=line(87,2412,1668,2412,'#729A92',1)
 a+=text(87,2454,'上图  Open-Meteo / ERA5（CC BY 4.0）格点估算、香港天文台历表，立春至次年立春前一日　｜　下图《2024 年芜湖市水资源公报》表 1、3',18.35,'#DEEBE2',400,font,'start')
 a+=text(1663,2454,'钱佳蕊   3230608320',22,cream,600,serif,'end')
 return a
}
function landscape(){
 let a='<defs>'+gradient('range0',['#A9CBBB','#4D988A','#195960','#073A4A'])+
 gradient('range1',['#D0D6B6','#66A597','#27696D','#124E54'])+
 gradient('range2',['#B2C2A9','#619B96','#246375','#113B53'])+gradient('dropv',['#65B8AA','#0D5B61'])+'</defs>'
 a+=rect(0,0,W,H,grad('ground'))+rect(39,24,W-78,1940,'none','stroke="#B6955E" stroke-width="1.6"')+rect(47,32,W-94,1940,'none','stroke="#B6955E" stroke-width=".9"')
 for(let x of [43,W-43])a+=g(x,28,rect(-9,-9,18,18,gold)+rect(-6,-6,12,12,paper)+rect(-3,-3,6,6,gold),45)
 a+=top(true)+section('十年雨谱',310,1360,mountainHead()+many(10,hills))+section('连续五日',1670,200,storm())+section('分区月量',1850,630.5,monthflowers())
 return a
}

async function writeArt(){
 const pixels=Buffer.alloc(470*470)
 for(let i=0;i<pixels.length;i++)pixels[i]=Math.floor(rand()*256)
 const tile=await sharp(pixels,{raw:{width:470,height:470,channels:1}}).png().toBuffer()
 const shared=defs(tile.toString('base64'))
 save(2,'视觉标记.csv',require('./marks.cjs'))
 const paint=(name,body,check)=>{
  const out='<svg xmlns="http://www.w3.org/2000/svg" width="1754" height="2480.5" viewBox="0 0 1754 2480.5"><title>雨落江城 · '+name+'</title>'+shared+body+rect(0,0,W,H,grad('dust'),'opacity=".063" style="mix-blend-mode:multiply" pointer-events="none"')+'</svg>'
  for(const [id,n] of Object.entries(check))assert.equal(out.split(id).length-1,n,id)
  save(6,name+'.svg',out)
  const gradients=body.startsWith('<defs>')?body.slice(0,body.indexOf('</defs>')+7):''
  for(const {name:key,y,h,body:layer} of parts.splice(0)){
   const data=layer.replace(/<image x="549"[^>]+\/>/,'')
   const content='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+h+'" viewBox="0 '+y+' '+W+' '+h+'"><title>'+key+'</title>'+shared.replace(/<pattern[^]*?<\/pattern>/,'')+gradients+data+'</svg>'
   save(4,'数据轨资产/'+key+'.svg',content)
  }
 }
 paint('上卷-伞上节气',parasol(),{'id="thread-':240,'class="peak"':10,'id="wave-':10,'id="term-':24,'id="wet-':24})
 paint('下卷-十年雨谱',landscape(),{'id="sun-':10,'id="valley-':240,'id="day-':3653,'id="month-':84})
}
writeArt()
