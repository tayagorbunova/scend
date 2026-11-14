UPDATE "stamps" SET "design" = "design" || '{"border": null}'::jsonb WHERE NOT ("design" ? 'border');
