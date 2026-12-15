export const mapProject = (row) => {
        let progressTrackingResponse = null;
        if (row.progress_tracking) {
            progressTrackingResponse = {
                "isEnabled": row.progress_tracking,
                "currentValue": Number(row.current_progress),
                "goalValue": Number(row.progress_goal),
                "unit": row.unit
            }
        }
        return {
            "id": row.project_id,
            "name": row.project_name,
            "color": row.project_color,
            "isArchived": row.is_archived,
            "progressTracking": progressTrackingResponse,
            "timeSpent": Number(row.time_spent ?? 0)
        }
}