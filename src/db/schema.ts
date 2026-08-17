import { pgTable, serial, text, timestamp, boolean, integer } from 'drizzle-orm/pg-core';

export const boards = pgTable('boards', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(), // e.g. sci, health, papers
  name: text('name').notNull(),
  description: text('description'),
});

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  boardSlug: text('board_slug').notNull(),
  parentId: integer('parent_id'), // NULL = Thread starter, Number = Reply ID
  title: text('title'),
  content: text('content').notNull(),
  mediaUrl: text('media_url'),
  mediaFileName: text('media_file_name'),
  wojakAvatar: text('wojak_avatar').default('doomer_scientist'),
  posterId: text('poster_id').notNull(),
  isModPost: boolean('is_mod_post').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Board = typeof boards.$inferSelect;
export type Post = typeof posts.$inferSelect;