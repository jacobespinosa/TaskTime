export const mapTask = (row) => {
    return {
        id: row.task_id,
        projectId: row.project_id,
        name: row.task_name,
        date: row.task_date,
        isDone: row.is_done,
        dueDate: row.due_date,
        dateCompleted: row.date_completed
    };
};

/*

DATABASE OBJECT:
{
    "task_id": "task-uuid",
    "user_id": "user-uuid",
    "project_id": "project-uuid",
    "task_name": "Complete LeetCode problem",
    "task_date": "2026-12-14",
    "is_done": false,
    "due_date": null,
    "date_completed": null
}

BACKEND -> FRONTEND:
{
    "id": "task-uuid",
    "projectId": "project-uuid",
    "name": "Complete LeetCode problem",
    "date": "2026-12-14",
    "isDone": false,
    "dueDate": null,
    "dateCompleted": null
}

 */