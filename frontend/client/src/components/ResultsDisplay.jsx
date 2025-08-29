import React from 'react';
import {
  Box,
  Alert,
  CircularProgress,
  Fade
} from '@mui/material';
import MetadataSection from './MetadataSection';
import ImagesSection from './ImageSection';
import LinksSection from './LinkSection';

/**
 * Results Display Component
 * Shows the analyzed website data in organized sections
 */
const ResultsDisplay = ({ data, loading, error }) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ my: 2 }}>
        {error}
      </Alert>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <Fade in={!!data} timeout={500}>
      <Box>
        <MetadataSection data={data} />
        <ImagesSection images={data.images} />
        <LinksSection links={data.links} />
      </Box>
    </Fade>
  );
};

export default ResultsDisplay;