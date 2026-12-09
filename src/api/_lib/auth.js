import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
const COOKIE="drax404_admin";
function secret(){return process.env.ADMIN_SESSION_SECRET||process.env.BLOB_READ_WRITE_TOKEN||"";}
function signature(payload){return createHmac("sha256",secret()).update(payload).digest("base64url");}
export function issueSession(res){
  const p=Buffer.from(JSON.stringify({role:"admin",exp:Date.now()+8*60*60*1000,nonce:randomBytes(12).toString("hex")})).toString("base64url");
  res.setHeader("Set-Cookie",COOKIE+"="+p+"."+signature(p)+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800");
}
export function clearSession(res){res.setHeader("Set-Cookie",COOKIE+"=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0");}
export function isAdmin(req){
  try{
    if(!secret())return false;
    const raw=(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="));
    if(!raw)return false;
    const parts=raw.slice(COOKIE.length+1).split(".");
    if(parts.length!==2)return false;
    const expected=Buffer.from(signature(parts[0])),actual=Buffer.from(parts[1]);
    if(expected.length!==actual.length||!timingSafeEqual(expected,actual))return false;
    const data=JSON.parse(Buffer.from(parts[0],"base64url").toString("utf8"));
    return data.role==="admin"&&Number(data.exp)>Date.now();
  }catch(e){return false}
}
export function sameOrigin(req){
  const origin=req.headers.origin;
  if(!origin)return true;
  try{return new URL(origin).host===req.headers.host}catch(e){return false}
}