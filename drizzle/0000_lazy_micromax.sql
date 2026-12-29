CREATE TABLE `tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`title` text NOT NULL,
	`subject` text NOT NULL,
	`due` text NOT NULL,
	`done` integer NOT NULL
);
