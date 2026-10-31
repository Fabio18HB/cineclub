import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
export const users = sqliteTable('users',{id:text('id').primaryKey(),email:text('email').notNull().unique(),name:text('name').notNull(),hash:text('hash').notNull(),salt:text('salt').notNull(),bio:text('bio').notNull().default(''),created:integer('created').notNull()});
export const sessions = sqliteTable('sessions',{id:text('id').primaryKey(),user:text('user').notNull(),expires:integer('expires').notNull()});
export const records = sqliteTable('records',{id:text('id').primaryKey(),kind:text('kind').notNull(),owner:text('owner').notNull(),room:text('room').notNull().default(''),data:text('data').notNull(),created:integer('created').notNull()});
export const members = sqliteTable('members',{id:text('id').primaryKey(),room:text('room').notNull(),user:text('user').notNull()});
