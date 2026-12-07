// Bounds for visually counted, unresolved partial symbols. No guessed fraction.
export function symbolBounds(complete,partial,unit){
 if(!Number.isInteger(complete)||complete<0||!Number.isInteger(partial)||partial<0||!Number.isFinite(unit)||unit<=0)throw new Error('Known nonnegative symbol counts and a positive unit are required');
 return {lower:complete*unit,upper:(complete+partial)*unit,exclusive:partial>0,value:partial===0?complete*unit:null};
}
export function aggregateSymbols(rows){
 if(!rows.length)throw new Error('No rows to aggregate');
 const seen=new Set(),unit=rows[0].unit_value;
 let complete=0,partial=0;
 for(const r of rows){
  if(seen.has(r.group_id))throw new Error('Duplicate display group');seen.add(r.group_id);
  if(r.unit_value!==unit)throw new Error('Inconsistent symbol units');
  symbolBounds(r.complete_symbols,r.partial_symbols,unit);
  complete+=r.complete_symbols;partial+=r.partial_symbols;
 }
 return {complete,partial,...symbolBounds(complete,partial,unit)};
}
