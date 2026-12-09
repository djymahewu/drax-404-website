import { issueSession, sameOrigin } from "../_lib/auth.js";
import { timingSafeEqual } from "node:crypto";
export default async function handler(req,res){
  if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed"});}
  if(!sameOrigin(req))return res.status(403).json({error:"Request origin rejected."});
  const expected=process.env.ADMIN_PASSWORD||"";
  if(!expected)return res.status(503).json({error:"Admin login is not configured. Add ADMIN_PASSWORD in Vercel Project Settings → Environment Variables, then redeploy."});
  const actual=String(req.body?.password||"");
  const a=Buffer.from(actual),b=Buffer.from(expected);
  if(a.length!==b.length||!timingSafeEqual(a,b))return res.status(401).json({error:"Incorrect password."});
  issueSession(res);return res.status(200).json({ok:true});
}