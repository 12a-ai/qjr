const fs=require('node:fs'), path=require('node:path')
const {root,terms,calculate}=require('./data.cjs')
const {summary,years,blocks,quarters,total,round,mm}=calculate()
const W=1754,H=2480.5
const folder=n=>path.join(root,fs.readdirSync(root).find(f=>f.startsWith('0'+n+'-')))
const font='Noto Sans SC, Microsoft YaHei, sans-serif', serif='Noto Serif SC, SimSun, serif', num='Consolas, monospace'
const ink='#103849', teal='#157883', red='#BE452E', paper='#F9F7EF', dim='#46666C', grid='#B6CAC7'
const shades=['#E7EFEC','#CDE3DC','#9DCFC3','#549F9F','#21647A','#102F48']
const val=x=>Math.round(x*1000)/1000
const tag=(x,y,s,size=24,color=ink,weight=400,anchor='start',face=font,extra='')=>
  '<text x="'+val(x)+'" y="'+val(y)+'" font-family="'+face+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" text-anchor="'+anchor+'" '+extra+'>'+s+'</text>'
const line=(x,y,a,b,c,w=1,extra='')=>'<path d="M'+[x,y].map(val).join(' ')+'L'+[a,b].map(val).join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+extra+'/>'
const rect=(x,y,w,h,c,extra='')=>'<rect x="'+val(x)+'" y="'+val(y)+'" width="'+val(w)+'" height="'+val(h)+'" fill="'+c+'" '+extra+'/>'
const pathD=(d,c,extra='')=>'<path d="'+d+'" fill="'+c+'" '+extra+'/>'
const dot=(x,y,r,c,extra='')=>'<circle cx="'+val(x)+'" cy="'+val(y)+'" r="'+val(r)+'" fill="'+c+'" '+extra+'/>'
const svg=(content,w=W,h=H,title='雨落江城')=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img"><title>'+title+'</title>\n'+content+'\n</svg>\n'
const save=(n,file,content)=>{const dest=path.join(folder(n),file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,content)}
const paint=q=>[200,500,1000,1500,2500].filter(v=>q>=v).length
const left=150,step=62.5,X=i=>left+step*(i+.5)
module.exports={W,H,root,folder,save,tag,line,rect,dot,pathD,svg,ink,teal,red,dim,grid,paper,shades,font,serif,num,val,terms,summary,years,blocks,quarters,total,round,mm,paint,left,step,X}
