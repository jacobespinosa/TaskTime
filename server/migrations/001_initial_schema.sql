CREATE TABLE profiles (
    user_id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    display_name TEXT,
    timezone TEXT NOT NULL DEFAULT 'UTC',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE projects (
    project_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL 
        REFERENCES auth.users(id) ON DELETE CASCADE,

    UNIQUE (project_id, user_id),

    project_name TEXT NOT NULL,
    project_color TEXT NOT NULL DEFAULT '#333333',
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,

    progress_tracking BOOLEAN NOT NULL DEFAULT FALSE,
    current_progress BIGINT NOT NULL DEFAULT 0 
        CHECK (current_progress >= 0),
    progress_goal BIGINT
        CHECK (progress_goal > 0),
    CHECK (
        NOT progress_tracking OR progress_goal IS NOT NULL
    )
);

CREATE TABLE tasks (
    task_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,
    project_id UUID,

    UNIQUE (task_id, user_id),

    CONSTRAINT fk_user_project_tasks
        FOREIGN KEY (project_id, user_id)
            REFERENCES projects (project_id, user_id)
            ON DELETE CASCADE,

    task_date DATE NOT NULL,
    task_name TEXT NOT NULL,
    is_done BOOLEAN NOT NULL DEFAULT FALSE,
    due_date DATE,
    date_completed DATE,

    CONSTRAINT valid_task_completion
        CHECK (
            (is_done = TRUE AND date_completed IS NOT NULL)
            OR
            (is_done = FALSE AND date_completed IS NULL)
        )
);

CREATE TABLE sessions (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,
    project_id UUID,
    task_id UUID,

    CONSTRAINT fk_user_project_sessions
        FOREIGN KEY (project_id, user_id)
            REFERENCES projects (project_id, user_id)
            ON DELETE SET NULL (project_id),
    
    CONSTRAINT fk_user_tasks_sessions
        FOREIGN KEY (task_id, user_id)
        REFERENCES tasks (task_id, user_id)
        ON DELETE SET NULL (task_id),

    duration_seconds BIGINT NOT NULL
        CHECK (duration_seconds > 0),
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    session_date DATE NOT NULL,

    CONSTRAINT valid_start_end_time
        CHECK (end_time > start_time)
);

CREATE TABLE weekly_goals (
    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    week_start_date DATE NOT NULL,

    weekly_goal BIGINT NOT NULL
        CHECK (weekly_goal >= 0),

    CONSTRAINT pk_weekly_goals
        PRIMARY KEY (user_id, week_start_date)
);

CREATE INDEX idx_projects_user ON projects(user_id);
CREATE INDEX idx_tasks_user_date ON tasks(user_id, task_date);
CREATE INDEX idx_sessions_user_date ON sessions(user_id, session_date);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_goals ENABLE ROW LEVEL SECURITY;