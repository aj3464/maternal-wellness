/**
 * Prompt for AI nutrition advice.
 * Returns a structured meal plan based on user profile.
 */
function nutritionPrompt({ weight, height, trimester, unit, dietaryRestrictions }) {
  const restrictions = dietaryRestrictions?.filter((r) => r !== 'none').join(', ') || 'none';

  return `You are a maternal nutrition advisor supporting a pregnant woman.

Her profile:
- Weight: ${weight} ${unit || 'kg'}
- Height: ${height} cm
- Trimester: ${trimester}
- Dietary restrictions: ${restrictions}

Generate a practical, personalised 7-day meal plan for her. Structure your response clearly with these sections:

1. **Nutritional priorities** (2–3 sentences on what she needs most this trimester)
2. **Daily meal plan** (breakfast, lunch, dinner, and 2 snacks for each of 7 days)
3. **Foods to avoid** (brief list relevant to her trimester)
4. **Hydration tip** (one practical tip)

Rules:
- Respect all dietary restrictions strictly
- Keep meals realistic and easy to prepare
- Use ingredients commonly available in India
- Include iron, calcium, folate, and protein sources appropriate for her trimester
- Do NOT recommend specific supplements or medication
- End with: "This meal plan is AI-generated guidance. Always consult your doctor or a registered dietitian for personalised medical nutrition advice."`;
}

module.exports = { nutritionPrompt };
