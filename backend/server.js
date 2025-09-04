const express=require('express');
const mongoose=require('mongoose');
const cors=require('cors');
const urlRoutes=require('./routes/urlRoutes');

const app=express();
app.use(express.json());
app.use(cors());

mongoose.connect('mongodb://localhost:27017/urlshortener',{
  useNewUrlParser:true,
  useUnifiedTopology:true,
});

app.use('/',urlRoutes);

app.listen(5000,() => {
  console.log('Server running on port 5000');
});