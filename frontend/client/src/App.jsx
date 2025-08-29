import React, { useState } from 'react';
import { Container, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { analyzeWebsite } from './api';
import UrlForm from './components/UrlForm';
import ResultsDisplay from './components/ResultsDisplay';

// Create Material-UI theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle website analysis - FIXED: Make sure this function is properly defined
  const handleAnalyze = async (url) => {
    console.log('Analyzing URL:', url);
    setLoading(true);
    setError('');
    setAnalysisData(null);

    try {
      const result = await analyzeWebsite(url);
      console.log('API Response:', result);
      
      if (result.success) {
        setAnalysisData(result.data);
      } else {
        setError(result.error || 'Analysis failed');
      }
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <UrlForm onAnalyze={handleAnalyze} loading={loading} />
        <ResultsDisplay 
          data={analysisData} 
          loading={loading} 
          error={error} 
        />
      </Container>
    </ThemeProvider>
  );
}

export default App;