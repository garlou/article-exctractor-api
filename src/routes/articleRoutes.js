import express from 'express';
const router = express.Router();
import { extractArticle, extractArticleGet, extractArticleFromHtml } from '../controllers/articleController.js';
import { validate, validateUrl, extractSchema, extractFromHtmlSchema } from '../middleware/validation.js';
import { authenticateApiKey } from '../middleware/auth.js';

// Apply authentication middleware to all routes
router.use(authenticateApiKey);

/**
 * @route   POST /api/extract
 * @desc    Extract article from URL
 * @access  Private (requires API key if enabled)
 */
router.post('/extract', validate(extractSchema), extractArticle);

/**
 * @route   GET /api/extract
 * @desc    Extract article from URL (simple GET method)
 * @access  Private (requires API key if enabled)
 */
router.get('/extract', validateUrl, extractArticleGet);

/**
 * @route   POST /api/extract-html
 * @desc    Extract article from HTML content
 * @access  Private (requires API key if enabled)
 */
router.post('/extract-html', validate(extractFromHtmlSchema), extractArticleFromHtml);

export default router;
