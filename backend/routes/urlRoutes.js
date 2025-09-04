const express=require('express');
const router=express.Router();
const Url=require('../models/Url');
let nanoid;
(async()=>{
  nanoid=(await import('nanoid')).nanoid;
})();

router.post('/shorturls',async(req,res)=>{
  const{url,validity,shortcode}=req.body;
  if(!url||!/^https?:\/\/.+\..+/.test(url)){
    return res.status(400).json({error:'Invalid URL format.'});
  }
  let shortCode=shortcode||nanoid(6);
  if(!/^[a-zA-Z0-9]{4,}$/.test(shortCode)){
    return res.status(400).json({error:'Invalid shortcode.'});
  }
  const exists=await Url.findOne({shortCode});
  if(exists){
    return res.status(409).json({error:'Shortcode collision.'});
  }
  const expiry=new Date(Date.now()+((validity?parseInt(validity):30)*60000));
  const urlDoc=new Url({originalUrl:url,shortCode,expiry});
  await urlDoc.save();
  res.status(201).json({
    shortLink:`${req.protocol}://${req.get('host')}/shorturls/${shortCode}`,
    expiry:expiry.toISOString(),
  });
});
router.get('/shorturls/:shortcode',async(req,res)=>{
  const urlDoc=await Url.findOne({shortCode:req.params.shortcode});
  if(!urlDoc) return res.status(404).json({error:'Not found.'});
  res.json({
    shortLink:`${req.protocol}://${req.get('host')}/shorturls/${urlDoc.shortCode}`,
    originalUrl:urlDoc.originalUrl,
    createdAt:urlDoc.createdAt,
    expiry:urlDoc.expiry,
    clicks:urlDoc.clicks,
    clickCount:urlDoc.clicks.length,
  });
});
router.get('/shorturls',async(req,res)=>{
  const urls=await Url.find();
  res.json(urls);
});
router.get('/r/:shortcode',async(req,res)=>{
  const urlDoc=await Url.findOne({shortCode:req.params.shortcode});
  if(!urlDoc) return res.status(404).json({error:'Not found.'});
  if(urlDoc.expiry<new Date()) return res.status(410).json({error:'Expired.'});
  urlDoc.clicks.push({
    timestamp:new Date(),
    source:req.headers['user-agent'],
    geo:req.ip,
  });
  await urlDoc.save();
  res.redirect(urlDoc.originalUrl);
});