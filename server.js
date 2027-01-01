const http=require('node:http'),fs=require('node:fs')
const files={'/':'index.html','/style.css':'style.css','/planner.js':'planner.js','/ui.js':'ui.js'}
http.createServer((req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/DockShift-Demo.mp4'){
 const file=__dirname+'/DockShift-Demo.mp4'
 const size=fs.statSync(file).size
 const range=req.headers.range
 const match=/^bytes=(\d+)-(\d*)$/.exec(range)
 const start=match?Number(match[1]):0
 const end=match?.[2]?Math.min(size-1,Number(match[2])):size-1
 if(start>end){
 res.writeHead(416,{'Content-Range':'bytes */'+size})
 return res.end()
 }
 res.setHeader('Accept-Ranges','bytes')
 res.setHeader('Content-Type','video/mp4')
 res.setHeader('Content-Length',end-start+1)
 if(match)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
 res.writeHead(match?206:200)
 if(req.method==='HEAD')return res.end()
 return fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
 }
 if(path==='/api/status')return res.end('ok')
 if(!Object.hasOwn(files,path)){res.writeHead(404);return res.end()}
 const f=files[path]
 res.setHeader('Content-Type',(f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html')+'; charset=utf-8')
 res.end(fs.readFileSync(__dirname+'/'+f))
}).listen(process.env.PORT||3061,'0.0.0.0')
