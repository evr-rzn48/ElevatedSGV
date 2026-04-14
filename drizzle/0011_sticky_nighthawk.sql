CREATE TABLE `resource_submissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`url` varchar(512) NOT NULL,
	`description` text,
	`category` varchar(64) NOT NULL,
	`submitter_name` varchar(255),
	`submitter_email` varchar(320),
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`admin_notes` text,
	`reviewed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `resource_submissions_id` PRIMARY KEY(`id`)
);
