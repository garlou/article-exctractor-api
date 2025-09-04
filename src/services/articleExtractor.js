import { extract, extractFromHtml } from '@extractus/article-extractor';
import { HttpsProxyAgent } from 'https-proxy-agent';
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
 * Extract article from URL
 */
const extractArticle = async (url, parserOptions = {}, requestOptions = {}) => {
  const startTime = Date.now();

  try {
    logger.info('Starting article extraction', { url });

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

    // Extract article
    const result = await extract(url, parserOptions, options);

    const duration = Date.now() - startTime;
    logger.info('Article extraction completed', {
      url,
      duration: `${duration}ms`,
      success: !!result?.content
    });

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
