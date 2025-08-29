import React from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  IconButton
} from '@mui/material';
import {
  Link as LinkIcon,
  OpenInNew as OpenInNewIcon
} from '@mui/icons-material';

/**
 * Links Display Component
 * Shows extracted hyperlinks from the website
 */
const LinksSection = ({ links }) => {
  if (!links || links.length === 0) {
    return (
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" component="h2" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LinkIcon /> Links
        </Typography>
        <Typography color="text.secondary">No links found on this page</Typography>
      </Paper>
    );
  }

  // Categorize links as internal or external based on origin
  const categorizeLinks = (links) => {
    try {
      const internalLinks = [];
      const externalLinks = [];
      
      // Use the first link to determine the base domain
      if (links.length > 0) {
        const firstUrl = new URL(links[0]);
        const baseDomain = firstUrl.hostname;
        
        links.forEach(link => {
          try {
            const url = new URL(link);
            if (url.hostname === baseDomain || url.hostname.endsWith('.' + baseDomain)) {
              internalLinks.push(link);
            } else {
              externalLinks.push(link);
            }
          } catch {
            // If URL parsing fails, treat as external
            externalLinks.push(link);
          }
        });
      }
      
      return { internalLinks, externalLinks };
    } catch {
      // If categorization fails, return all as external
      return { internalLinks: [], externalLinks: links };
    }
  };

  const { internalLinks, externalLinks } = categorizeLinks(links);

  return (
    <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
      <Typography variant="h5" component="h2" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <LinkIcon /> Links ({links.length} found)
      </Typography>

      {internalLinks.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Internal Links ({internalLinks.length})
          </Typography>
          <List dense>
            {internalLinks.slice(0, 10).map((link, index) => (
              <ListItem key={index} divider>
                <ListItemIcon>
                  <LinkIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                        {link}
                      </Typography>
                      <IconButton
                        size="small"
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <OpenInNewIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
          {internalLinks.length > 10 && (
            <Chip
              label={`+${internalLinks.length - 10} more internal links`}
              variant="outlined"
              size="small"
            />
          )}
        </Box>
      )}

      {externalLinks.length > 0 && (
        <Box>
          <Typography variant="h6" gutterBottom>
            External Links ({externalLinks.length})
          </Typography>
          <List dense>
            {externalLinks.slice(0, 10).map((link, index) => (
              <ListItem key={index} divider>
                <ListItemIcon>
                  <LinkIcon color="secondary" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                        {link}
                      </Typography>
                      <IconButton
                        size="small"
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <OpenInNewIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
          {externalLinks.length > 10 && (
            <Chip
              label={`+${externalLinks.length - 10} more external links`}
              variant="outlined"
              size="small"
            />
          )}
        </Box>
      )}
    </Paper>
  );
};

export default LinksSection;