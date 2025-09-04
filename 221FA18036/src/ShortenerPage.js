import React, { useState } from 'react';
import { TextField, Button, Grid, Typography, Paper } from '@mui/material';
import axios from 'axios';

const defaultUrls = [{ originalUrl: '', validity: '', customCode: '' }];

function ShortenerPage() {
    const [urls, setUrls] = useState(defaultUrls);
    const [results, setResults] = useState([]);

    const handleChange = (idx, field, value) => {
        const updated = urls.map((u, i) => i === idx ? { ...u, [field]: value } : u);
        setUrls(updated);
    };

    const addUrlField = () => {
        if (urls.length < 5) setUrls([...urls, { originalUrl: '', validity: '', customCode: '' }]);
    };

    const handleSubmit = async () => {
        const filtered = urls.filter(u => u.originalUrl);
        try {
            const res = await axios.post('http://localhost:5000/api/urls/shorten', { urls: filtered });
            setResults(res.data);
        } catch (err) {
            setResults([{ error: 'Server error' }]);
        }
    };

    return (
        <Paper sx={{ p: 3, mt: 2 }}>
            <Typography variant="h5">Shorten URLs</Typography>
            {urls.map((url, idx) => (
                <Grid container spacing={2} key={idx} sx={{ mb: 1 }}>
                    <Grid item xs={5}>
                        <TextField
                            label="Original URL"
                            fullWidth
                            value={url.originalUrl}
                            onChange={e => handleChange(idx, 'originalUrl', e.target.value)}
                        />
                    </Grid>
                    <Grid item xs={3}>
                        <TextField
                            label="Validity (minutes)"
                            type="number"
                            fullWidth
                            value={url.validity}
                            onChange={e => handleChange(idx, 'validity', e.target.value)}
                        />
                    </Grid>
                    <Grid item xs={4}>
                        <TextField
                            label="Custom Shortcode"
                            fullWidth
                            value={url.customCode}
                            onChange={e => handleChange(idx, 'customCode', e.target.value)}
                        />
                    </Grid>
                </Grid>
            ))}
            <Button variant="contained" onClick={addUrlField} disabled={urls.length >= 5}>Add URL</Button>
            <Button variant="contained" sx={{ ml: 2 }} onClick={handleSubmit}>Shorten</Button>
            <Typography variant="h6" sx={{ mt: 2 }}>Results</Typography>
            {results.map((r, idx) => (
                <Paper key={idx} sx={{ p: 1, mb: 1 }}>
                    {r.error ? (
                        <Typography color="error">{r.error} ({r.originalUrl})</Typography>
                    ) : (
                        <div>
                            <Typography>Short URL: <a href={`http://localhost:5000/api/urls/${r.shortCode}`} target="_blank" rel="noopener noreferrer">{`http://localhost:5000/api/urls/${r.shortCode}`}</a></Typography>
                            <Typography>Expiry: {new Date(r.expiry).toLocaleString()}</Typography>
                        </div>
                    )}
                </Paper>
            ))}
        </Paper>
    );
}

export default ShortenerPage;