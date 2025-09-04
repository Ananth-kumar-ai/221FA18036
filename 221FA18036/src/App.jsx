import React,{useState,useEffect} from 'react';
import {
  Container,AppBar,Toolbar,Typography,Paper,Grid,TextField,Button,Table,TableHead,TableRow,TableCell,TableBody,Alert,Box
} from '@mui/material';
import axios from 'axios';
import './App.css'


const API='http://localhost:5000';

function App(){
  const[urls,setUrls]=useState([{originalUrl:'',validity:'',customCode:''}]);
  const[results,setResults]=useState([]);
  const[stats,setStats]=useState([]);
  const[error,setError]=useState('');

  useEffect(()=>{
    axios.get(`${API}/shorturls`).then(res=>setStats(res.data));
  },[]);

  const addUrlField=()=>{
    if(urls.length<5) setUrls([...urls,{originalUrl:'',validity:'',customCode:''}]);
  };

  const handleChange=(idx,field,value)=>{
    const updated=urls.map((u,i)=>i===idx?{...u,[field]:value}:u);
    setUrls(updated);
  };

  const handleShorten=async()=>{
    setError('');
    const filtered=urls.filter(u=>u.originalUrl);
    if(filtered.length===0){
      setError('Please enter at least one URL.');
      return;
    }
    const newResults=[];
    for(const item of filtered){
      try{
        const res=await axios.post(`${API}/shorturls`,{
          url:item.originalUrl,
          validity:item.validity?parseInt(item.validity):undefined,
          shortcode:item.customCode||undefined,
        });
        newResults.push(res.data);
      }catch(err){
        newResults.push({error:err.response?.data?.error||'Server error',originalUrl:item.originalUrl});
      }
    }
    setResults(newResults);
    axios.get(`${API}/shorturls`).then(res=>setStats(res.data));
  };

  return(
    
    <Container maxWidth="md">
      <AppBar position="static" sx={{mb:4,borderRadius:2,boxShadow:3}}>
        <Toolbar>
          <Typography variant="h5" sx={{flexGrow:1,fontWeight:700,letterSpacing:1}}>AffordMed URL Shortener</Typography>
        </Toolbar>
      </AppBar>
      <Paper sx={{p:4,mt:2,borderRadius:3,boxShadow:4}}>
        <Typography variant="h6" gutterBottom sx={{fontWeight:600}}>Shorten URLs</Typography>
        {urls.map((url,idx)=>(
          <Grid container spacing={2} key={idx} sx={{mb:2}}>
            <Grid item xs={12} md={5}>
              <TextField
                label="Original URL"
                fullWidth
                variant="outlined"
                value={url.originalUrl}
                onChange={e=>handleChange(idx,'originalUrl',e.target.value)}
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <TextField
                label="Validity (minutes)"
                type="number"
                fullWidth
                variant="outlined"
                value={url.validity}
                onChange={e=>handleChange(idx,'validity',e.target.value)}
              />
            </Grid>
            <Grid item xs={6} md={4}>
              <TextField
                label="Custom Shortcode"
                fullWidth
                variant="outlined"
                value={url.customCode}
                onChange={e=>handleChange(idx,'customCode',e.target.value)}
              />
            </Grid>
          </Grid>
        ))}
        <Box sx={{display:'flex',gap:2,mt:2}}>
          <Button variant="contained" color="primary" onClick={addUrlField} disabled={urls.length>=5}>Add URL</Button>
          <Button variant="contained" color="success" onClick={handleShorten}>Shorten</Button>
        </Box>
        {error&&<Alert severity="error" sx={{mt:3}}>{error}</Alert>}
        <Typography variant="h6" sx={{mt:4,fontWeight:600}}>Results</Typography>
        {results.length===0&&<Typography sx={{mt:1,color:'text.secondary'}}>No results yet.</Typography>}
        {results.map((r,idx)=>(
          <Paper key={idx} sx={{p:2,mb:2,bgcolor:r.error?'#ffeaea':'#eaf7ea',borderRadius:2}}>
            {r.error?(
              <Typography color="error" sx={{fontWeight:500}}>{r.error} ({r.originalUrl})</Typography>
            ):(
              <Box>
                <Typography>
                  <span style={{fontWeight:500}}>Short URL:</span>{' '}
                  <a href={r.shortLink} target="_blank" rel="noopener noreferrer" style={{color:'#1976d2',fontWeight:500}}>
                    {r.shortLink}
                  </a>
                </Typography>
                <Typography><span style={{fontWeight:500}}>Expiry:</span> {new Date(r.expiry).toLocaleString()}</Typography>
              </Box>
            )}
          </Paper>
        ))}
      </Paper>
      <Paper sx={{p:4,mt:4,borderRadius:3,boxShadow:4}}>
        <Typography variant="h6" gutterBottom sx={{fontWeight:600}}>Shortened URLs Statistics</Typography>
        <Table sx={{mb:2}}>
          <TableHead>
            <TableRow sx={{bgcolor:'#f5f5f5'}}>
              <TableCell sx={{fontWeight:600}}>Short URL</TableCell>
              <TableCell sx={{fontWeight:600}}>Original URL</TableCell>
              <TableCell sx={{fontWeight:600}}>Created At</TableCell>
              <TableCell sx={{fontWeight:600}}>Expiry</TableCell>
              <TableCell sx={{fontWeight:600}}>Clicks</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {stats.map((url,idx)=>(
              <TableRow key={idx}>
                <TableCell>
                  <a href={`${API}/r/${url.shortCode}`} target="_blank" rel="noopener noreferrer" style={{color:'#1976d2',fontWeight:500}}>
                    {`${API}/r/${url.shortCode}`}
                  </a>
                </TableCell>
                <TableCell sx={{maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{url.originalUrl}</TableCell>
                <TableCell>{new Date(url.createdAt).toLocaleString()}</TableCell>
                <TableCell>{new Date(url.expiry).toLocaleString()}</TableCell>
                <TableCell>{url.clicks.length}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {stats.map((url,idx)=>url.clicks.length>0&&(
          <Paper key={idx} sx={{p:2,mt:2,bgcolor:'#f9f9f9',borderRadius:2}}>
            <Typography variant="subtitle1" sx={{fontWeight:500}}>Click Details for {url.shortCode}</Typography>
            {url.clicks.map((click,cidx)=>(
              <Typography key={cidx} variant="body2" sx={{ml:2}}>
                {`Time: ${new Date(click.timestamp).toLocaleString()}, Source: ${click.source}, Geo: ${click.geo}`}
              </Typography>
            ))}
          </Paper>
        ))}
      </Paper>
    </Container>
  );
}

export default App;