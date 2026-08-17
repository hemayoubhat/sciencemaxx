'use server';

import { db } from '@/db';
import { posts } from '@/db/schema';
import { revalidatePath } from 'next/cache';

export async function createPost(formData: FormData) {
  const boardSlug = formData.get('boardSlug') as string;
  const parentId = formData.get('parentId') ? Number(formData.get('parentId')) : null;
  const title = (formData.get('title') as string) || null;
  const content = formData.get('content') as string;
  const wojakAvatar = (formData.get('wojakAvatar') as string) || 'doomer_scientist';
  const mediaUrl = (formData.get('mediaUrl') as string) || null;
  const mediaFileName = (formData.get('mediaFileName') as string) || null;

  if (!content || content.trim().length === 0) {
    throw new Error('Post content cannot be empty.');
  }

  // Generate anonymous poster ID hash
  const posterId = Math.random().toString(36).substring(2, 10).toUpperCase();

  await db.insert(posts).values({
    boardSlug,
    parentId,
    title,
    content,
    wojakAvatar,
    mediaUrl,
    mediaFileName,
    posterId,
  });

  revalidatePath(`/${boardSlug}`);
}