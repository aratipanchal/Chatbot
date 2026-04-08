import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Chatbot Portal",
      },
      body: JSON.stringify({
        "model": "openai/gpt-4o-mini", // Updated to GPT-4o-mini as requested
        "messages": [
          {
            "role": "system",
            "content": "You are a helpful assistant. Keep your answers concise and professional."
          },
          ...messages // Passing the conversation history
        ],
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      return NextResponse.json({ error: data.error?.message || 'Failed to fetch' }, { status: response.status });
    }

    const answer = data.choices[0].message.content;
    return NextResponse.json({ answer });
    
  } catch (error: any) {
    console.error('Chat error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
