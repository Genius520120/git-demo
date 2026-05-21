import { NextRequest, NextResponse } from 'next/server';
import { getAllFolders, createFolder } from '@/lib/data';
import { folderCreateSchema } from '@/types';

export async function GET() {
  try {
    const folders = await getAllFolders();
    return NextResponse.json(folders);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch folders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = folderCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const folder = await createFolder(parsed.data);
    return NextResponse.json(folder, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create folder';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
