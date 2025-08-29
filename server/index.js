// Import required packages
const express = require('express');        // Web framework for building API routes
const cors = require('cors');              // Middleware to allow cross-origin requests
const helmet = require('helmet');          // Security middleware (sets various HTTP headers)
const rateLimit = require('express-rate-limit'); // Middleware to limit repeated requests
const axios = require('axios');            // HTTP client to fetch external websites
const { parseHtml } = require('./utils/parseHtml'); // Custom function to extract data from HTML

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000; // Use environment port or default 5000

/* ========================
   🔒 SECURITY MIDDLEWARE
======================== */
// Helmet helps protect against well-known web vulnerabilities
app.use(helmet({
  contentSecurityPolicy: false, // Disabled for dev to avoid CSP errors
}));

/* ========================
   🌐 CORS MIDDLEWARE
======================== */
// Allows requests from frontend (React/Vite or deployed frontend)
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL   // Use frontend URL in production
    : 'http://localhost:5173',   // Default Vite dev server
  credentials: true              // Allow cookies/auth headers if needed
}));

/* ========================
   🚦 RATE LIMITING
======================== */
// Prevent abuse by limiting API requests per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Time window: 15 minutes
  max: 100,                 // Max 100 requests per IP in that window
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter); // Apply limiter only to API routes

/* ========================
   📦 BODY PARSING
======================== */
// Parse JSON request bodies (up to 10MB payloads allowed)
app.use(express.json({ limit: '10mb' }));

/* ========================
   🔍 HELPER: Validate URL
======================== */
// Ensures the user provided a valid http(s) URL
function isValidUrl(url) {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch (error) {
    return false;
  }
}

/* ========================
   📊 MAIN ANALYZE ENDPOINT
======================== */
// POST /api/analyze
// Accepts a website URL, fetches its HTML, extracts metadata/images/links
app.post('/api/analyze', async (req, res) => {
  try {
    const { url } = req.body;

    // 1. Validate request
    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'URL is required'
      });
    }

    if (!isValidUrl(url)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid URL format. Please include http:// or https://'
      });
    }

    // 2. Fetch website HTML using axios
    const response = await axios.get(url, {
      timeout: 10000, // Abort if request takes longer than 10s
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WebsiteAnalyzer/1.0; +https://github.com/website-analyzer)'
      },
      maxRedirects: 5, // Follow up to 5 redirects
      validateStatus: (status) => status < 500 // Only throw for 5xx errors, handle 4xx manually
    });

    // 3. Ensure the response is HTML (ignore JSON, images, etc.)
    const contentType = response.headers['content-type'] || '';
    if (!contentType.includes('text/html')) {
      return res.status(400).json({
        success: false,
        error: 'URL did not return HTML content'
      });
    }

    // 4. Parse HTML and extract title, description, images, links
    const websiteData = parseHtml(response.data, url);

    // 5. Return structured JSON response
    res.json({
      success: true,
      data: {
        url,
        ...websiteData
      }
    });

  } catch (error) {
    console.error('Analysis error:', error.message);

    // Handle common error scenarios gracefully
    if (error.code === 'ECONNABORTED') {
      return res.status(408).json({
        success: false,
        error: 'Request timeout. The website took too long to respond.'
      });
    }

    if (error.response) {
      return res.status(error.response.status).json({
        success: false,
        error: `Website returned error: ${error.response.status} ${error.response.statusText}`
      });
    }

    if (error.request) {
      return res.status(502).json({
        success: false,
        error: 'No response received from the website. It may be down or blocking requests.'
      });
    }

    // Fallback: Unknown server error
    res.status(500).json({
      success: false,
      error: 'Failed to analyze website. Please try again.'
    });
  }
});

/* ========================
   🩺 HEALTH CHECK
======================== */
// GET /api/health
// Simple endpoint to confirm API is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Website analyzer API is running' });
});

/* ========================
   🚀 START SERVER
======================== */
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API health check: http://localhost:${PORT}/api/health`);
});

// Export app for testing or external usage
module.exports = app;
