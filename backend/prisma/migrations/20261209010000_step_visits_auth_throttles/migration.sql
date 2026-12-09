CREATE TABLE "lesson_step_visits" (
    "user_id" UUID NOT NULL,
    "lesson_id" UUID NOT NULL,
    "step_index" INTEGER NOT NULL,
    "visited_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "lesson_step_visits_pkey" PRIMARY KEY ("user_id","lesson_id","step_index")
);

CREATE TABLE "auth_throttles" (
    "key" VARCHAR(128) NOT NULL,
    "window_start" TIMESTAMP(3) NOT NULL,
    "count" INTEGER NOT NULL,
    CONSTRAINT "auth_throttles_pkey" PRIMARY KEY ("key")
);

ALTER TABLE "lesson_step_visits" ADD CONSTRAINT "lesson_step_visits_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "lesson_step_visits" ADD CONSTRAINT "lesson_step_visits_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
