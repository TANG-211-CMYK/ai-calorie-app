export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { image } = req.body;
  if (!image) {
    return res.status(400).json({ error: 'Missing image data' });
  }

  const GLM_API_KEY = process.env.GLM_API_KEY;
  const GLM_API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

  const prompt = `You are a professional nutritionist. Analyze the food in the image.

Return ONLY a JSON object with:
{
  "advice": "overall weight loss advice in Chinese",
  "foods": [
    {
      "name": "food name in Chinese",
      "category": "one of [肉类, 蔬菜, 主食, 海鲜, 家常菜, 水果, 零食, 饮品]",
      "calories": calories in kcal,
      "weight": estimated grams,
      "protein": protein grams,
      "carbs": carbs grams,
      "fat": fat grams,
      "suggestedWeight": recommended grams,
      "suggestedCalories": calories for suggested portion,
      "calorieLevel": "低卡" if <150 kcal/100g, "中卡" if 150-250, "高卡" if >250,
      "suitable": true if good for weight loss,
      "reason": "brief reason in Chinese"
    }
  ]
}`;

  try {
    const response = await fetch(GLM_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GLM_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'glm-4.5v',
        messages: [{ role: 'user', content: [
          { type: 'image_url', image_url: { url: image } },
          { type: 'text', text: prompt },
        ]}],
        temperature: 0.3,
        max_tokens: 2048,
      }),
    });

    const data = await response.json();
    const content = data.choices[0].message.content;

    let parsed;
    try {
      parsed = JSON.parse(content);
      if (parsed.foods) return res.json(parsed);
      if (Array.isArray(parsed)) return res.json({ foods: parsed, advice: '' });
      return res.json({ foods: [], advice: content });
    } catch {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) return res.json({ foods: JSON.parse(jsonMatch[0]), advice: '' });
    }

    return res.json({ foods: [], advice: content });
  } catch (err) {
    console.error('AI Error:', err);
    return res.status(500).json({ error: 'AI识别失败' });
  }
}