import {readFile,readdir,stat} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const wheelAxes=[['抽象','模拟'],['实用','修饰'],['致密','稀疏'],['多维','一维'],['创新','通用'],['简洁','冗余']];
export function validateHumanWheel(wheel){
 const errors=[];
 if(!wheel?.source?.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(wheel?.confirmedDate??''))errors.push('human wheel requires explicit source and confirmation date');
 if(!/^[^/\\]+\.csv$/.test(wheel?.csvFile??''))errors.push('human wheel requires safe CSV filename');
 const rows=wheel?.ratings??[];
 if(rows.length!==12)errors.push('human wheel requires 12 independent endpoints');
 const seen=new Set();
 for(const r of rows){
  const key=`${r.axis}-${r.side}`,side=['左端','右端'].indexOf(r.side);
  if(seen.has(key))errors.push('human wheel duplicate endpoint');seen.add(key);
  if(!Number.isInteger(r.axis)||r.axis<1||r.axis>6||side<0||wheelAxes[r.axis-1]?.[side]!==r.endpoint)errors.push('human wheel invalid endpoint identity');
  if(!Number.isInteger(r.score)||r.score<1||r.score>5)errors.push('human wheel score outside 1–5');
 }
 return errors;
}

export function validateCatalog(catalog,gestalt){
 const errors=[],seenIds=new Set(),seenWorks=new Set(),cases=catalog.cases??[],entries=gestalt.entries??[];
 for(const c of cases){
  const name=c.id??'unknown';
  if(seenIds.has(c.id))errors.push('Duplicate case ID: '+name);seenIds.add(c.id);
  const work=c.imageFile?'sha256:'+c.viewEvidence?.sha256:c.imageUrl??c.sourceUrl;if(seenWorks.has(work))errors.push('Duplicate canonical artwork: '+name);seenWorks.add(work);
  if(c.imageFile&&!/^[^/\\]+\.(png|jpg|jpeg|gif|webp)$/i.test(c.imageFile))errors.push(name+': unsafe image filename');
  for(const field of ['title','sourceUrl','author','rights','logic','logicReason','stats','lesson','typography'])if(typeof c[field]!=='string'||!c[field].trim())errors.push(`${name}: missing ${field}`);
  if(!['编年型','层级型','编目型','字母表型','地理型'].includes(c.logic))errors.push(name+': invalid primary logic');
  if(c.datasetLevel!=='L1')errors.push(name+': image transcription must be L1');
  if(!/^\d{2}-CASE-\d{4}$/.test(c.id)||c.id!==String(c.tag).padStart(2,'0')+'-CASE-'+String(c.number).padStart(4,'0'))errors.push(name+': malformed global ID');
  if(!/^[a-z0-9-]+$/.test(c.slug))errors.push(name+': unsafe slug');
  if(c.caseDirectory&&(!c.caseDirectory.startsWith(`02-信息图形类型案例/${String(c.tag).padStart(2,'0')}-`)||c.caseDirectory.split('/').length!==4||!c.caseDirectory.endsWith(`/案例/CASE-${String(c.number).padStart(4,'0')}-${c.slug}`)||c.caseDirectory.includes('..')||c.caseDirectory.includes('\\')))errors.push(name+': unsafe case directory');
  if(c.humanWheel)errors.push(...validateHumanWheel(c.humanWheel).map(s=>name+': '+s));
  if(!Array.isArray(c.tags)||!c.tags.includes(c.tag)||new Set(c.tags).size!==c.tags.length||c.tags.some(t=>!Number.isInteger(t)||t<1||t>18))errors.push(name+': invalid tags');
  if(!Array.isArray(c.data)||!c.data.length)errors.push(name+': missing transcription');
  if(!Array.isArray(c.observations)||c.observations.length<3||c.observations.some(s=>typeof s!=='string'||!s.trim()))errors.push(name+': missing actual observations');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(c.viewedAt)||!c.viewEvidence?.scope||!/^[0-9a-f]{64}$/.test(c.viewEvidence?.sha256??'')||!(c.viewEvidence?.width>0&&c.viewEvidence?.height>0))errors.push(name+': missing viewed-image evidence');
  for(const r of c.data??[])for(const [k,v] of Object.entries(r))if(v!==null&&!['string','number','boolean'].includes(typeof v))errors.push(`${name}: non-atomic data ${k}`);
 }
 for(let t=1;t<=18;t++){const n=cases.filter(c=>c.tags?.includes(t)).length;if(n<(t===18?5:2))errors.push(`Tag ${t} has ${n} cases`);}
 const ge=new Set();for(const e of entries){
  if(ge.has(e.id))errors.push('Duplicate Gestalt ID: '+e.id);ge.add(e.id);
  for(const k of ['observation','interpretation','limit','change'])if(!e[k])errors.push(e.id+': missing '+k);
  if(e.canonicalCaseId&&!seenIds.has(e.canonicalCaseId))errors.push(e.id+': unknown canonical case');
  if(!e.canonicalCaseId&&!e.imageUrl)errors.push(e.id+': missing stimulus source');
  if(!/^[0-9a-f]{64}$/.test(e.viewEvidence?.sha256??''))errors.push(e.id+': missing view hash');
  if([10,11].includes(e.rule)&&(!(e.viewEvidence?.pages>1)||!e.viewEvidence?.scope?.includes('帧')||!e.viewEvidence?.delay?.some(v=>v>0)))errors.push(e.id+': dynamic principle requires temporal evidence');
 }
 for(let r=1;r<=13;r++)if(entries.filter(e=>e.rule===r).length<2)errors.push(`G${r} lacks two examples`);
 return errors;
}

export function parseCsv(text){
 const rows=[];let row=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
  else if(c===','&&!quoted){row.push(field);field='';}
  else if(c==='\n'&&!quoted){row.push(field.replace(/\r$/,''));rows.push(row);row=[];field='';}
  else field+=c;
 }
 if(quoted)throw new Error('Unclosed CSV quote');if(row.length||field){row.push(field);rows.push(row);}
 return rows;
}

export async function checkRepository(root){
 const cat=JSON.parse(await readFile(resolve(root,'tools/case-catalog.json'),'utf8')),g=JSON.parse(await readFile(resolve(root,'tools/gestalt-catalog.json'),'utf8'));
 const errors=validateCatalog(cat,g),tags=(await readdir(resolve(root,'02-信息图形类型案例'),{withFileTypes:true})).filter(d=>d.isDirectory()).map(d=>d.name).sort();
 let csvRows=0;
 for(const c of cat.cases){
  const base=c.caseDirectory?resolve(root,c.caseDirectory):resolve(root,'02-信息图形类型案例',tags[c.tag-1],`CASE-${String(c.number).padStart(4,'0')}-${c.slug}`);
  for(const file of ['00-案例概览与原图来源.md','01-基础逻辑分析.md','02-基础数据集.md','02-基础数据集.csv','03-统计图形分析.md','04-视觉编码分析.md','05-视觉叙事分析.md','08-信息轮盘测定.md',...(c.iso?['06-ISOTYPE转译分析.md']:[])]){
   try{const s=await readFile(resolve(base,file),'utf8');if(/undefined|\[object Object\]/.test(s))errors.push(c.id+': unresolved value in '+file);}
   catch{errors.push(c.id+': missing '+file);}
  }
  if((await readdir(base,{withFileTypes:true})).some(d=>d.isDirectory()))errors.push(c.id+': CASE files must be flat');
  if(c.imageFile){
   try{const bytes=await readFile(resolve(base,c.imageFile));if(createHash('sha256').update(bytes).digest('hex')!==c.viewEvidence.sha256)errors.push(c.id+': archived image hash differs from viewed attachment');}
   catch{errors.push(c.id+': missing archived user image');}
  }
  const csv=parseCsv(await readFile(resolve(base,'02-基础数据集.csv'),'utf8')),header=csv.shift(),keys=[...new Set(c.data.flatMap(Object.keys))];
  if(JSON.stringify(header)!==JSON.stringify(['record_id',...keys])||csv.length!==c.data.length)errors.push(c.id+': CSV schema/row count differs from catalog');
  else for(let i=0;i<csv.length;i++){
   const expected=[`${c.id}-R${String(i+1).padStart(3,'0')}`,...keys.map(k=>String(c.data[i][k]??''))];
   if(JSON.stringify(csv[i])!==JSON.stringify(expected))errors.push(c.id+': CSV data differs at row '+(i+1));
  }
  csvRows+=csv.length;
  const wheel=await readFile(resolve(base,'08-信息轮盘测定.md'),'utf8');
  if(c.humanWheel){
   try{
    const csv=parseCsv(await readFile(resolve(base,c.humanWheel.csvFile),'utf8')),heads=csv.shift();
    const rows=csv.map(r=>Object.fromEntries(heads.map((h,i)=>[h,r[i]])));
    if(rows.length!==12)errors.push(c.id+': human wheel CSV needs 12 rows');
    for(const r of c.humanWheel.ratings){
     const matches=rows.filter(x=>Number(x.axis_no)===r.axis&&x.side===r.side);
     if(matches.length!==1||matches[0].endpoint!==r.endpoint||Number(matches[0].score)!==r.score||Number(matches[0].scale_min)!==1||Number(matches[0].scale_max)!==5||matches[0].confirmed_date!==c.humanWheel.confirmedDate||!matches[0].source_text?.trim()||!matches[0].source_type?.includes('用户'))errors.push(c.id+': human wheel CSV mismatch '+r.axis+r.side);
     if(!wheel.includes(`| ${r.axis} | ${r.side}：${r.endpoint} | ${r.score} |`))errors.push(c.id+': human wheel Markdown mismatch '+r.axis+r.side);
    }
   }catch{errors.push(c.id+': missing or invalid human wheel CSV');}
  }else if((wheel.match(/\| 待实测 \|/g)??[]).length!==12)errors.push(c.id+': wheel must retain 12 unperformed human ratings');
 }
 const isoDir=resolve(root,'03-ISOTYPE信息图/03-案例研究');
 if((await readdir(isoDir)).filter(f=>/^ISO-\d+/.test(f)).length<5)errors.push('ISOTYPE topic lacks 5 studies');
 for(const e of g.entries)try{await stat(resolve(root,'04-Gestalt视觉组织原则/02-案例分析',`${e.id}-${e.key}.md`));}catch{errors.push(e.id+': missing analysis');}
 return {unique_artworks:cat.cases.length,tag_references:cat.cases.reduce((s,c)=>s+c.tags.length,0),transcription_rows:csvRows,isotype_studies:cat.cases.filter(c=>c.tag===18).length,gestalt_analyses:g.entries.length,errors};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){const r=await checkRepository(resolve(dirname(fileURLToPath(import.meta.url)),'..'));console.log(JSON.stringify(r,null,2));if(r.errors.length)process.exitCode=1;}
