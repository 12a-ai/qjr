import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {dirname,relative,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const catalog=JSON.parse(await readFile(resolve(root,'tools/case-catalog.json'),'utf8'));
const caseRoot='02-信息图形类型案例';
const tags=(await readdir(resolve(root,caseRoot),{withFileTypes:true})).filter(d=>d.isDirectory()&&/^\d\d-/.test(d.name)).map(d=>d.name).sort();
const md=s=>String(s??'').replace(/\|/g,'\\|').replace(/\r?\n/g,' ');
const table=(heads,rows)=>'| '+heads.map(md).join(' | ')+' |\n|'+heads.map(()=>'---').join('|')+'|\n'+rows.map(r=>'| '+r.map(md).join(' | ')+' |').join('\n')+'\n';
const link=(from,to)=>{let p=relative(dirname(resolve(root,from)),resolve(root,to)).replaceAll('\\','/');return p.startsWith('.')?p:'./'+p;};
const put=async(p,t)=>{await mkdir(dirname(resolve(root,p)),{recursive:true});await writeFile(resolve(root,p),t.trimEnd()+'\n');};
const csv=(headers,rows)=>headers.join(',')+'\n'+rows.map(r=>headers.map(h=>'"'+String(r[h]??'').replaceAll('"','""')+'"').join(',')).join('\n')+'\n';
const overview=c=>`${c.caseDirectory??`${caseRoot}/${tags[c.tag-1]}/CASE-${String(c.number).padStart(4,'0')}-${c.slug}`}/00-案例概览与原图来源.md`;
for(const c of catalog.cases){
 const base=dirname(overview(c)).replaceAll('\\','/');
 const keys=[...new Set(c.data.flatMap(Object.keys))];
 const rows=c.data.map((r,i)=>({record_id:`${c.id}-R${String(i+1).padStart(3,'0')}`,...r}));
 await put(base+'/02-基础数据集.csv',csv(['record_id',...keys],rows));
 const overviewText=`# ${c.id}｜${c.title}

${c.imageFile?`![${c.title}（用户提供原图，原样归档）](./${c.imageFile})`:c.imageUrl?`![${c.title}（原站外链）](${c.imageUrl})`:`动态作品请打开[作者原站](${c.sourceUrl})查看；本仓库不复制研究截图。`}

## 来源与观看记录

${table(['字段','登记'],[
 ['作者／制作',c.author],['作品或来源登记日期',c.year],['来源页',`[${c.sourceLinkLabel??'原始来源与版本说明'}](${c.sourceUrl})`],['资源文件',c.sourceTitle??'作者／馆藏项目展示'],['授权与保存',c.rights+(c.imageFile?'；用户图像原样归档，版权仍归原权利人':'；本次仅外链，不把第三方图像纳入仓库授权')],['许可链接',c.licenseUrl?`[来源登记许可](${c.licenseUrl})`:'未另核定；遵守来源页说明'],['查看日期',c.viewedAt],['实际查看副本',`${c.viewEvidence.kind}；${c.viewEvidence.width} × ${c.viewEvidence.height}px；${c.viewEvidence.filename}`],['查看副本SHA-256',c.viewEvidence.sha256],['哈希边界',c.viewEvidence.cache],['完整度',c.dataCompleteness]])}

## 先看图的观察

${c.observations.map((s,i)=>`${i+1}. ${s}`).join('\n')}

## 研究问题与入口

${c.question}

主逻辑：**${c.logic}**。标签：${c.tags.map(t=>`${String(t).padStart(2,'0')} ${tags[t-1].split('-').slice(1).join(' ')}`).join('、')}。同一作品只有本档一处；其他标签及专题通过链接引用。

[基础逻辑](./01-基础逻辑分析.md)｜[基础数据与血缘](./02-基础数据集.md)｜[CSV](./02-基础数据集.csv)｜[统计图形](./03-统计图形分析.md)｜[视觉编码](./04-视觉编码分析.md)｜[视觉叙事](./05-视觉叙事分析.md)｜[信息轮盘](./08-信息轮盘测定.md)

${c.iso?'[ISOTYPE转译](./06-ISOTYPE转译分析.md)\n\n':''}## 可迁移结论

${c.lesson}

证据状态：来源图像已查看，局部转录已登记；未取得的数据、字体参数与受众结果保持未知。分析为qjr独立撰写，不复制参考仓库案例正文。`;
 await put(overview(c),overviewText);
 await put(base+'/01-基础逻辑分析.md',`# ${c.id}｜基础逻辑分析

## 主逻辑与反事实

选择 **${c.logic}**：${c.logicReason}

具体依据：${c.observations[0]}

辅助关系与边界：${c.logicCounterexample} ${c.observations[1]}

本分类是课程五分法的工作判断；流程和循环纳入广义编年时，表示先后关系，不自动具有实测时长。表现形式标签不替代主逻辑。

## 关系、字段与推断

本案登记字段为 ${keys.map(k=>'`'+k+'`').join('、')}；粒度限定在[基础数据](./02-基础数据集.md)中的可核对条目。${c.observations[2]}

规则回写：${c.lesson}

[原图与观察](./00-案例概览与原图来源.md)｜[五类定义](${link(base+'/01-基础逻辑分析.md','01-信息图形数据逻辑')})`);
 const fieldRows=keys.map(k=>[k,c.data.some(r=>typeof r[k]==='number')?'数值':'文本','图面／来源说明中可辨字段；译名与本稿位置描述分别列，不自动等同原始记录']);
 await put(base+'/02-基础数据集.md',`# ${c.id}｜基础数据集与血缘

## 数据身份

这是 **L1图面／来源方法说明的局部转录**，不是L0原始业务、历史或实验记录；也不是从图片反推的完整数据。${c.stats}

[机器可读CSV](./02-基础数据集.csv)。空单元格表示本行不适用或未提供该字段，不能当作0。主键record_id每行唯一，不把类别名称当测量值；精度以图面可见口径为限。

${table(['dataset_id','data_level','source_dataset_id','record_grain','transformation','evidence_status','source_reference'],[
 [c.id+'-L0','L0','—','作者原始记录','未取得，不生成替代文件','未取得',c.sourceUrl],
 [c.id+'-L1','L1',c.id+'-SOURCE','一条可辨标签、阶段、类别或图上标数','逐图人工观察与局部转录；不估读模糊数字','已观察，局部转录','00-案例概览与原图来源.md'],
 [c.id+'-L2','L2',c.id+'-L1',c.key==='mixed-dubois'||c.key==='iso-marriage'?'一项图示复算':'本次未生成','公式与结果若有均在下节；不隐式补全','不含独立原始证据','本页复算'],
 [c.id+'-L3','L3',c.id+'-SOURCE','查看副本像素尺寸与文件指纹','读取图像文件元数据与SHA-256','已记录副本尺寸；未量图形面积、HEX或字号','00-案例概览与原图来源.md']])}

## 字段字典

${table(['字段','类型','含义与边界'],[['record_id','文本','本稿局部转录行唯一标识'],...fieldRows])}

## 已转录内容

${table(keys,c.data.map(r=>keys.map(k=>r[k]??'未提供／不适用')))}

## 复算与缺口

${c.key==='mixed-dubois'?'L2：3316 − 2512 = 804人；804 / 2512 × 100 = 32.006369…%，保留两位小数为32.01%。原表尚未取得，结论只对应图面两时点标数。':c.key==='iso-marriage'?'L2：5×100000=500000；3×100000=300000；8×100000=800000；5×100000=500000人/年。这是重复图符的近似复算，不是原始登记表精确总计；多年时期不自动乘年数。':'本次没有足够原始量值支持新的统计计算；不从装饰面积、任意像素长短或词云字号倒推原始数值。'}

${c.geo?'地理主逻辑另分四层：图面底图／投影是基础几何；标签对象是空间对象层；类别或标数是属性层；箭头／连线／映射是关系层。当前未取得可下载坐标、投影参数或完整拓扑，CSV只保存可辨条目，不伪造GeoJSON或经纬度。':''}

原始全表、模糊标注、版本或口径缺口，以[图像来源和观察](./00-案例概览与原图来源.md)为准。`);
 await put(base+'/03-统计图形分析.md',`# ${c.id}｜统计图形分析

## 读什么，怎样读

${c.stats}

图形证据：${c.observations[1]}

## 尺度与计算检查

先问数值是否存在、单位与分母是否明确，再决定能否比较长度、面积、颜色或数量。${c.observations[2]}

${c.key==='title-5'?'极面积特别检查：等角度扇区A=θr²/2，因此面积随r²变化；给定A时应由平方根确定r。重叠色区各从共同中心读，不将表面可见色带面积直接当整类总量。':'本稿不以没有零起点为由一律判错；柱长、面积等须审查零基线，时间轴、折线或对数坐标则须说明任务和标注。'}

改进建议：${c.lesson}

这些是读图与设计建议，未进行受众比较实验。[转录与复算](./02-基础数据集.md)｜[统计图形与数据规范](${link(base+'/03-统计图形分析.md','05-统计图形与数据规范/README.md')})`);
 await put(base+'/04-视觉编码分析.md',`# ${c.id}｜视觉编码分析

${table(['通道／组件','可见证据','检查重点'],c.encoding.map(e=>[e.channel,e.evidence,'先保持对象关系、标注和读取顺序，再讨论风格']))}

## 色彩与文字角色

按五个功能层检查画布底色、基准上下文色、核心强调色、数据编码色和结构辅助色。同一色可承担多种作用，需逐案说明。为避免与数据层L0—L3混淆，本稿色彩职能用C1—C5；对应老师的色彩层L1—L5。上表为图面观察，未采样HEX，未识别字体文件，未测字号。T1主标题、T2导语、T3分区标题、T4核心大数字、T5数据标签与刻度、T6正文与批注、T7图例与来源分别记录；原作未出现的角色不补造。

具体字形与排版观察：${c.typography}

本案编码边界：${c.observations[2]}

## 向新设计迁移

${c.lesson}

先写字段—变量—通道映射，再选直接、情境或隐喻表达；不为模仿风格改变真实大小、位置或拓扑。未生成新图，未声称视觉还原验收已通过。

[视觉编码规范](${link(base+'/04-视觉编码分析.md','08-视觉编码系统/README.md')})｜[原图](./00-案例概览与原图来源.md)`);
 await put(base+'/05-视觉叙事分析.md',`# ${c.id}｜视觉叙事分析

## 读者问题

${c.question}

## 宏观—中观—微观

宏观：用${c.logic}组织整幅，核心结论是“${c.lesson}”。

中观：${c.readPath[0]}

微观：${c.readPath[1]}

读取路径依据画面位置、线索和标注提出，未经眼动、点击或访谈检验，不写成所有读者的真实视线路径。

## 表达与边界

${c.observations[2]}

反例回写：如果更换布局使读者把辅助关系误当主关系，应修订结构或标签；不能只增加装饰来解决。具体理解问题见[信息轮盘](./08-信息轮盘测定.md)。

[叙事规范](${link(base+'/05-视觉叙事分析.md','09-视觉叙事系统/README.md')})｜[主逻辑](./01-基础逻辑分析.md)`);
 const poles=['抽象（概念化）','模拟（具象）','实用（功能）','修饰（装饰）','致密','稀疏','多维','一维（单维）','创新（独特性）','通用（普遍性）','简洁（清晰）','冗余（深度）'];
 const poleEvidence=[
  '核对符号、几何与约定色承担的核心信息：'+c.observations[1],
  '核对物体外形、照片或空间模拟；未按像素占比评分：'+c.observations[0],
  '核对读数、单位、图例和口径是否支撑任务：'+c.stats,
  '核对插画、肌理及造型的丰富度；是否有益另判：'+c.observations[0],
  `本次只局部转录${c.data.length}条，不能据此代表全图数据密度；核对记录量与视觉拥挤是否一致。`,
  '核对留白与对象间隔；本次未量留白面积：'+c.observations[0],
  '核对独立变量及跨视图联系，不能用面板数替代维度：'+c.observations[1],
  '区分单一关系与孤立并列模块；主逻辑判断见01文件：'+c.logicReason,
  '需要同类作品和受众参照，不能从历史声望推分；先核读图规则：'+c.stats,
  '核对受众是否熟悉本图的基本语法，尚无访谈证据：'+c.observations[1],
  '核对删减后能否保留核心关系；精炼不等于缺必要说明：'+c.lesson,
  '核对图形、标数、图例和正文是否重复承载同一信息：'+c.observations[1]
 ];
 await put(base+'/08-信息轮盘测定.md',`# ${c.id}｜信息轮盘证据与待实测表

依据参考仓库2026-12-03规则：六组十二个端点**各自独立1—5分**，两端不做零和互补。正式人工评分尚未开展；本页只提供观察证据，不生成伪雷达图或平均分。

${table(['端点','人工正式分','证据与核查动作'],poles.map((p,i)=>[p,'待实测',poleEvidence[i]]))}

每项正式分均需另记评分者、日期、任务、受众、评分理由与证据。创新／通用需要针对具体受众；不能从作者声望直接打高分。程度强弱与是否合适分栏；数据致密与视觉拥挤分开讨论。本次没有数据／墨水像素面积计数。

## 四个理解检查问题

1. 主题是什么？核对入口：[逻辑分析](./01-基础逻辑分析.md)。
2. 展示了哪些现象与参数？请指出一项对象—编码对应。核对入口：[编码证据](./04-视觉编码分析.md)。
3. 强调的部分有哪些变化？没有变化变量时，请说明强调了什么，避免强造趋势。核对入口：[数据身份](./02-基础数据集.md)。
4. 哪些信息是可核对观察，哪些属于作者评论或本稿解释？核对入口：[原图观察](./00-案例概览与原图来源.md)，并检查“${c.lesson}”的证据边界。

以上是测试题与评分核对入口，**不是受众答卷或正确率结果**。5分钟与2周记忆测试未实施，样本数、时长、正确率及回忆结果均不预填。

[正式量表与实施方法](${link(base+'/08-信息轮盘测定.md','10-信息轮盘测定/README.md')})`);
 if(c.iso)await put(base+'/06-ISOTYPE转译分析.md',`# ${c.id}｜ISOTYPE转译分析

${c.iso}

## 转译而非只看外观

图面观察：${c.observations[0]} ${c.observations[1]}

对象抽象、符号词汇、关系配置、单位与图例分别检查；非统计符号不强造固定计数单位。历史语境与现代ISO标准分开。${c.observations[2]}

可迁移规则：${c.lesson}

[唯一原图档案](./00-案例概览与原图来源.md)｜[专题方法](${link(base+'/06-ISOTYPE转译分析.md','03-ISOTYPE信息图/00-ISOTYPE概念与方法.md')})`);
 for(const [file,content] of Object.entries(c.analysisOverrides??{})){
  if(!/^(?:0[0-9]-[^/\\]+\.md)$/.test(file))throw new Error('Unsafe case override: '+file);
  await put(base+'/'+file,content);
 }
}
const indexPath=caseRoot+'/案例索引.md';
await put(indexPath,`# 真实作品与标签覆盖索引

${catalog.reviewDate}：**${catalog.cases.length}件独立作品，${catalog.cases.reduce((n,c)=>n+c.tags.length,0)}个标签引用**。01—17每项至少2例；18方法标签${catalog.cases.filter(c=>c.tag===18).length}例；03专题引用相同作品，不重复存图。${catalog.cases.filter(c=>c.tags.length>1).length}件作品设有跨标签入口，全部引用唯一CASE，不增加独立作品计数。所有新增分析均先看图；来源元数据与实际查看副本指纹随档登记。局部转录不冒称完整原始数据。

${table(['全局ID','作品','主逻辑','检索标签'],catalog.cases.map(c=>[c.id,`[${c.title}](${link(indexPath,overview(c))})`,c.logic,c.tags.map(t=>String(t).padStart(2,'0')).join('、')]))}

[机器可读登记](${link(indexPath,'tools/case-catalog.json')})｜[接入记录](./案例接入记录.md)。本索引不含07的fixture，不把理论教学设例算作案例。`);
for(let t=1;t<=18;t++){
 const dir=tags[t-1],p=caseRoot+'/'+dir+'/案例/README.md',cs=catalog.cases.filter(c=>c.tags.includes(t));
 await put(p,`# ${dir}｜案例入口

现收录${cs.length}例${t===18?'ISOTYPE方法研究':'该表现形式作品'}。一个作品一处建档；下表注明主归档位置，交叉引用不算新增作品。

${table(['ID','原图与分析','归档方式'],cs.map(c=>[c.id,`[${c.title}](${link(p,overview(c))})`,c.tag===t?'本标签唯一档案':`交叉引用${String(c.tag).padStart(2,'0')}，不重存`]))}

[标签定义](../00-标签说明.md)｜[全库索引](${link(p,indexPath)})`);
}
console.log(`Rendered ${catalog.cases.length} canonical cases and 18 tag indexes.`);
export {overview,tags};
