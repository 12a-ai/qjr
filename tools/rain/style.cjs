const {save,ink,paper,teal,red}=require('./layout.cjs')
const {compile}=require('../../07-通用视觉风格克隆系统/src/engine.mjs')
const pair=(zh,en)=>({zh,en})
const spec={
  A1:['套色版画式矢量插图，以色面叠印组织空间','Layered planes in a vector interpretation of a multicolor print'],
  B1:['纸白留底，深蓝定形，青色分层，暖朱只点高光','Paper white under dark blue structures, teal layers and sparse vermilion accents'],
  B2:['漫射平光，以远淡近浓交代纵深','Diffuse light with paler tones at greater depth'],
  B3:['横向铺陈，图像重心偏右，左侧向纸白渐隐','Horizontal composition with rightward mass and a fade to paper at left'],
  B4:['由大形过渡到小形，以细线连接两种尺度','Use fine lines to connect large masses and small forms'],
  C1:['细直线穿过平面剪影，局部水平短线留断口','Fine straight lines cross silhouettes with broken horizontal marks'],
  C2:['前景硬边，远景降低明度反差','Crisp foreground edges and restrained background contrast'],
  C3:['细节集中于结构交点，留白内不画纹理','Concentrate detail at structural joints and keep negative space clear'],
  C4:['净色矢量面叠少量透明薄层','Flat vector shapes with a few translucent washes'],
  D1:['新主体先简化外形，内部只补必要构造','Simplify new silhouettes and keep essential construction lines'],
  E1:['密集线簇和宽阔空白错开','Alternate fine line clusters with broad openings'],
  E2:['深色轮廓和暖色焦点保持间隔','Separate dark contours from warm accents'],
  E3:['斜线制造动势，水平线压住重心','Use diagonals for motion and horizontals for stability']
}
const profile={
  id:'QJR-JA-01',schema_version:'1.0',name:pair('青版叠色','Layered teal print'),status:'draft',
  sources:[{id:'SWATCH',location:'./风格试片.png',viewed:true}],excluded_source_elements:[],
  style:{
    rules:Object.fromEntries(Object.entries(spec).map(([key,row])=>[key,{state:'active',kind:'design_choice',confidence:null,source_ids:['SWATCH'],...pair(...row)}])),
    parameters:{palette:[paper,ink,teal,red].map((hex,i)=>({role:['dominant','secondary','secondary','accent'][i],hex,ratio:null})),negative_space:null,subject_area:null,light_temperature_k:null},
    anchors:['B1','B3','C1','C2','C4'],
    negative:[pair('写实反光和厚投影','Photoreal glare or heavy shadows'),pair('图案覆盖文字与数值','Pattern over text or numbers')],
    concise_zh:'纸白衬深蓝剪影，多层青色从远到近逐渐加深，少量暖朱点睛，画面横向展开，左侧留白，前景轮廓清楚，远处弱化反差，细斜线与水平断笔交织，保持色面平整，拒绝写实反光和厚重投影，禁止纹样进入标注区域'
  },
  bridge:{
    color:pair('以原明度关系重排固有色','Remap local colors by value'),
    material:pair('将材质翻译为断线疏密','Use broken line density for material'),
    space:pair('缩小画幅时先减纹理','Remove textures first at small sizes'),
    focus:{poster:pair('保留标题净空，视觉层不承担量值','Reserve clear title space and keep illustration nonquantitative'),
      space:pair('保持主体间距','Retain spatial intervals'),product:pair('保留轮廓与接缝','Keep contours and seams'),
      character:pair('保留动作轮廓','Preserve gesture'),typography:pair('保留字腔','Preserve counters')}
  }
}
const task={mode:'TEMPLATE',category:'poster',aspect_ratio:'297:420',series_anchor:pair('主题独立输入','Independent subject input'),frames:[Object.fromEntries(['subject','action','environment','detail','text','layout'].map(k=>[k,pair('由项目指定','Set by the project')]))]}
const out=compile(profile,task),r=out.results[0]
const code=obj=>['~~~json',JSON.stringify(obj,null,2),'~~~'].join('\n')
save(4,'风格提示词.md',[
  '# 青版叠色｜去内容化风格母版',
  '由本库 [07 编译器](../../../07-通用视觉风格克隆系统/src/engine.mjs) 从[一份双语配置](../../../tools/rain/style.cjs)输出。用于项目复用，保留主题插槽。试片由矢量程序直接绘制，未向图像模型发送以下模板，也未测试风格迁移。',
  '风格编号 QJR-JA-01。风格哈希 '+out.style_hash+'。','## 中文 JSON',code(r.zh_json),'## English JSON',code(r.en_json),'## 中文短版',r.zh_concise.template,'## 双语自然语言',r.natural_language.zh_template,r.natural_language.en_template
].join('\n\n')+'\n')
