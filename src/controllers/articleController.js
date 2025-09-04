import { extractArticle as extractArticleService, extractArticleFromHtml as extractArticleFromHtmlService } from '../services/articleExtractor.js';
import logger from '../utils/logger.js';

/**
 * Extract article from URL
 * POST /api/extract
 */
const extractArticle = async (req, res, next) => {
  try {
    const { url, parserOptions = {}, requestOptions = {} } = req.body;

    logger.info('Extract article request', {
      url,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    const result = await extractArticleService(url, parserOptions, requestOptions);

    res.json({
      success: true,
      message: 'Article extracted successfully',
      ...result
    });

  } catch (error) {
    logger.error('Extract article error', {
      error: error.message,
      url: req.body.url,
      ip: req.ip
    });
    next(error);
  }
};

/**
 * Extract article from URL (GET method for simple usage)
 * GET /api/extract?url=...
 */
const extractArticleGet = async (req, res, next) => {
  try {
    const { url } = req.query;
    const parserOptions = req.query.parserOptions ? JSON.parse(req.query.parserOptions) : {};
    const requestOptions = req.query.requestOptions ? JSON.parse(req.query.requestOptions) : {};

    logger.info('Extract article GET request', {
      url,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    const result = await extractArticleService(url, parserOptions, requestOptions);

    res.json({
      success: true,
      message: 'Article extracted successfully',
      ...result
    });

  } catch (error) {
    logger.error('Extract article GET error', {
      error: error.message,
      url: req.query.url,
      ip: req.ip
    });
    next(error);
  }
};

/**
 * Extract article from HTML content
 * POST /api/extract-html
 */
const extractArticleFromHtml = async (req, res, next) => {
  try {
    const { html, url = null, parserOptions = {} } = req.body;

    logger.info('Extract article from HTML request', {
      url: url || 'unknown',
      htmlLength: html.length,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    const result = await extractArticleFromHtmlService(html, url, parserOptions);

    res.json({
      success: true,
      message: 'Article extracted from HTML successfully',
      ...result
    });

  } catch (error) {
    logger.error('Extract article from HTML error', {
      error: error.message,
      url: req.body.url || 'unknown',
      ip: req.ip
    });
    next(error);
  }
};

export {
  extractArticle,
  extractArticleGet,
  extractArticleFromHtml
};
