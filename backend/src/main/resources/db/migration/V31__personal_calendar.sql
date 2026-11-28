CREATE TABLE personal_calendar (
 id BIGSERIAL PRIMARY KEY,
 user_id BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
 event_id BIGINT REFERENCES events(id) ON DELETE CASCADE,
 title VARCHAR(200) NOT NULL,
 day DATE NOT NULL,
 notes TEXT NOT NULL DEFAULT '',
 UNIQUE(user_id,event_id)
);
CREATE INDEX personal_calendar_user_day ON personal_calendar(user_id,day);
