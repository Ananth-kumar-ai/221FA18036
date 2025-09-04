import React, { useEffect, useState } from 'react';
import { Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import axios from 'axios';

function StatsPage() {
    const [urls, setUrls] = useState([]);

    useEffect(() => {
        axios.get('http://localhost:5000/api/urls/stats')
            .then(res => setUrls(res.data))
            .catch(() => setUrls([]));
    }, []);

    return (
        <Paper sx={{ p: 3, mt: 2 }}>
            <Typography variant="h5">Shortened URLs Statistics</Typography>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell>Short URL</TableCell>
                        <TableCell>Original URL</TableCell>
                        <TableCell>Created At</TableCell>
                        <TableCell>Expiry</TableCell>
                        <TableCell>Clicks</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {urls.map((url, idx) => (
                        <TableRow key={idx}>
                            <TableCell>
                                <a href={`http://localhost:5000/api/urls/${url.shortCode}`} target="_blank" rel="noopener noreferrer">
                                    {url.shortCode}
                                </a>
                            </TableCell>
                            <TableCell>{url.originalUrl}</TableCell>
                            <TableCell>{new Date(url.createdAt).toLocaleString()}</TableCell>
                            <TableCell>{new Date(url.expiry).toLocaleString()}</TableCell>
                            <TableCell>{url.clicks.length}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Paper>
    );
}

export default StatsPage;