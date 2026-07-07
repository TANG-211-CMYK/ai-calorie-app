const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 5173;
const DIST = path.join(__dirname, 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const GLM_API_KEY='a6a396eb796e4ef495cf633bb23afa9c.PaVWL2qTChuK6kiC';
const GLM_API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

async function recognizeFoodAI(imageBase64) {
  const prompt = `You are a professional nutritionist. Analyze the food in the image.

Step 1: Identify ALL food items with their nutritional data.
Step 2: For each food, evaluate if it is suitable for weight loss (减脂).

Return ONLY a JSON object with:
{
  "advice": "overall weight loss advice in Chinese (e.g. 这顿营养均衡，适合减脂 / 热量偏高，建议减少主食 / 蛋白质丰富，很适合减脂)",
  "foods": [
    {
      "name": "food name in Chinese",
      "category": "one of [肉类, 蔬菜, 主食, 海鲜, 家常菜, 水果, 零食, 饮品]",
      "weight": estimated grams,
      "calories": calories in kcal,
      "protein": protein grams,
      "carbs": carbs grams, 
      "fat": fat grams,
      "suggestedWeight": recommended portion grams,
      "suggestedCalories": calories for suggested portion,
      "calorieLevel": "低卡" if <150 kcal/100g, "中卡" if 150-250, "高卡" if >250,
      "suitable": true if good for weight loss, false otherwise,
      "reason": "brief reason in Chinese why suitable or not (e.g. 高蛋白低脂肪 / 碳水较高注意控制)"
    }
  ]
}`;

  const response = await fetch(GLM_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GLM_API_KEY}` },
    body: JSON.stringify({
      model: 'glm-4.5v',
      messages: [{ role: 'user', content: [
        { type: 'image_url', image_url: { url: imageBase64 } },
        { type: 'text', text: prompt },
      ]}],
      temperature: 0.3,
      max_tokens: 2048,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (jsonMatch) return JSON.parse(jsonMatch[0]);
  throw new Error('AI response format error: ' + content);
}

http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/recognize') {
    try {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        try {
          const { image } = JSON.parse(body);
          if (!image) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Missing image data' }));
          }
          console.log('AI recognizing...');
          const results = await recognizeFoodAI(image);
          console.log('Found', results.length, 'foods');
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ results }));
        } catch (err) {
          console.error('Recognition failed:', err.message);
          res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  let filePath = path.join(DIST, req.url === '/' ? '/index.html' : req.url.split('?')[0]);
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    filePath = path.join(DIST, 'index.html');
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}).listen(PORT, '0.0.0.0', () => {
  console.log('Server: http://localhost:' + PORT);
  console.log('AI: POST /api/recognize (GLM-4.5V, key in backend only)');
});
