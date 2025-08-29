import React from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider
} from '@mui/material';
import {
  Title as TitleIcon,
  Description as DescriptionIcon,
  Link as LinkIcon
} from '@mui/icons-material';

/**
 * Metadata Display Component
 * Shows title, description, and Open Graph metadata
 */
const MetadataSection = ({ data }) => {
  const { title, metaDescription, openGraph, twitterCard } = data;

  return (
    <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
      <Typography variant="h5" component="h2" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <TitleIcon /> Metadata
      </Typography>

      <List>
        <ListItem>
          <ListItemText
            primary="Title"
            secondary={title || 'No title found'}
            secondaryTypographyProps={{ sx: { wordBreak: 'break-word' } }}
          />
        </ListItem>
        <Divider />

        <ListItem>
          <ListItemText
            primary="Meta Description"
            secondary={metaDescription || 'No description found'}
            secondaryTypographyProps={{ sx: { wordBreak: 'break-word' } }}
          />
        </ListItem>
        <Divider />

        {openGraph && (
          <>
            <ListItem>
              <ListItemText
                primary="Open Graph Metadata"
                secondary={
                  <Box sx={{ mt: 1 }}>
                    {Object.entries(openGraph).map(([key, value]) => (
                      <Chip
                        key={key}
                        label={`${key}: ${value}`}
                        variant="outlined"
                        size="small"
                        sx={{ m: 0.5 }}
                      />
                    ))}
                  </Box>
                }
              />
            </ListItem>
            <Divider />
          </>
        )}

        {twitterCard && (
          <ListItem>
            <ListItemText
              primary="Twitter Card Metadata"
              secondary={
                <Box sx={{ mt: 1 }}>
                  {Object.entries(twitterCard).map(([key, value]) => (
                    <Chip
                      key={key}
                      label={`${key}: ${value}`}
                      variant="outlined"
                      size="small"
                      sx={{ m: 0.5 }}
                    />
                  ))}
                </Box>
              }
            />
          </ListItem>
        )}
      </List>
    </Paper>
  );
};

export default MetadataSection;