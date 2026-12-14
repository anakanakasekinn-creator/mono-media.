import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.dirname(fileURLToPath(import.meta.url)),app=express(),PORT=process.env.PORT||3000;
app.disable("x-powered-by"); app.use(helmet({contentSecurityPolicy:false})); app.use(express.json({limit:"12kb"}));
app.use("/api/",rateLimit({windowMs:60000,limit:30,standardHeaders:true,legacyHeaders:false}));
app.use(express.static(path.join(root,"public")));
const domains={tiktok:["tiktok.com"],youtube:["youtube.com","youtu.be"],instagram:["instagram.com"]};
function inspect(raw){
 if(typeof raw!=="string"||raw.length>2048)throw Error("Masukkan URL valid (maksimal 2.048 karakter).");
 let u;try{u=new URL(raw.trim())}catch{throw Error("Format URL tidak valid. Tempel tautan lengkap.");}
 if(!["https:","http:"].includes(u.protocol)||u.username||u.password|| (u.port&&!["80","443"].includes(u.port)))throw Error("URL tidak diizinkan.");
 const host=u.hostname.toLowerCase().replace(/^www\./,"");
 if(host==="localhost"||host.includes(":")||/^\d{1,3}(\.\d{1,3}){3}$/.test(host))throw Error("Alamat jaringan langsung tidak diizinkan.");
 const platform=Object.keys(domains).find(k=>domains[k].some(d=>host===d||host.endsWith("."+d)));
 if(!platform)throw Error("Gunakan tautan TikTok, YouTube, atau Instagram.");
 return {u,platform};
}
app.get("/api/health",(_,r)=>r.json({ok:true,service:"Mono Media"}));
app.post("/api/inspect",async(req,res)=>{
 try{
  const {u,platform}=inspect(req.body?.url),kind=String(req.body?.kind||"video");
  const allowed={tiktok:["video","audio","story"],youtube:["video","audio"],instagram:["video","post","story"]};
  if(!allowed[platform].includes(kind))return res.status(400).json({ok:false,message:"Jenis media tidak cocok dengan platform."});
  let metadata=null;
  const endpoint=platform==="tiktok"&&kind!=="story"?"https://www.tiktok.com/oembed?url="+encodeURIComponent(u.href):
   platform==="youtube"&&kind==="video"?"https://www.youtube.com/oembed?url="+encodeURIComponent(u.href)+"&format=json":
   platform==="instagram"&&kind!=="story"?"https://www.instagram.com/api/v1/oembed/?url="+encodeURIComponent(u.href):null;
  if(endpoint){try{const r=await fetch(endpoint,{headers:{"User-Agent":"Mozilla/5.0 MonoMedia/1.0"},signal:AbortSignal.timeout(7000)});if(r.ok){const d=await r.json();metadata={title:d.title||d.author_name||null,author:d.author_name||null,thumbnail:d.thumbnail_url||null};}}catch{}}
  const limitation={tiktok:kind==="story"?"Story TikTok tidak tersedia melalui API publik resmi; username tidak dapat mengambil story.":"Metadata publik mungkin tersedia, tetapi API publik TikTok bukan API unduhan umum.",youtube:"oEmbed hanya menyediakan metadata. API resmi YouTube tidak menyediakan unduhan umum; video milik sendiri dapat dikelola melalui YouTube Studio.",instagram:kind==="story"?"Story Instagram tidak tersedia melalui API publik umum. Akun privat/konten kedaluwarsa tidak dapat diakses.":"Graph API memerlukan otorisasi dan berfokus pada akun/media yang dikelola; tidak ada unduhan arbitrer dari URL publik."}[platform];
  res.json({ok:true,platform,kind,metadata,downloadable:false,message:metadata?"Tautan dikenali. Metadata publik berhasil diperiksa.":"Tautan dikenali, tetapi metadata tidak tersedia atau dibatasi platform.",limitation,openUrl:u.href});
 }catch(e){res.status(400).json({ok:false,message:e.message||"Permintaan gagal."});}
});
app.get("*",(_,r)=>r.sendFile(path.join(root,"public","index.html")));
app.listen(PORT,()=>console.log("Mono Media listening on "+PORT));
