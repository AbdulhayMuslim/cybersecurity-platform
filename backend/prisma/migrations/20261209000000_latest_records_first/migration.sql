-- Reverse only untouched creation-order sequences. Keep manually reordered groups.
WITH ranked AS (
  SELECT id, sort_order,
    row_number() OVER (ORDER BY created_at, sort_order, id) - 1 AS creation_rank,
    row_number() OVER (ORDER BY created_at DESC, sort_order DESC, id DESC) - 1 AS latest_rank
  FROM courses
), untouched AS (
  SELECT coalesce(bool_and(sort_order = creation_rank), false) AS original_order FROM ranked
)
UPDATE courses SET sort_order = ranked.latest_rank
FROM ranked, untouched
WHERE courses.id = ranked.id AND untouched.original_order;

WITH ranked AS (
  SELECT id, course_id, sort_order,
    row_number() OVER (PARTITION BY course_id ORDER BY created_at, sort_order, id) - 1 AS creation_rank,
    row_number() OVER (PARTITION BY course_id ORDER BY created_at DESC, sort_order DESC, id DESC) - 1 AS latest_rank
  FROM lessons
), untouched AS (
  SELECT course_id, bool_and(sort_order = creation_rank) AS original_order
  FROM ranked GROUP BY course_id
)
UPDATE lessons SET sort_order = ranked.latest_rank
FROM ranked JOIN untouched USING (course_id)
WHERE lessons.id = ranked.id AND untouched.original_order;
