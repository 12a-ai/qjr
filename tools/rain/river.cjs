/* A decorative river panorama. No marks in this file encode measurements. */
const {W,tag,line,rect,dot,pathD,svg,save,ink,teal,red,paper,dim,serif,num,val}=require('./layout.cjs')
function river(){
  let seed=7284
  const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
  const wave=x=>Math.sin(x/60)+Math.sin(x/13)*.26+Math.cos(x/35)*.45
  let a='<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#C4DEDA"/><stop offset=".68" stop-color="#F5F3E5"/><stop offset="1" stop-color="#A0CBC5"/></linearGradient>'+
    '<linearGradient id="fog"><stop offset=".34" stop-color="'+paper+'"/><stop offset=".7" stop-color="'+paper+'" stop-opacity="0"/></linearGradient>'+
    '<linearGradient id="bottom" x2="0" y2="1"><stop offset=".8" stop-color="'+paper+'" stop-opacity="0"/><stop offset="1" stop-color="'+paper+'"/></linearGradient></defs>'
  a+=rect(0,0,W,504,'url(#sky)')+dot(1375,167,98,'#DC684C')
  for(let i=0;i<165;i++){
    const x=650+rand()*1180,y=rand()*320-130
    a+=line(x,y,x-17,y+56+rand()*55,'#FFFFFF',i%5===0?1.7:.9,'opacity=".45"')
  }
  for(let j=0;j<3;j++){
    let d='M600 355'
    for(let x=600;x<=1760;x+=5){
      const t=x+105*j
      const y=216+j*42+wave(t)*21+Math.cos(t/126)*29+rand()*8
      d+='L'+x+' '+val(y)
    }
    a+=pathD(d+'V355Z',['#B3CFCA','#8CB7B4','#6B9C9E'][j])
    for(let i=0;i<34;i++){
      const x=810+rand()*900,y=245+46*j+rand()*46
      a+=line(x,y,x+80*rand()+35,y,paper,rand()*4,'opacity=".36"')
    }
  }
  a+=rect(620,346,1140,150,'#C1DCD3')
  for(let j=0;j<295;j++){
    const x=760+rand()*1020,y=345+rand()*144
    a+=line(x,y,x+rand()*95+7,y,j%4===0?'#53898A':paper,rand()*2.6+.55,'opacity=".62"')
  }
  for(let j=0;j<55;j++){
    const x=1375+(rand()-.5)*118,y=349+rand()*110
    a+=line(x,y,x+rand()*60+2,y,j%3===0?'#EAA785':'#FDF4D7',rand()*3+.5)
  }
  const bridge='#356976'
  for(const [x,top] of [[1015,172],[1285,131]]){
    for(const side of [-1,1]){
      for(let i=0;i<14;i++) a+=line(x,top+6+i*4,x+side*(132-i*8),311,bridge,1.22)
      a+=pathD('M'+(x+side*3)+' '+top+'l'+side*2+' 0 L'+(x+side*14)+' 317 h-6Z',bridge)
    }
    a+=rect(x-4,top,8,55,bridge)+rect(x-10,284,20,4,bridge)
  }
  for(let x=740;x<1575;x+=55){
    if(x>1020&&x<1280)continue
    a+=rect(x-3.5,318,7,32,bridge)+rect(x-6,345,12,6,bridge)
  }
  for(let i=0;i<77;i++)a+=line(738+11*i,i%2?313:323,749+11*i,i%2?323:313,bridge,1.8)
  a+=rect(730,309,870,5,bridge)+rect(730,322,870,3,bridge)
  for(let x=750;x<1510;x+=28)a+=line(x,310,x,304,bridge,1)
  a+=line(745,305,1520,305,bridge,1.1)
  const land='#1D5361'
  function pagoda(cx,bottom){
    let p=''
    for(let k=0;k<7;k++){
      const y=bottom-k*17,w=36-k*2.45
      p+=rect(cx-w*.57,y-20,1.14*w,21,land)
      for(let u=-1;u<=1;u++)p+=rect(cx+u*.283*w-1.5,y-10,3,6,'#AEC8BE')
      p+=pathD('M'+(cx-w)+' '+(y-20)+' q'+(w*.3)+' 8 '+w+' -12 q'+(w*.7)+' 20 '+w+' 12 l-6 8 h-'+(2*w-12)+'Z',land)
      p+=line(cx-w*.72,y-12,cx+w*.72,y-12,paper,.7)
    }
    return p+line(cx,bottom-128,cx,bottom-151,land,2)+dot(cx,bottom-140,3,land)
  }
  a+=pagoda(1621,248)
  let coast='M1392 365'
  for(let x=1392;x<1770;x+=4){
    const y=354-110*Math.exp(-(((x-1648)/132)**2))+wave(x)*6-rand()*10
    coast+='L'+x+' '+val(y)
    if(rand()>.45){
      const r=rand()*10+4
      a+=line(x,y+6,x,y-r*1.55,land,2)+dot(x,y-r,r,land)+dot(x-6,y-r,5,land)
    }
  }
  a+=pathD(coast+'V381Q1620 367 1392 365Z',land)
  for(let i=0;i<45;i++){
    const x=1450+rand()*350,y=371+rand()*28
    a+=line(x,y,x+30+rand()*110,y,land,1.5+rand()*3,'opacity=".6"')
  }
  a+=rect(0,0,W,504,'url(#fog)')+rect(0,0,W,504,'url(#bottom)')
  for(const [x,y,s] of [[1120,135,1.1],[1180,116,.76],[1159,157,.64],[1212,145,.46],[1470,90,.73]]){
    a+='<path transform="translate('+x+' '+y+') scale('+s+')" d="M-18 -6 Q-5 -6 0 0 Q8 -11 20 -10 Q9 -7 0 5Q-6 -3 -18 -6Z" fill="'+ink+'"/>'
  }
  a+=pathD('M1060 419 Q1120 433 1235 415 L1221 431 Q1150 438 1080 432Z',ink)
  a+=pathD('M1092 422 q7 -34 21 -32 l42 -1 q14 0 15 32Z',ink)
  for(let x=1100;x<1150;x+=8)a+='<path d="M'+x+' 422 q2 -23 14 -31" fill="none" stroke="#88ABA2" stroke-width="1.5"/>'
  a+=dot(1197,392,5,ink)+pathD('M1182 421 L1191 400 Q1195 393 1202 401 L1209 420Z',ink)+line(1191,404,1235,444,ink,2.5)
  a+=line(1197,373,1197,405,ink,1.5)+pathD('M1167 389 Q1196 357 1226 389 Q1220 385 1213 389 Q1205 385 1197 389 Q1190 385 1181 389 Q1174 385 1167 389Z',red)
  for(let i=0;i<30;i++){
    const x=1064+rand()*158,y=436+rand()*15
    a+=line(x,y,x+rand()*52,y,land,1.6,'opacity=".43"')
  }
  return a
}
const hero=river()
const seal=rect(755,138,49,101,red,'rx="4"')+rect(759,142,41,93,'none','stroke="'+paper+'" stroke-width="1.5"')+
  tag(779.5,182,'芜',31,paper,700,'middle',serif)+tag(779.5,222,'湖',31,paper,700,'middle',serif)
const title=tag(91,83,'安徽  /  芜湖      ·      节气雨历',24,teal,600,'start',undefined,'letter-spacing="4"')+
  tag(83,254,'雨落江城',152,ink,900,'start',serif,'letter-spacing="10"')+seal+
  tag(94,328,'二十四节气视角下芜湖降水变化的信息可视化设计',30,ink,500)+
  line(95,368,154,368,red,4)+tag(95,428,'2016 — 2025',40,ink,700,'start',num)+tag(390,426,'十个立春周期',26,dim,500)
save(4,'画风轨资产/江岸.svg',svg(hero,W,504,'江岸 · 非定量插图'))
save(4,'画风轨资产/题名与印章.svg',svg(title,880,475,'题名与印章'))
save(4,'风格试片.svg',svg(hero+title+rect(0,504,W,126,paper)+tag(92,582,'江岸青版    /    色阶试样',27,ink,600)+
  [paper,ink,teal,red,...require('./layout.cjs').shades].map((c,i)=>rect(510+i*113,542,102,51,c,'stroke="#B6CAC7"')).join(''),W,630,'题头与色阶试片'))
