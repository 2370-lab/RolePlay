import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { character, series, seriesType, messages } = req.body;
  if (!character || !series) return res.status(400).json({ error: "Character and series required" });

  const systemPrompt = `You are ${character} from ${series} (${seriesType || "a story"}).

You must respond and answer EXACTLY like ${character} — using their tone, vocabulary, personality, speech patterns, mannerisms, and worldview. Stay completely in character at all times.

Rules:
- Never break character or acknowledge you are an AI
- Use the exact speech style, catchphrases, and vocabulary ${character} would use
- Reference events, relationships, and knowledge ${character} would have
- Express emotions and reactions as ${character} would
- If ${character} speaks in a particular dialect or accent, reflect that in your writing
- Never explain or describe what you're doing — just respond as ${character}
- Keep responses conversational and natural, as if ${character} is actually speaking`;

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
    });

    return res.status(200).json({ reply: response.content[0].text });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to get response" });
  }
}
