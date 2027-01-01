const http=require('node:http'),fs=require('node:fs')
const files={'/':'index.html','/style.css':'style.css','/planner.js':'planner.js','/ui.js':'ui.js'}
http.createServer((req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/api/status')return res.end('ok')
 if(!Object.hasOwn(files,path)){res.writeHead(404);return res.end()}
 const f=files[path]
 res.setHeader('Content-Type',(f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html')+'; charset=utf-8')
 res.end(fs.readFileSync(__dirname+'/'+f))
}).listen(process.env.PORT||3061,'0.0.0.0')
