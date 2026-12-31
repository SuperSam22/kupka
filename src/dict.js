process.chdir(__dirname+'/..');
const fs=require('fs'),{gzipSync}=require('zlib');
const L=fs.readFileSync('node_modules/dictionary-uk/index.dic','utf8').split(/\r?\n/).slice(1);
const S=new Set();
for(const l of L){let w=l.split('/')[0].trim();
 if(!w||w!==w.toLowerCase())continue;
 w=w.replace(/['’ʼ]/g,'');
 if(!/^[абвгґдеєжзиіїйклмнопрстуфхцчшщьюя]{2,15}$/.test(w))continue;
 if(!/[аеєиіїоуюя]/.test(w))continue;S.add(w)}
const a=[...S].sort();let p='',o='';
for(const w of a){let k=0;while(k<p.length&&k<w.length&&p[k]===w[k])k++;o+=String.fromCharCode(97+k)+w.slice(k);p=w}
const g=gzipSync(Buffer.from(o),{level:9});
fs.writeFileSync('src/dict.b64',g.toString('base64'));
console.log(a.length+' слів');
