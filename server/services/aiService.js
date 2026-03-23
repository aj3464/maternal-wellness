const { GoogleGenerativeAI } = require('@google/generative-ai');
const { emotionPrompt } = require('../prompts/emotion');

// Initialise Gemini client once
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function getModel() {
  return genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
}

// ── Crisis detection ──────────────────────────────────────────────────────────
const CRISIS_KEYWORDS = [
  'hopeless', "can't cope", 'end it', "don't want to be here",
  'harm myself', 'hurt myself', 'suicidal', 'give up',
  'no point', 'worthless', 'want to die', 'kill myself',
  'not worth living', "can't go on", 'disappear forever',
];

function detectCrisis(text) {
  const lower = text.toLowerCase();
  const matched = CRISIS_KEYWORDS.filter((kw) => lower.includes(kw));
  const score = Math.min(matched.length / 3, 1); // normalise to 0–1
  return { distressDetected: matched.length > 0, distressScore: score };
}

// ── Safe JSON parse from Gemini response ──────────────────────────────────────
function parseJSON(text) {
  try {
    // Strip markdown code fences if Gemini wraps the response
    const clean = text.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch {
    return null;
  }
}

// ── analyzeEmotion ────────────────────────────────────────────────────────────
async function analyzeEmotion({ content, trimester }) {
  try {
    const model  = getModel();
    const prompt = emotionPrompt({ content, trimester });
    const result = await model.generateContent(prompt);
    const text   = result.response.text();
    const parsed = parseJSON(text);

    if (!parsed || !parsed.emotion || !parsed.response) {
      // Fallback if Gemini doesn't return valid JSON
      return {
        emotion:   'neutral',
        aiResponse: 'Thank you for sharing. I hear you, and your feelings are completely valid. Remember to be gentle with yourself today. Your doctor and loved ones are your most important support.',
      };
    }

    const validEmotions = ['happy', 'calm', 'anxious', 'sad', 'tired', 'hopeful', 'overwhelmed', 'grateful', 'neutral'];
    return {
      emotion:   validEmotions.includes(parsed.emotion) ? parsed.emotion : 'neutral',
      aiResponse: parsed.response,
    };
  } catch (error) {
    console.error('[aiService] analyzeEmotion error:', error.message);
    return {
      emotion:   'neutral',
      aiResponse: 'Thank you for sharing your thoughts. Your feelings are valid and you are doing wonderfully. Remember to reach out to your healthcare provider if anything feels overwhelming.',
    };
  }
}

// ── getNutritionAdvice ────────────────────────────────────────────────────────
// Implemented in Day 4
async function getNutritionAdvice({ weight, height, trimester, unit, dietaryRestrictions }) {
  const { nutritionPrompt } = require('../prompts/nutrition');
  try {
    const model  = getModel();
    const prompt = nutritionPrompt({ weight, height, trimester, unit, dietaryRestrictions });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('[aiService] getNutritionAdvice error:', error.message);
    return 'Unable to generate nutrition advice right now. Please try again shortly. In the meantime, focus on balanced meals with plenty of fruits, vegetables, protein, and water.';
  }
}

// ── chatWithAI ────────────────────────────────────────────────────────────────
// Implemented in Day 4
async function chatWithAI({ message, history, userContext }) {
  const { companionPrompt } = require('../prompts/companion');
  try {
    const model = getModel();
    const systemPrompt = companionPrompt(userContext);

    // Build conversation history for Gemini
    const formattedHistory = (history || []).map((msg) => ({
      role:  msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({
      history: [
        { role: 'user',  parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood. I am your maternal wellness companion and will follow all the guidelines you described.' }] },
        ...formattedHistory,
      ],
    });

    const result = await chat.sendMessage(message);
    return result.response.text();
  } catch (error) {
    console.error('[aiService] chatWithAI error:', error.message);
    return 'I am having trouble connecting right now. Please try again in a moment. If you have an urgent health concern, please contact your healthcare provider.';
  }
}

// ── getRecommendations ────────────────────────────────────────────────────────
// Implemented in Day 5
async function getRecommendations({ trimester, lastEmotion, lastWeight }) {
  const { recommendPrompt } = require('../prompts/recommend');
  try {
    const model  = getModel();
    const prompt = recommendPrompt({ trimester, lastEmotion, lastWeight });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('[aiService] getRecommendations error:', error.message);
    return 'Stay hydrated, rest when you can, and reach out to your support network. Your healthcare provider is always your best resource for personalised guidance.';
  }
}

// ── getDailyTip ───────────────────────────────────────────────────────────────
async function getDailyTip(trimester) {
  const FALLBACK_TIPS = {
    1: 'Take folic acid daily and stay hydrated. Rest as much as your body needs — first trimester fatigue is completely normal.',
    2: 'This is often the most comfortable trimester. Start gentle prenatal exercises if your doctor approves, and enjoy this energy boost.',
    3: 'Practice your breathing exercises and prepare your hospital bag. Sleep on your left side for better circulation.',
  };

  try {
    const model  = getModel();
    const prompt = `Give one short, practical wellness tip (2 sentences maximum) for a woman in her ${trimester} trimester of pregnancy. Be warm and specific. No diagnosis, no medication advice.`;
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch {
    return FALLBACK_TIPS[trimester] || FALLBACK_TIPS[1];
  }
}

module.exports = {
  analyzeEmotion,
  getNutritionAdvice,
  chatWithAI,
  getRecommendations,
  getDailyTip,
  detectCrisis,
};
