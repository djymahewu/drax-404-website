import { put } from "@vercel/blob";
import { isAdmin, sameOrigin } from "../_lib/auth.js";
export const config={api:{bodyParser:{sizeLimit:"3mb"}}};
export default async function handler(req,res){
  if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed"});}
  if(!isAdmin(req))return res.status(401).json({error:"Please sign in again."});
  if(!sameOrigin(req))return res.status(403).json({error:"Request origin rejected."});
  try{
    const data=String(req.body?.dataUrl||"");
    const match=data.match(/^data:(image\\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if(!match)return res.status(400).json({error:"Upload a JPG, PNG or WebP image."});
    const bytes=Buffer.from(match[2],"base64");
    if(bytes.length>2200000)return res.status(413).json({error:"Image is too large after compression."});
    const ext=match[1]==="image/png"?"png":match[1]==="image/webp"?"webp":"jpg";
    const name=String(req.body?.filename||"image").replace(/[^a-zA-Z0-9._-]/g,"-").slice(0,70);
    const blob=await put("uploads/"+Date.now()+"-"+name.replace(/\\.[^.]+$/,"")+"."+ext,bytes,{access:"public",addRandomSuffix:true,contentType:match[1],cacheControlMaxAge:31536000});
    return res.status(200).json({url:blob.url,pathname:blob.pathname});
  }catch(e){console.error(e);return res.status(500).json({error:"Image upload failed. Check the Blob store configuration."});}
}