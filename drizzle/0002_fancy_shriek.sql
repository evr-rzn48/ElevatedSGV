CREATE TABLE `emotional_checkins` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`day` int NOT NULL,
	`phase` int NOT NULL,
	`emotions` varchar(512),
	`reflection_notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `emotional_checkins_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mindfulness_prompts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`day` int NOT NULL,
	`phase` int NOT NULL,
	`theme` varchar(255),
	`title` varchar(255) NOT NULL,
	`subtitle` text,
	`category` varchar(100),
	`duration_minutes` int,
	`intro` text,
	`prompt_1` text,
	`prompt_2` text,
	`prompt_3` text,
	`reflection_1` text,
	`reflection_2` text,
	`reflection_3` text,
	`deep_question_1` text,
	`deep_question_2` text,
	`action_question_1` text,
	`action_question_2` text,
	`practice_question` text,
	`prompt_type` enum('context_dependent','creative_activity','dynamic_journal','emotional_checkin') NOT NULL,
	`emotions` varchar(512),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `mindfulness_prompts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_journeys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`start_date` timestamp NOT NULL,
	`current_day` int NOT NULL DEFAULT 1,
	`current_phase` int NOT NULL DEFAULT 1,
	`status` enum('active','paused','completed') NOT NULL DEFAULT 'active',
	`completed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_journeys_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_practices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`prompt_id` int NOT NULL,
	`journey_day` int NOT NULL,
	`completed_at` timestamp NOT NULL,
	`notes` text,
	`emotion_selected` varchar(100),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_practices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `emotional_checkins` ADD CONSTRAINT `emotional_checkins_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_journeys` ADD CONSTRAINT `user_journeys_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_practices` ADD CONSTRAINT `user_practices_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_practices` ADD CONSTRAINT `user_practices_prompt_id_mindfulness_prompts_id_fk` FOREIGN KEY (`prompt_id`) REFERENCES `mindfulness_prompts`(`id`) ON DELETE no action ON UPDATE no action;