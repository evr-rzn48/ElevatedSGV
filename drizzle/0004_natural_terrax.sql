ALTER TABLE `orders` ADD `stripe_payment_intent_id` varchar(128);--> statement-breakpoint
ALTER TABLE `orders` ADD `stripe_checkout_session_id` varchar(128);--> statement-breakpoint
ALTER TABLE `orders` ADD `payment_status` enum('pending','paid','failed','refunded') DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `paid_at` timestamp;