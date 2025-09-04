const mongoose=require('mongoose');

const clickSchema=new mongoose.Schema({
  timestamp:Date,
  source:String,
  geo:String,
});

const urlSchema=new mongoose.Schema({
  originalUrl:{type:String,required: true},
  shortCode:{type:String,required:true,unique:true},
  createdAt:{type:Date,default:Date.now},
  expiry:{type:Date,required:true},
  clicks:[clickSchema],
});

module.exports=mongoose.model('Url',urlSchema);