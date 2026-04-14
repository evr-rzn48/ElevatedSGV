-- Drop and recreate cached_product_variants with composite primary key (id, product_id)
-- Safe: this table is a cache of Printify data and will be repopulated by the sync job
DROP TABLE IF EXISTS `cached_product_variants`;--> statement-breakpoint
CREATE TABLE `cached_product_variants` (
  `id` bigint NOT NULL,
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
  PRIMARY KEY (`id`, `product_id`),
  CONSTRAINT `cached_product_variants_product_id_cached_products_id_fk`
    FOREIGN KEY (`product_id`) REFERENCES `cached_products`(`id`) ON DELETE CASCADE
);