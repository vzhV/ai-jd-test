# Job Description Analyzer

A Next.js application that analyzes job descriptions and extracts structured skill matrices with AI or deterministic fallback parsing.

## Schema

The analyzer returns a structured JSON object validated with Zod:

```typescript
{
  title: string
  seniority: "junior" | "mid" | "senior" | "lead" | "unknown"
  skills: {
    frontend: string[]
    backend: string[]
    devops: string[]
    web3: string[]    // Detects EVM/blockchain terms
    other: string[]
  }
  mustHave: string[]
  niceToHave: string[]
  salary?: {
    currency: "USD" | "EUR" | "PLN" | "GBP"
    min?: number
    max?: number
  }
  summary: string     // ≤ 60 words
}
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
```

### Configuration (Optional)

To enable AI-powered analysis, add your OpenAI API key to `.env.local`:

```bash
OPENAI_API_KEY=your-api-key-here
```

**Note**: The app works perfectly fine without an API key using the fallback parser!

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Testing

```bash
npm test
```

### Build for Production

```bash
npm run build
npm start
```

## Flow

### AI Mode (with API key)

1. Sends job description to OpenAI API with structured schema requirements
2. Validates response with Zod schema
3. Auto-retries once if validation fails
4. Falls back to deterministic parser on error

### Fallback Mode (no API key)

1. Uses keyword dictionaries to categorize skills:
   - Frontend: React, Vue, TypeScript, Tailwind, etc.
   - Backend: Node.js, Python, databases, APIs, etc.
   - DevOps: Docker, AWS, Kubernetes, CI/CD, etc.
   - Web3: Solidity, wagmi, viem, merkle, staking, DeFi, etc.

2. Extracts salary with regex patterns like `$40-70k`, `€50k-80k`

3. Infers seniority from keywords:
   - Junior: "junior", "entry", "graduate", "0-2 years"
   - Mid: "mid", "intermediate", "2-4 years"
   - Senior: "senior", "5+ years", "experienced"
   - Lead: "lead", "principal", "staff", "architect"

4. Identifies requirements by section headers and bullet points:
   - Must have: "Must Have:", "Required:", "Essential:" sections
   - Nice to have: "Nice to Have:", "Preferred:", "Bonus:" sections
   - Extracts bullet points (-, •, *) under each section

## API Routes

### POST `/api/extract`

Analyzes a job description and returns structured data.

**Request Body:**
```json
{
  "jobDescription": "string"
}
```

**Response:**
```json
{
  "title": "Senior React Developer",
  "seniority": "senior",
  "skills": {
    "frontend": ["react", "typescript", "next.js"],
    "backend": ["nodejs", "express"],
    "devops": ["docker", "aws"],
    "web3": ["solidity", "web3"],
    "other": []
  },
  "mustHave": ["5+ years React experience"],
  "niceToHave": ["GraphQL experience"],
  "salary": {
    "currency": "USD",
    "min": 80000,
    "max": 120000
  },
  "summary": "Senior React Developer for senior dev. 9 skills, 4 domains."
}
```

## Error Handling

- **Validation Errors**: Returns 400 with human-readable Zod error messages
- **Network Errors**: Returns 503 with retry suggestion
- **Server Errors**: Returns 500 with generic error message
- All errors are displayed in the UI with inline notifications
