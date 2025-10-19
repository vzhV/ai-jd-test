import OpenAI from 'openai';
import { SkillMatrix, SkillMatrixSchema } from './schema';
import { parseJobDescription } from './fallback-parser';

export class AIAdapter {
  private openai: OpenAI | null = null;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({
        apiKey,
      });
    }
  }

  async analyzeJobDescription(jd: string): Promise<SkillMatrix> {
    console.log('apiKey', process.env.OPENAI_API_KEY);
    if (!this.openai) {
      console.log('No API key found, using fallback parser');
      return parseJobDescription(jd);
    }

    try {
      return await this.callAIWithRetry(jd);
    } catch (error) {
      console.error('AI analysis failed, falling back to parser:', error);
      return parseJobDescription(jd);
    }
  }

  private async callAIWithRetry(jd: string, retryCount = 0): Promise<SkillMatrix> {
    const maxRetries = 1;
    
    try {
      const response = await this.openai!.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a job description analyzer. Extract structured information from job descriptions and return ONLY valid JSON matching this exact schema:

{
  "title": "string",
  "seniority": "junior" | "mid" | "senior" | "lead" | "unknown",
  "skills": {
    "frontend": ["string"],
    "backend": ["string"],
    "devops": ["string"],
    "web3": ["string"],
    "other": ["string"]
  },
  "mustHave": ["string"],
  "niceToHave": ["string"],
  "salary": {
    "currency": "USD" | "EUR" | "PLN" | "GBP",
    "min": number,
    "max": number
  },
  "summary": "string (max 60 words)"
}

Rules:
- Return ONLY the JSON object, no other text
- For web3 skills, detect EVM/blockchain terms like solidity, wagmi, viem, merkle, staking, defi, nft, etc.
- Extract salary ranges like $40-70k, €50k-80k, etc.
- Infer seniority from keywords like "junior", "senior", "lead", "5+ years", etc.
- Categorize skills appropriately (frontend: React, Vue, CSS; backend: Node.js, Python, databases; devops: Docker, AWS, CI/CD)
- Summary must be exactly 60 words or less (count words by splitting on spaces, not characters)`
          },
          {
            role: 'user',
            content: jd
          }
        ],
        temperature: 0.1,
        max_tokens: 1000,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No content in AI response');
      }

      let jsonContent = content.trim();
      
      if (jsonContent.startsWith('```json')) {
        jsonContent = jsonContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (jsonContent.startsWith('```')) {
        jsonContent = jsonContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      const parsed = JSON.parse(jsonContent);
      return SkillMatrixSchema.parse(parsed);

    } catch (error) {
      console.error(`AI call failed (attempt ${retryCount + 1}):`, error);
      
      if (retryCount < maxRetries) {
        return this.callAIWithRetry(
          `Please fix this JSON to match the exact schema. Original job description: ${jd}`,
          retryCount + 1
        );
      }
      
      throw error;
    }
  }
}
