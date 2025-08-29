/**
 * HTML Parser Utility
 * Extracts metadata, images, and links from HTML content
 * 
 * This module provides functionality to parse HTML content and extract
 * key information such as page metadata, images, and hyperlinks.
 * It uses Cheerio for jQuery-like DOM manipulation on the server side.
 */

/**
 * Parse HTML and extract key information from a website
 * @param {string} html - Raw HTML content to be parsed
 * @param {string} baseUrl - The base URL used for resolving relative links and images
 * @returns {Object} Extracted website data including title, description, images, and links
 */
function parseHtml(html, baseUrl) {
  // Load HTML into Cheerio for jQuery-like DOM manipulation
  const $ = require('cheerio').load(html);
  
  /**
   * Helper function to resolve relative URLs to absolute URLs
   * Converts relative paths (like '/images/logo.png') to full URLs 
   * (like 'https://example.com/images/logo.png')
   * @param {string} relativeUrl - The relative URL to resolve
   * @returns {string|null} Absolute URL or null if invalid
   */
  const resolveUrl = (relativeUrl) => {
    if (!relativeUrl) return null;
    
    try {
      // Handle protocol-relative URLs (e.g., //example.com/image.jpg)
      if (relativeUrl.startsWith('//')) {
        const url = new URL(baseUrl);
        return `${url.protocol}${relativeUrl}`;
      }
      
      // Handle already absolute URLs (e.g., https://example.com/image.jpg)
      if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
        return relativeUrl;
      }
      
      // Handle root-relative URLs (e.g., /images/logo.png)
      const url = new URL(baseUrl);
      if (relativeUrl.startsWith('/')) {
        return `${url.origin}${relativeUrl}`;
      }
      
      // Handle document-relative URLs (e.g., images/logo.png)
      // This handles paths relative to the current document location
      return `${url.origin}/${relativeUrl}`.replace(/([^:]\/)\/+/g, '$1');
      
    } catch (e) {
      console.error('Error resolving URL:', e.message);
      return relativeUrl; // Return original if resolution fails
    }
  };

  // Extract page title from <title> tag or default to 'No title found'
  const title = $('title').text().trim() || 'No title found';

  // Extract meta description, prioritizing standard description then Open Graph description
  const metaDescription = $('meta[name="description"]').attr('content') || 
                         $('meta[property="og:description"]').attr('content') || 
                         'No description found';

  /**
   * Extract Open Graph metadata (used by Facebook, LinkedIn, etc.)
   * Open Graph tags help control how content appears when shared on social media
   */
  const openGraph = {};
  $('meta[property^="og:"]').each((_, element) => {
    const property = $(element).attr('property').replace('og:', '');
    const content = $(element).attr('content');
    if (property && content) {
      openGraph[property] = content;
    }
  });

  /**
   * Extract Twitter Card metadata (used by Twitter)
   * Twitter Cards enhance how content appears in Twitter feeds
   */
  const twitterCard = {};
  $('meta[name^="twitter:"]').each((_, element) => {
    const name = $(element).attr('name').replace('twitter:', '');
    const content = $(element).attr('content');
    if (name && content) {
      twitterCard[name] = content;
    }
  });

  /**
   * Extract all images from the page
   * Looks for img tags with src, data-src, or data-lazy-src attributes
   * Uses a Set to automatically avoid duplicate URLs
   */
  const images = new Set();
  $('img').each((_, element) => {
    // Check multiple possible attributes where image URLs might be stored
    const src = $(element).attr('src') || 
                $(element).attr('data-src') || 
                $(element).attr('data-lazy-src');
    
    if (src) {
      const resolvedUrl = resolveUrl(src);
      if (resolvedUrl) images.add(resolvedUrl);
    }
  });

  // Add Open Graph image to the images collection if available
  if (openGraph.image) {
    const resolvedUrl = resolveUrl(openGraph.image);
    if (resolvedUrl) images.add(resolvedUrl);
  }

  /**
   * Extract all hyperlinks from the page
   * Finds all <a> tags with href attributes, excluding anchors and javascript links
   * Uses a Set to automatically avoid duplicate URLs
   */
  const links = new Set();
  $('a[href]').each((_, element) => {
    const href = $(element).attr('href');
    
    // Skip anchor links and javascript pseudo-links
    if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
      const resolvedUrl = resolveUrl(href);
      if (resolvedUrl) links.add(resolvedUrl);
    }
  });

  /**
   * Return the extracted data in a structured format
   * Only include openGraph and twitterCard if they contain data
   * Convert Sets to Arrays for JSON compatibility
   */
  return {
    title,                    // Page title
    metaDescription,          // Meta description
    openGraph: Object.keys(openGraph).length > 0 ? openGraph : null,        // Open Graph data (if any)
    twitterCard: Object.keys(twitterCard).length > 0 ? twitterCard : null,  // Twitter Card data (if any)
    images: Array.from(images), // All unique image URLs
    links: Array.from(links)    // All unique hyperlink URLs
  };
}

// Export the function for use in other modules
module.exports = { parseHtml };