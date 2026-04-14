CREATE TABLE `cached_product_images` (
	`id` int AUTO_INCREMENT NOT NULL,
	`product_id` varchar(64) NOT NULL,
	`src` varchar(1024) NOT NULL,
	`variant_ids` text,
	`position` varchar(32),
	`is_default` boolean NOT NULL DEFAULT false,
	CONSTRAINT `cached_product_images_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cached_product_variants` (
	`id` int NOT NULL,
	`product_id` varchar(64) NOT NULL,
	`sku` varchar(255),
	`cost` int NOT NULL,
	`price` int NOT NULL,
	`title` varchar(512) NOT NULL,
	`grams` int,
	`is_enabled` boolean NOT NULL DEFAULT true,
	`is_default` boolean NOT NULL DEFAULT false,
	`is_available` boolean NOT NULL DEFAULT true,
	`options` text,
	CONSTRAINT `cached_product_variants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cached_products` (
	`id` varchar(64) NOT NULL,
	`title` varchar(512) NOT NULL,
	`description` text,
	`tags` text,
	`visible` boolean NOT NULL DEFAULT true,
	`blueprint_id` int,
	`print_provider_id` int,
	`shop_id` int NOT NULL,
	`created_at` timestamp NOT NULL,
	`updated_at` timestamp NOT NULL,
	`last_synced_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cached_products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `printify_sync_status` (
	`id` int AUTO_INCREMENT NOT NULL,
	`last_sync_at` timestamp NOT NULL,
	`products_count` int NOT NULL,
	`variants_count` int NOT NULL,
	`images_count` int NOT NULL,
	`status` enum('success','partial','failed') NOT NULL,
	`error_message` text,
	`duration_ms` int,
	CONSTRAINT `printify_sync_status_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `cached_product_images` ADD CONSTRAINT `cached_product_images_product_id_cached_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `cached_products`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cached_product_variants` ADD CONSTRAINT `cached_product_variants_product_id_cached_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `cached_products`(`id`) ON DELETE cascade ON UPDATE no action;