import { extract, extractFromHtml } from '@extractus/article-extractor';
import { HttpsProxyAgent } from 'https-proxy-agent';
import axios from 'axios';
import config from '../config/index.js';
import logger from '../utils/logger.js';

/**
 * Create proxy agent if proxy configuration is provided
 */
const createProxyAgent = () => {
  if (!config.proxy.url) {
    return null;
  }

  let proxyUrl = config.proxy.url;

  // Add authentication if provided
  if (config.proxy.username && config.proxy.password) {
    const url = new URL(proxyUrl);
    url.username = config.proxy.username;
    url.password = config.proxy.password;
    proxyUrl = url.toString();
  }

  return new HttpsProxyAgent(proxyUrl);
};

/**
 * Fallback function to fetch HTML using axios
 */
const fetchHtmlWithAxios = async (url, options = {}) => {
  const axiosConfig = {
    method: 'GET',
    url: url,
    timeout: config.request.timeout,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      'Cache-Control': 'no-cache',
      ...options.headers
    },
    // Add proxy if configured
    ...(options.agent && { httpsAgent: options.agent }),
    // Handle redirects
    maxRedirects: 5,
    // Validate status
    validateStatus: (status) => status >= 200 && status < 300
  };

  logger.info('Fetching HTML with axios', {
    url,
    hasAgent: !!options.agent,
    timeout: axiosConfig.timeout
  });

  const response = await axios(axiosConfig);

  logger.info('HTML fetched successfully with axios', {
    url,
    status: response.status,
    contentLength: response.data.length,
    contentType: response.headers['content-type']
  });

  return response.data;
};

/**
 * Extract article from URL
 */
const extractArticle = async (url, parserOptions = {}, requestOptions = {}) => {
  const startTime = Date.now();

  try {
    logger.info('Starting article extraction', { url });

    // Basic URL validation
    try {
      new URL(url);
    } catch (urlError) {
      throw new Error(`Invalid URL format: ${url}`);
    }

    // Create request options with timeout and proxy
    const options = {
      signal: AbortSignal.timeout(config.request.timeout),
      ...requestOptions
    };

    // Add proxy agent if configured
    const proxyAgent = createProxyAgent();
    if (proxyAgent) {
      options.agent = proxyAgent;
    }

    // Add some basic headers to avoid blocking
    options.headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive',
      ...options.headers
    };

    logger.info('Request options prepared', {
      url,
      hasAgent: !!options.agent,
      hasHeaders: !!options.headers,
      timeout: config.request.timeout
    });

    // Try direct extraction first
    let result;
    try {
      logger.info('Attempting direct extraction with @extractus/article-extractor', { url });
      result = await extract(url, parserOptions, options);
      logger.info('Direct extraction succeeded', { url });
    } catch (directError) {
      logger.warn('Direct extraction failed, trying axios fallback', {
        url,
        error: directError.message,
        errorCode: directError.code
      });

      // Fallback: fetch HTML with axios, then extract
      try {
        const html = await fetchHtmlWithAxios(url, options);
        result = await extractFromHtml(html, url, parserOptions);
        logger.info('Axios fallback extraction succeeded', { url });
      } catch (fallbackError) {
        logger.error('Both direct extraction and axios fallback failed', {
          url,
          directError: directError.message,
          fallbackError: fallbackError.message
        });
        // Re-throw the original error
        throw directError;
      }
    }

    const duration = Date.now() - startTime;

    // Debug logging to see what we're getting back
    logger.info('Article extraction completed', {
      url,
      duration: `${duration}ms`,
      success: !!result?.content,
      resultKeys: result ? Object.keys(result) : 'null',
      hasContent: !!result?.content,
      contentLength: result?.content ? result.content.length : 0,
      title: result?.title || 'no title',
      description: result?.description || 'no description'
    });

    // Check if we got a valid result
    if (!result || !result.content || result.content.trim().length === 0) {
      logger.warn('Article extraction returned empty or invalid result', {
        url,
        result: result,
        hasResult: !!result,
        hasContent: !!result?.content,
        contentLength: result?.content ? result.content.length : 0
      });

      throw new Error('No article content could be extracted from the provided URL');
    }

    return {
      success: true,
      data: result,
      metadata: {
        url,
        extractionTime: duration,
        timestamp: new Date().toISOString()
      }
    };

  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Article extraction failed', {
      url,
      error: error.message,
      duration: `${duration}ms`
    });

    // Handle specific error types
    if (error.name === 'AbortError' || error.name === 'TimeoutError') {
      throw new Error('Request timeout - the article extraction took too long');
    }

    if (error.code === 'ENOTFOUND') {
      throw new Error('Unable to reach the provided URL - please check if the URL is correct');
    }

    if (error.code === 'ECONNREFUSED') {
      throw new Error('Connection refused - the target server is not responding');
    }

    throw new Error(`Article extraction failed: ${error.message}`);
  }
};

/**
 * Extract article from HTML content
 */
const extractArticleFromHtml = async (html, url = null, parserOptions = {}) => {
  const startTime = Date.now();

  try {
    logger.info('Starting article extraction from HTML', {
      url: url || 'unknown',
      htmlLength: html.length
    });

    // Extract article from HTML
    const result = await extractFromHtml(html, url, parserOptions);

    const duration = Date.now() - startTime;
    logger.info('Article extraction from HTML completed', {
      url: url || 'unknown',
      duration: `${duration}ms`,
      success: !!result?.content
    });

    return {
      success: !!result?.content,
      data: result,
      metadata: {
        url: url || 'unknown',
        extractionTime: duration,
        timestamp: new Date().toISOString()
      }
    };

  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Article extraction from HTML failed', {
      url: url || 'unknown',
      error: error.message,
      duration: `${duration}ms`
    });

    throw new Error(`Article extraction from HTML failed: ${error.message}`);
  }
};

export {
  extractArticle,
  extractArticleFromHtml
};
