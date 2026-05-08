const MODEL_URL = 'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2'

export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed.' })

  const token = process.env.HF_TOKEN || process.env.VITE_AI_TOKEN
  if (!token) return response.status(400).json({ error: 'Missing HF_TOKEN or VITE_AI_TOKEN.' })

  const { prompt, dashboardData } = request.body || {}
  if (!prompt || !dashboardData) return response.status(400).json({ error: 'Missing prompt or dashboardData.' })

  const scopedPrompt = `[INST]
You are a dashboard assistant. Answer only with the JSON dashboard data below.
If the answer is not present, say exactly: "I can only answer from the ISS and News data currently loaded in this dashboard. I do not have enough dashboard data for that question."
Never use outside knowledge. Never guess.

Dashboard data:
${JSON.stringify(dashboardData).slice(0, 9000)}

Question: ${prompt}
[/INST]`

  try {
    const upstream = await fetch(MODEL_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: scopedPrompt,
        parameters: { max_new_tokens: 180, temperature: 0.1, return_full_text: false },
      }),
    })
    const data = await upstream.json()
    if (!upstream.ok) return response.status(upstream.status).json(data)
    const answer = Array.isArray(data) ? data[0]?.generated_text : data.generated_text
    return response.status(200).json({ answer: cleanAnswer(answer) })
  } catch (error) {
    return response.status(502).json({ error: error.message || 'Hugging Face request failed.' })
  }
}

function cleanAnswer(answer = '') {
  return answer.replace(/\[\/?INST\]/g, '').trim()
}
