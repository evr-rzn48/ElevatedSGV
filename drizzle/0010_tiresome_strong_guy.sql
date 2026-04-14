ALTER TABLE `orders` ADD `printify_submission_status` enum('pending','submitted','failed','skipped') DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `orders` ADD `printify_submission_error` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `printify_submitted_at` timestamp;