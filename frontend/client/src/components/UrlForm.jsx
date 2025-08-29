import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  CircularProgress,
  Alert
} from '@mui/material';
import { Search } from '@mui/icons-material';

/**
 * URL Input Form Component
 * Handles URL input and validation
 */
const UrlForm = ({ onAnalyze, loading }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  // Validate URL format
  const validateUrl = (url) => {
    try {
      const parsedUrl = new URL(url);
      return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
    } catch (error) {
      return false;
    }
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a website URL');
      return;
    }

    if (!validateUrl(url)) {
      setError('Please enter a valid URL including http:// or https://');
      return;
    }

    onAnalyze(url);
    setUrl('')
  };

  return (
    <Paper 
      elevation={3} 
      sx={{ 
        p: 4, 
        mb: 4,
        width: '100%',
        maxWidth: '800px',
        // mx: 'auto' // This centers the paper horizontally
      }}
    >
      <Typography 
        variant="h4" 
        component="h1" 
        gutterBottom 
        align="center"
        sx={{ fontWeight: 'bold', color: 'primary.main' }}
      >
        Website Analyzer
      </Typography>
      
      <Typography 
        variant="body1" 
        color="text.secondary" 
        sx={{ mb: 3 }} 
        align="center"
      >
        Enter a website URL to analyze its HTML structure, metadata, images, and links
      </Typography>

      <Box 
        component="form" 
        onSubmit={handleSubmit} 
        sx={{ 
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          gap: 1, 
          alignItems: 'flex-start',
          width: '100%',
          maxWidth: '600px'
        }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
            error={!!error}
            helperText={error}
            sx={{ flexGrow: 1 }}
            size="medium"
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <Search />}
            sx={{ 
              minWidth: 120, 
              height: 56,
              px: 3
            }}
          >
            {loading ? 'Analyzing...' : 'Analyze'}
          </Button>
        </Box>
      </Box>

      {!loading && (
        <Alert 
          severity="info" 
          sx={{ 
            mt: 2,
            mx: 'auto',
            maxWidth: '600px'
          }}
        >
          Try analyzing: https://example.com, https://wikipedia.org, or any other website
        </Alert>
      )}
    </Paper>
  );
};

export default UrlForm;