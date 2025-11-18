-- Migration: create tickets table
-- Run this after creating the database (for example: CREATE DATABASE mh_support;)

CREATE TABLE IF NOT EXISTS `tickets` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `name` VARCHAR(191) NULL,
  `subject` VARCHAR(255) NOT NULL,
  `priority` VARCHAR(20) NOT NULL DEFAULT 'medium',
  `message` TEXT NOT NULL,
  `created` BIGINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
