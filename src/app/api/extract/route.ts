import { NextRequest, NextResponse } from 'next/server';
import { AIAdapter } from '@/lib/ai-adapter';
import { SkillMatrixSchema } from '@/lib/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobDescription } = body;

    if (!jobDescription || typeof jobDescription !== 'string') {
      return NextResponse.json(
        { error: 'Job description is required and must be a string' },
        { status: 400 }
      );
    }

    if (jobDescription.trim().length === 0) {
      return NextResponse.json(
        { error: 'Job description cannot be empty' },
        { status: 400 }
      );
    }

    const aiAdapter = new AIAdapter();
    const result = await aiAdapter.analyzeJobDescription(jobDescription);

    const validatedResult = SkillMatrixSchema.parse(result);

    return NextResponse.json(validatedResult);

  } catch (error) {
    console.error('Error analyzing job description:', error);

    if (error instanceof Error) {
      if (error.name === 'ZodError') {
        return NextResponse.json(
          { 
            error: 'Validation failed', 
            details: error.message,
            type: 'validation_error'
          },
          { status: 400 }
        );
      }

      if (error.message.includes('fetch') || error.message.includes('network')) {
        return NextResponse.json(
          { 
            error: 'Network error occurred. Please try again.',
            type: 'network_error'
          },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      { 
        error: 'An unexpected error occurred. Please try again.',
        type: 'server_error'
      },
      { status: 500 }
    );
  }
}
