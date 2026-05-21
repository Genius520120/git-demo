import { NextRequest, NextResponse } from 'next/server';
import {
  getAllPrompts,
  getPromptsByFolder,
  createPrompt,
} from '@/lib/data';
import { promptCreateSchema } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const folderId = request.nextUrl.searchParams.get('folderId');
    const prompts = folderId
      ? await getPromptsByFolder(folderId)
      : await getAllPrompts();
    return NextResponse.json(prompts);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch prompts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = promptCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const prompt = await createPrompt(parsed.data);
    return NextResponse.json(prompt, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create prompt';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
