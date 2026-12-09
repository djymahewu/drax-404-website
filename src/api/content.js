import { loadContent } from "./_lib/store.js";
export default async function handler(req,res){
  if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
  try{const content=await loadContent();res.setHeader("Cache-Control","no-store");return res.status(200).json(content);}
  catch(e){console.error(e);return res.status(500).json({error:"Unable to load site content."});}
}