const { GoogleGenAI } = require('@google/genai');

const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

const getAiClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is missing in server/.env');
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const generateWithRetry = async (ai, contents, retries = 3) => {
  let lastError;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
      });
    } catch (err) {
      lastError = err;
      const isTemporary =
        err?.status === 503 ||
        err?.status === 429 ||
        err?.message?.includes('UNAVAILABLE') ||
        err?.message?.includes('high demand');

      if (!isTemporary || attempt === retries) {
        throw err;
      }

      await sleep(attempt * 1000);
    }
  }
  throw lastError;
};

exports.explainContent = async (req, res) => {
  try {
    const { content, type = 'code' } = req.body;
    if (!content) return res.status(400).json({ message: 'Content is required' });

    const ai = getAiClient();
    const prompt =
      type === 'code'
        ? `You are a senior software engineer. Explain the following code clearly in Markdown, breaking down its purpose, key logic, and any potential improvements or edge cases:\n\n\`\`\`\n${content}\n\`\`\``
        : `Summarize and explain the core concepts in these project notes in clear, actionable Markdown bullet points:\n\n${content}`;

    const response = await generateWithRetry(ai, prompt);
    res.json({ result: response.text });
  } catch (error) {
    console.error('Gemini explainContent error:', error);
    const statusCode = error?.status === 503 ? 503 : 500;
    res.status(statusCode).json({
      message:
        statusCode === 503
          ? 'Gemini model is temporarily busy due to high demand. Please try again in a moment.'
          : 'Gemini AI Error',
      error: error.message,
    });
  }
};

exports.generateDocs = async (req, res) => {
  try {
    const { content, mode = 'docs' } = req.body;
    if (!content) return res.status(400).json({ message: 'Content is required' });

    const ai = getAiClient();
    const prompt =
      mode === 'docs'
        ? `Generate clean, comprehensive technical documentation (including function descriptions, parameters, return values, and usage examples) in Markdown for the following code:\n\n\`\`\`\n${content}\n\`\`\``
        : `Improve and structure the following project notes using clean Markdown (headers, checklists, bold highlights) to make them clearer, well-organized, and professional. Return ONLY the improved Markdown:\n\n${content}`;

    const response = await generateWithRetry(ai, prompt);
    res.json({ result: response.text });
  } catch (error) {
    console.error('Gemini generateDocs error:', error);
    const statusCode = error?.status === 503 ? 503 : 500;
    res.status(statusCode).json({
      message:
        statusCode === 503
          ? 'Gemini model is temporarily busy due to high demand. Please try again in a moment.'
          : 'Gemini AI Error',
      error: error.message,
    });
  }
};

exports.generateReadme = async (req, res) => {
  try {
    const { title, description, techStack, filesList } = req.body;
    const ai = getAiClient();
    const prompt = `Generate a complete, professional GitHub README.md for a project with these details:
- Project Name: ${title}
- Description: ${description || 'A modern collaborative software project'}
- Tech Stack: ${techStack || 'Full-Stack Web Technologies'}
- Uploaded Project Files: ${filesList && filesList.length ? filesList.join(', ') : 'Core source files'}

Include Badges, Overview, Key Features, Tech Stack, Getting Started / Installation, and Contributing sections in pure Markdown.`;

    const response = await generateWithRetry(ai, prompt);
    res.json({ result: response.text });
  } catch (error) {
    console.error('Gemini generateReadme error:', error);
    const statusCode = error?.status === 503 ? 503 : 500;
    res.status(statusCode).json({
      message:
        statusCode === 503
          ? 'Gemini model is temporarily busy due to high demand. Please try again in a moment.'
          : 'Gemini AI Error',
      error: error.message,
    });
  }
};