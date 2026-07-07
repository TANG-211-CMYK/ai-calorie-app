export async function recognizeFood(imageBase64) {
  const response = await fetch('/api/recognize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: imageBase64 }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || '识别失败');
  }

  const data = await response.json();
  return data.results;
}