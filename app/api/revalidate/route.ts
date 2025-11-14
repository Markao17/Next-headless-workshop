import { revalidateTag, revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const headerSecret = req.headers.get('x-revalidate-secret') ?? '';
  if (headerSecret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const { tags = [], path } = await req.json();

  for (const tag of tags) {
    revalidateTag(tag, 'max');
  }

  if (path) {
    revalidatePath(path); // por ex. "/news"
  }

  return NextResponse.json({ ok: true });
}
