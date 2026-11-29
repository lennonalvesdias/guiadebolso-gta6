(function(root){
'use strict';
const BASE='https://fbritoferreira.github.io/gta6/';
function reference(manifest,row,revision){if(!manifest||manifest.schemaVersion!==1||manifest.revision!==revision||!Array.isArray(row))return null;const item=Object.hasOwn(manifest.entries,row[0])?manifest.entries[row[0]]:null;if(!Array.isArray(item)||item.length!==3||item[0]!==row[2]||item[1]!==row[1]||typeof item[2]!=='string'||!/^screenshots\/[a-zA-Z0-9_-]+\.(webp|png|jpe?g)$/i.test(item[2]))return null;return {url:BASE+item[2],source:BASE+'l/'+encodeURIComponent(row[0])+'/',name:item[0]}}
const api={reference};if(typeof module==='object'&&module.exports)module.exports=api;else root.GTAVisualEvidence=api;
})(globalThis);
