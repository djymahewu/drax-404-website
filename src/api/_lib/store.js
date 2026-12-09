import { list, put } from "@vercel/blob";
import { readFile } from "node:fs/promises";
export async function loadContent(){
  try{
    const result=await list({prefix:"site/content.json",limit:1});
    const blob=(result.blobs||[]).find(x=>x.pathname==="site/content.json");
    if(blob){const r=await fetch(blob.url,{cache:"no-store"});if(r.ok)return await r.json();}
  }catch(e){console.error("Blob read failed",e?.message||e);}
  const raw=await readFile(new URL("../../content.json",import.meta.url),"utf8");
  return JSON.parse(raw);
}
export async function saveContent(content){
  const raw=JSON.stringify(content);
  if(raw.length>1500000)throw new Error("Content is too large.");
  await put("site/content.json",raw,{access:"public",addRandomSuffix:false,allowOverwrite:true,contentType:"application/json",cacheControlMaxAge:0});
}