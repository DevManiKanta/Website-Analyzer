/**
 * API Service Module
 * 
 * This module handles all communication with the backend API.
 * It provides functions for analyzing websites and checking API health status.
 * Uses axios for HTTP requests with proper error handling and configuration.
 */

import axios from 'axios';

/**
 * API Base URL Configuration
 * 
 * In development: uses localhost:5000 (backend server)
 * In production: uses environment variable or defaults to '/api'
 * 
 * VITE_API_URL should be set in production environment variables
 * Example: VITE_API_URL=https://your-api-domain.com/api
 */
const API_BASE_URL = import.meta.env.PROD 
  ? import.meta.env.VITE_API_URL || '/api'  // Production: use env variable or default
  : 'http://localhost:5000/api';             // Development: local backend

/**
 * Axios Instance Configuration
 * 
 * Creates a pre-configured axios instance with:
 * - Base URL for all requests
 * - 15-second timeout to prevent hanging requests
 * - JSON content type header
 */
const api = axios.create({
  baseURL: API_BASE_URL,      // Base URL for all API requests
  timeout: 15000,             // 15-second timeout (milliseconds)
  headers: {
    'Content-Type': 'application/json',  // Always send JSON data
  }
});

/**
 * Analyze a website by sending its URL to the backend API
 * 
 * @param {string} url - The website URL to analyze (must include http:// or https://)
 * @returns {Promise<Object>} Promise that resolves to the analysis results
 * @throws {Error} Throws detailed error messages based on failure type
 * 
 * @example
 * try {
 *   const result = await analyzeWebsite('https://example.com');
 *   console.log(result.data);
 * } catch (error) {
 *   console.error('Analysis failed:', error.message);
 * }
 */
export const analyzeWebsite = async (url) => {
  try {
    // Send POST request to /analyze endpoint with URL in request body
    const response = await api.post('/analyze', { url });
    
    // Return the response data (should contain success status and analysis results)
    return response.data;
    
  } catch (error) {
    /**
     * Comprehensive error handling:
     * 
     * error.response: Server responded with error status (4xx, 5xx)
     * error.request: Request made but no response received (network issues)
     * error: Other errors (configuration, etc.)
     */
    
    if (error.response) {
      // Server responded with error status code (4xx or 5xx)
      // Use server's error message or default message
      throw new Error(error.response.data.error || `Server error: ${error.response.status}`);
      
    } else if (error.request) {
      // Request was made but no response received
      // Usually indicates network issues or backend not running
      throw new Error('No response from server. Please check your internet connection and ensure the backend is running.');
      
    } else {
      // Other errors (configuration, etc.)
      throw new Error('Request failed to be created. Please try again.');
    }
  }
};

/**
 * Check the health status of the backend API
 * 
 * Useful for verifying that the backend is running and accessible
 * before attempting to make analysis requests.
 * 
 * @returns {Promise<Object>} Promise that resolves to health status information
 * @throws {Error} Throws error if health check fails
 * 
 * @example
 * try {
 *   const health = await checkHealth();
 *   console.log('API status:', health.status);
 * } catch (error) {
 *   console.error('Health check failed:', error.message);
 * }
 */
export const checkHealth = async () => {
  try {
    // Send GET request to /health endpoint
    const response = await api.get('/health');
    
    // Return the health status data
    return response.data;
    
  } catch (error) {
    // Health check failed - rethrow with descriptive message
    throw new Error('API health check failed. The backend server may be down.');
  }
};

/**
 * Default export of the configured axios instance
 * 
 * Can be imported directly for custom API requests:
 * import api from './services/api';
 * api.get('/custom-endpoint');
 */
export default api;