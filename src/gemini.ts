import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildPrompt, trimReview, type ReviewInput } from "./prompt";

export async function generateReview(
  apiKey: string,
  model: string,
  input: ReviewInput
): Promise<string> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const m = genAI.getGenerativeModel({ model });
  const prompt = buildPrompt(input);
  const result = await m.generateContent(prompt);
  return trimReview(result.response.text());
}
