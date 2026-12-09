import { clearSession, sameOrigin } from "../_lib/auth.js";
export default function handler(req,res){
  if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed"});}
  if(!sameOrigin(req))return res.status(403).json({error:"Request origin rejected."});
  clearSession(res);return res.status(200).json({ok:true});
}