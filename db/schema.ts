import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core'
export const tasks=sqliteTable('tasks',{
 id:text().primaryKey(), owner:text().notNull(), title:text().notNull(),subject:text().notNull(),due:text().notNull(),done:integer().notNull()
})
