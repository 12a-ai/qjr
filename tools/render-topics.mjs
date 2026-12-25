import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {dirname,relative,resolve} from 'node:path';
const root=resolve('.');
const cs=JSON.parse(await readFile('tools/case-catalog.json','utf8')).cases;
const gestaltCatalog=JSON.parse(await readFile('tools/gestalt-catalog.json','utf8'));
const gs=gestaltCatalog.entries,crossRefs=gestaltCatalog.crossCaseReferences??[];
const tags=(await readdir('02-信息图形类型案例',{withFileTypes:true})).filter(d=>d.isDirectory()).map(d=>d.name).sort();
const overview=c=>`${c.caseDirectory??`02-信息图形类型案例/${tags[c.tag-1]}/CASE-${String(c.number).padStart(4,'0')}-${c.slug}`}/00-案例概览与原图来源.md`;
const rel=(from,to)=>{let p=relative(dirname(resolve(root,from)),resolve(root,to)).replaceAll('\\','/');return p.startsWith('.')?p:'./'+p;};
const put=async(p,s)=>{await mkdir(dirname(p),{recursive:true});await writeFile(p,s.trimEnd()+'\n');};
for(const e of gs){
 const p=`04-Gestalt视觉组织原则/02-案例分析/${e.id}-${e.key}.md`,c=cs.find(c=>c.id===e.canonicalCaseId),v=e.viewEvidence;
 await put(p,`# ${e.id}｜${e.title}

原则：[${e.ruleName}](../01-规则定义/${e.ruleFile})。例子性质：${e.key.startsWith('symme')||e.key.startsWith('paral')?'已发表教材的正例／边界对照条件；同源两图不称两项独立实验':c?'真实作品的知觉分析':'已发表知觉演示图／动画；不是本稿自创教学设例'}。

${c?`原图、作者、授权和基础数据统一见[${c.id}唯一案例](${rel(p,overview(c))})；本页不重复存图。`:`![${e.title}（来源外链）](${e.imageUrl})\n\n作者：${e.author}。授权：${e.rights}。来源：[原页](${e.sourceUrl})。`}

## 实际观察

${e.observation}

已于${e.viewedAt}查看。副本尺寸${v.width}×${v.height}px；SHA-256：${v.sha256}。${v.pages?`图像页／帧数${v.pages}，帧时长${v.delay?.join('、')??'—'}毫秒；查看范围：${v.scope}。`:v.kind} 哈希对应研究副本，缓存不入库，不冒充原始文件哈希。

## 知觉解释

${e.interpretation}

## 限制与可能反例

${e.limit}

观察、解释与效果测量分别记录。原作存在这个结构，不代表本稿已测得读者更快、更准或更喜欢。

## 可执行对照与回写

${e.change}

反馈路由：若受众结果与解释不符，保留答卷和刺激版本，回写[规则定义](../01-规则定义/${e.ruleFile})及[经验记录](../04-经验记录/经验登记模板.md)。本稿当前仅完成观察建档，实验结果为空。`);
}
const p='04-Gestalt视觉组织原则/02-案例分析/README.md';
let text='# Gestalt案例分析｜13项各2例\n\n2026-12-03收录26份先看图再分析的档案。真实作品引用02唯一CASE；纯知觉示例直接在本专题登记。出版社演示的两个条件分别标明正例或边界反例，不称两项独立研究；动画保留原GIF外链和帧信息。没有受众实验结果。\n\n| 原则 | 例1 | 例2 |\n|---|---|---|\n';
for(let n=1;n<=13;n++){const es=gs.filter(e=>e.rule===n);text+=`| G${String(n).padStart(2,'0')} ${es[0].ruleName} | ${es.map(e=>`[${e.title}](./${e.id}-${e.key}.md)`).join(' | ')} |\n`;}
if(crossRefs.length)text+='\n## 已确认的跨库补充案例\n\n| 案例ID | 对应本地原则 | 专题入口 | 计数与证据边界 |\n|---|---|---|---|\n'+crossRefs.map(e=>`| ${e.canonicalCaseId} | ${e.ruleReferences.map(r=>'G'+String(r.rule).padStart(2,'0')).join('、')} | [唯一专题分析](${rel(p,e.analysisFile)}) | ${e.counting} |`).join('\n')+'\n';
await put(p,text+'\n[概念总览](../00-概念与规则总览.md)｜[机器登记](../../tools/gestalt-catalog.json)');
for(let n=1;n<=13;n++){
 const es=gs.filter(e=>e.rule===n),f='04-Gestalt视觉组织原则/01-规则定义/'+es[0].ruleFile;
 const old=await readFile(f,'utf8'),marker='\n## 2026-12-03真实案例回写';
 const at=old.indexOf(marker),rest=at<0?'':old.slice(at+marker.length),next=rest.search(/\n## /),suffix=next<0?'':rest.slice(next);
 await put(f,(at<0?old:old.slice(0,at))+marker+'\n\n'+es.map(e=>`- [${e.id} ${e.title}](../02-案例分析/${e.id}-${e.key}.md)：${e.limit}`).join('\n')+'\n\n这些是图面观察和有条件解释；对照方案尚未实施，不将个案结构写成普遍因果结论。'+suffix);
}
const iso=cs.filter(c=>c.tag===18),isoIndex='03-ISOTYPE信息图/03-案例研究/README.md';
await put(isoIndex,`# ISOTYPE真实案例研究｜${iso.length}例\n\n${iso.length}件作品均已查看原图，图像和基础数据只在02唯一CASE登记；本专题研究转译，不复制存图。用户新提供的《Our Jobs Change》和《Population and Live Stock》分别为ISO-06与ISO-07。\n\n| ID | 作品与转译入口 | 研究重点 |\n|---|---|---|\n`+iso.map((c,i)=>`| ISO-${String(i+1).padStart(2,'0')} | [${c.title}](./ISO-${String(i+1).padStart(2,'0')}-${c.key}.md) | ${c.iso} |`).join('\n')+'\n\n婚姻图、就业结构图及人口牲畜图使用明确单位；就业结构为百分比，人口牲畜为绝对数量。道路和饮水图研究非统计语义；人体投影图讨论规则边界；世界贸易图保留未读清的图例缺口。残缺图符无明确分数时仅给区间，不将任何图示复算冒称L0历史原始表。');
const inspired=cs.filter(c=>c.relatedStudies?.isotype?.kind==='inspired');
if(inspired.length){const previous=await readFile(isoIndex,'utf8');await put(isoIndex,previous+'\n## 形式借鉴边界索引\n\n| 关联CASE | 类别 | 分析入口 | 边界 |\n|---|---|---|---|\n'+inspired.map(c=>`| ${c.id} | ISOTYPE-inspired | [图符分析](${rel(isoIndex,dirname(overview(c))+'/'+c.relatedStudies.isotype.analysisFile)}) | 不计为新增历史／方法级案例；原图只存02 |`).join('\n'));}
for(const [i,c] of iso.entries()){
 const p=`03-ISOTYPE信息图/03-案例研究/ISO-${String(i+1).padStart(2,'0')}-${c.key}.md`;
 await put(p,`# ISO-${String(i+1).padStart(2,'0')}｜${c.title}

[${c.id}唯一原图与来源](${rel(p,overview(c))})。本专题不另存图片与数据。

## 对象—抽象—配置—读图

${c.iso}

## 观察与反例

${c.observations.join('\n\n')}

## 方法回写

${c.lesson}

统计表达先查单位与近似；非统计表达先查对象词汇与配置；特定历史作品的图符形状不能自动提升为现行ISO标准。实际理解测试尚未实施。[返回索引](./README.md)`);
}
console.log(`Rendered ${gs.length} Gestalt analyses and ${iso.length} ISOTYPE method studies.`);
