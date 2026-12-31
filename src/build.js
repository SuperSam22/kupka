process.chdir(__dirname+'/..');
const fs=require('fs'),R=f=>fs.readFileSync(f,'utf8'),B=f=>fs.readFileSync(f).toString('base64'),esc=s=>s.replace(/<\/script/gi,'<\\/script').replace(/\/\/# sourceMappingURL.*$/mg,'');
const F='node_modules/@fontsource/unbounded/files/unbounded-';
const css=R('src/app.css').replace('@@FCYR',()=>B(F+'cyrillic-700-normal.woff2')).replace('@@FLAT',()=>B(F+'latin-700-normal.woff2'));
const lib=[R('node_modules/fflate/umd/index.js'),R('node_modules/peerjs/dist/peerjs.min.js'),R('node_modules/qrcode-generator/dist/qrcode.js')].map(s=>'<script>'+esc(s)+'</script>').join('\n');
const h=`<!DOCTYPE html>
<html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Купка: гра в слова</title><meta name="description" content="Гра в слова українською: кожен зі свого телефона, дошка одна на всіх."><meta name="theme-color" content="#e8ece9"><meta name="apple-mobile-web-app-capable" content="yes">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23ffcf33'/%3E%3Cpath d='M10 7v18M22 7l-11 9 11 9' stroke='%2318202a' stroke-width='4.5' fill='none'/%3E%3C/svg%3E">
<style>${css}</style></head><body>
${R('src/app.body.html')}
<script type="text/plain" id="dict">${R('src/dict.b64')}</script>
${lib}
<script>
${esc(R('src/engine.js'))}
${esc(R('src/app.js'))}
</script></body></html>`;
const mk=(h,x)=>{const H=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+require('crypto').createHash('sha256').update(m[1]).digest('base64')+"'").join(' ');
return h.replace('<title>',()=>`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${H}; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src ${x}; base-uri 'none'; form-action 'none'"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">\n<title>`)};
const demo=h.replace('</body>',()=>'<script>'+R('src/demo.js')+'</script></body>');
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('index.html',mk(h,'https://0.peerjs.com wss://0.peerjs.com'));fs.writeFileSync('out/test.html',mk(h,'http://127.0.0.1:9111 ws://127.0.0.1:9111'));fs.writeFileSync('out/demo.html',mk(demo,"'none'"));console.log((h.length/1024).toFixed(0)+' KB');
