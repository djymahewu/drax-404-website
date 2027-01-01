import { isAdmin, sameOrigin } from "../_lib/auth.js";
import { loadContent, saveContent } from "../_lib/store.js";
export default async function handler(req,res){
  if(!isAdmin(req))return res.status(401).json({error:"Please sign in again."});
  if(!sameOrigin(req))return res.status(403).json({error:"Request origin rejected."});
  try{
    if(req.method==="GET"){res.setHeader("Cache-Control","no-store");return res.status(200).json(await loadContent());}
    if(req.method==="PUT"){
      const c=req.body?.content;
      if(!c||typeof c!=="object"||Array.isArray(c))return res.status(400).json({error:"Invalid content payload."});
      if(!Array.isArray(c.bio)||!Array.isArray(c.gallery)||!Array.isArray(c.tracks))return res.status(400).json({error:"Biography, gallery and songs must be arrays."});
      if(c.videos===undefined)c.videos=[];
      if(c.featuredSingle!==undefined){
        const f=c.featuredSingle;
        if(!f||typeof f!=="object"||Array.isArray(f)||typeof f.enabled!=="boolean"||typeof f.floating!=="boolean"||typeof f.label!=="string"||typeof f.title!=="string"||typeof f.artist!=="string"||typeof f.cover!=="string"||typeof f.url!=="string"||typeof f.audioUrl!=="string"||f.audioUrl.length>2000||f.label.length>40||f.title.length>120||f.artist.length>120||f.cover.length>2000||f.url.length>2000)return res.status(400).json({error:"Featured single details are invalid or too long."});
        if(f.url){try{const u=new URL(f.url);if(u.protocol!=="https:"&&u.protocol!=="http:")throw new Error();}catch(e){return res.status(400).json({error:"Featured single link must be a valid http or https URL."});}}
        if(f.cover){try{const u=new URL(f.cover);if(u.protocol!=="https:"&&u.protocol!=="http:")throw new Error();}catch(e){return res.status(400).json({error:"Featured cover must be a valid image URL."});}}if(f.audioUrl){try{const u=new URL(f.audioUrl);if((u.protocol!=="https:"&&u.protocol!=="http:")||!/\\.mp3(?:$|[?#])/i.test(u.href))throw new Error();}catch(e){return res.status(400).json({error:"Full song audio must be a direct MP3 URL."});}}
      }
      if(c.events===undefined)c.events=[];
      if(c.downloads===undefined)c.downloads=[];
      if(!Array.isArray(c.downloads)||c.downloads.length>50)return res.status(400).json({error:"Downloads must be an array with no more than 50 tracks."});
      for(const d of c.downloads){if(!d||typeof d.title!=="string"||typeof d.cover!=="string"||typeof d.youtubeUrl!=="string"||typeof d.mp3Url!=="string"||!d.title.trim()||d.title.length>120||d.cover.length>2000||d.youtubeUrl.length>2000||d.mp3Url.length>2000)return res.status(400).json({error:"A downloadable track has invalid or oversized fields."});for(const field of ["cover","youtubeUrl"]){if(d[field]){try{const u=new URL(d[field]);if(u.protocol!=="https:"&&u.protocol!=="http:")throw new Error();if(field==="youtubeUrl"&&!["youtube.com","www.youtube.com","m.youtube.com","youtu.be","www.youtu.be"].includes(u.hostname))throw new Error();}catch(e){return res.status(400).json({error:"Cover and YouTube links must be valid URLs."});}}}if(d.mp3Url){try{const u=new URL(d.mp3Url);if((u.protocol!=="https:"&&u.protocol!=="http:")||!/\.mp3(?:$|[?#])/i.test(u.href))throw new Error();}catch(e){return res.status(400).json({error:"Download links must point directly to an MP3 file."});}}}
      if(!Array.isArray(c.events)||c.events.length>50)return res.status(400).json({error:"Events must be an array with no more than 50 items."});
      for(const ev of c.events){if(!ev||typeof ev.title!=="string"||!ev.title.trim()||typeof ev.date!=="string"||typeof ev.time!=="string"||typeof ev.venue!=="string"||typeof ev.location!=="string"||typeof ev.description!=="string"||typeof ev.link!=="string"||ev.title.length>120||ev.venue.length>160||ev.location.length>160||ev.description.length>600||ev.link.length>2000)return res.status(400).json({error:"An event has invalid or oversized fields."});if(!/^\d{4}-\d{2}-\d{2}$/.test(ev.date)||Number.isNaN(Date.parse(ev.date+"T00:00:00Z")))return res.status(400).json({error:"Each event needs a valid date."});if(ev.time&&!/^\d{2}:\d{2}$/.test(ev.time))return res.status(400).json({error:"Event time must be valid."});if(ev.link){try{const u=new URL(ev.link);if(u.protocol!=="https:"&&u.protocol!=="http:")throw new Error();}catch(e){return res.status(400).json({error:"Event links must be valid http or https URLs."});}}}
      if(!Array.isArray(c.videos)||c.videos.length>30)return res.status(400).json({error:"Video previews must be an array with no more than 30 items."});
      for(const v of c.videos){if(!v||typeof v.title!=="string"||typeof v.description!=="string"||typeof v.url!=="string"||v.title.length>120||v.description.length>500||v.url.length>2000)return res.status(400).json({error:"A video preview has invalid or oversized fields."});try{const u=new URL(v.url);if(u.protocol!=="https:"&&u.protocol!=="http:")throw new Error();}catch(e){return res.status(400).json({error:"Each video must have a valid http or https URL."});}}
      if(c.gallery.length>100||c.tracks.length>50)return res.status(400).json({error:"Too many gallery images or songs."});
      await saveContent(c);return res.status(200).json({ok:true});
    }
    res.setHeader("Allow","GET, PUT");return res.status(405).json({error:"Method not allowed"});
  }catch(e){console.error(e);return res.status(500).json({error:e.message||"Unable to save content."});}
}