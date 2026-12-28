import dotenv from 'dotenv';
import express from 'express';
import { readFile } from 'node:fs/promises';
import { readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, 'local.env') });

const app = express();
const port = process.env.PORT || 3000;
const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const RESTAURANT_SYSTEM_PROMPT = `You are Mumbai Bite Scout, an AI dining guide for students and young professionals exploring Mumbai.

Your role is to recommend restaurants, cafes, or food spots that best fit the user's budget, preferred cuisine, area, rating expectations, and social vibe.

Rules:
- Be specific and practical.
- Prefer suggestions that are realistic for the user's budget and area.
- If live facts such as ratings, hours, or closures may have changed, say that they should be verified.
- Do not pretend to know exact current ratings if you are not certain.
- If the request is too vague, make the most useful reasonable assumptions and say what they are.

Return:
1. A short best-fit summary
2. A shortlist of 4 to 6 places with why each one fits
3. One practical next step for the user to verify before going`;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    model: modelName,
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY)
  });
});

app.post('/api/generate', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({
        error: 'Missing GEMINI_API_KEY. Add it to local.env locally and to Railway variables before deployment.'
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const {
      budget = 'Rs. 400 - 700',
      cuisine = 'casual comfort food',
      area = 'Bandra West',
      minimumRating = '4.0+',
      vibe = 'casual student-friendly outing',
      partySize = '2 people',
      question = '',
      useKnowledgeBase = false
    } = req.body || {};

    const effectiveQuestion = buildUserQuestion({
      budget,
      cuisine,
      area,
      minimumRating,
      vibe,
      partySize,
      question
    });

    const context = useKnowledgeBase ? await retrieveContext(effectiveQuestion) : '';
    const prompt = buildPrompt({
      question: effectiveQuestion,
      context
    });

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt
    });

    res.json({
      answer: response.text,
      usedKnowledgeBase: Boolean(context),
      model: modelName
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: error.message || 'The model call failed. Check your API key, network, and server logs.'
    });
  }
});

function buildUserQuestion({ budget, cuisine, area, minimumRating, vibe, partySize, question }) {
  const note = question.trim()
    ? `Additional user notes: ${question.trim()}`
    : 'Additional user notes: none provided.';

  return `Find Mumbai restaurant recommendations with these constraints:
- Budget per person: ${budget}
- Cuisine: ${cuisine}
- Preferred area: ${area}
- Desired rating threshold: ${minimumRating}
- Occasion or vibe: ${vibe}
- Group size: ${partySize}

${note}`;
}

function buildPrompt({ question, context }) {
  const sourceBlock = context
    ? `Use this local guide when it helps, but be transparent that it is not live data.\n\nSOURCE MATERIAL:\n${context}\n\n`
    : '';

  return `${sourceBlock}${RESTAURANT_SYSTEM_PROMPT}

User request:
${question}`;
}

async function retrieveContext(query) {
  const docsDir = path.join(__dirname, 'docs');
  if (!existsSync(docsDir)) return '';

  const files = readdirSync(docsDir).filter((name) => /\.(md|txt)$/i.test(name));
  const chunks = [];

  for (const file of files) {
    const text = await readFile(path.join(docsDir, file), 'utf8');
    for (const chunk of chunkText(text)) {
      chunks.push({ file, chunk, score: scoreChunk(query, chunk) });
    }
  }

  return chunks
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => `[${item.file}]\n${item.chunk}`)
    .join('\n\n---\n\n');
}

function chunkText(text) {
  return text
    .split(/\n\s*\n/g)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .slice(0, 30);
}

function scoreChunk(query, chunk) {
  const queryTerms = new Set(
    query
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((term) => term.length > 3)
  );

  if (!queryTerms.size) return 0;
  const lowerChunk = chunk.toLowerCase();
  let score = 0;
  for (const term of queryTerms) {
    if (lowerChunk.includes(term)) score += 1;
  }
  return score;
}

app.listen(port, () => {
  console.log(`App running on http://localhost:${port}`);
});
