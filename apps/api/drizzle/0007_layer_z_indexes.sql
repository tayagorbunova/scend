UPDATE "stamps" SET "design" = "design" || jsonb_build_object(
	'photoPlacements', (
		SELECT coalesce(jsonb_agg("placement" || jsonb_build_object('zIndex', "number" - 1) ORDER BY "number"), '[]'::jsonb)
		FROM jsonb_array_elements("design" -> 'photoPlacements') WITH ORDINALITY AS "photo"("placement", "number")
	),
	'border', CASE
		WHEN jsonb_typeof("design" -> 'border') = 'object'
		THEN ("design" -> 'border') || jsonb_build_object('zIndex', jsonb_array_length("design" -> 'photoPlacements'))
		ELSE 'null'::jsonb
	END,
	'texts', (
		SELECT coalesce(jsonb_agg("block" || jsonb_build_object('zIndex', jsonb_array_length("design" -> 'photoPlacements') + CASE WHEN jsonb_typeof("design" -> 'border') = 'object' THEN 1 ELSE 0 END + "number" - 1) ORDER BY "number"), '[]'::jsonb)
		FROM jsonb_array_elements("design" -> 'texts') WITH ORDINALITY AS "text"("block", "number")
	)
);
