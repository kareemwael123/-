import { ChatMessage, NvidiaModel } from '../types';

const BASE_URL = 'https://integrate.api.nvidia.com/v1';

const makeHeaders = (apiKey: string) => ({
  Authorization: `Bearer ${apiKey}`,
  'Content-Type': 'application/json',
});

export async function fetchNvidiaModels(apiKey: string): Promise<NvidiaModel[]> {
  const response = await fetch(`${BASE_URL}/models`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    throw new Error('Unable to load models');
  }

  const data = await response.json();
  return data.data || [];
}

export async function generateTextReply(
  apiKey: string,
  model: string,
  messages: ChatMessage[]
): Promise<string> {
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: makeHeaders(apiKey),
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
      top_p: 0.9,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    throw new Error('Text generation failed');
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content || 'لم أستلم رد من الموديل.';
}

export async function generateImage(apiKey: string, model: string, prompt: string): Promise<string> {
  const response = await fetch(`${BASE_URL}/images/generations`, {
    method: 'POST',
    headers: makeHeaders(apiKey),
    body: JSON.stringify({
      model,
      prompt,
      size: '1024x1024',
      quality: 'high',
      response_format: 'b64_json',
    }),
  });

  if (!response.ok) {
    throw new Error('Image generation failed');
  }

  const data = await response.json();
  const base64 = data?.data?.[0]?.b64_json;
  if (!base64) {
    throw new Error('No image payload returned');
  }

  return `data:image/png;base64,${base64}`;
}
