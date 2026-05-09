"""
Analytics module using Pandas & NumPy.
Computes task statistics for the dashboard.
"""

import pandas as pd
import numpy as np
from app.models import Task


def get_task_analytics(user_id):
    """
    Generate task analytics for a given user using Pandas and NumPy.

    Returns a dictionary with:
        - total_tasks: total number of tasks
        - completed_tasks: number of completed tasks
        - pending_tasks: number of pending tasks
        - in_progress_tasks: number of in-progress tasks
        - completion_percentage: percentage of tasks completed
        - priority_breakdown: count of tasks per priority level
        - status_breakdown: count of tasks per status
    """
    tasks = Task.query.filter_by(user_id=user_id).all()

    if not tasks:
        return {
            'total_tasks': 0,
            'completed_tasks': 0,
            'pending_tasks': 0,
            'in_progress_tasks': 0,
            'completion_percentage': 0.0,
            'priority_breakdown': {'Low': 0, 'Medium': 0, 'High': 0},
            'status_breakdown': {'Pending': 0, 'In Progress': 0, 'Completed': 0},
        }

    # Build a DataFrame from task data
    data = [{
        'id': t.id,
        'title': t.title,
        'priority': t.priority,
        'status': t.status,
        'created_date': t.created_date,
    } for t in tasks]

    df = pd.DataFrame(data)

    # ── NumPy-based calculations ──────────────────────────────────────
    statuses = np.array(df['status'].values)
    total_tasks = int(np.size(statuses))
    completed_tasks = int(np.sum(statuses == 'Completed'))
    pending_tasks = int(np.sum(statuses == 'Pending'))
    in_progress_tasks = int(np.sum(statuses == 'In Progress'))

    # Completion percentage (avoid division by zero)
    completion_percentage = round(
        float(np.divide(completed_tasks, total_tasks) * 100) if total_tasks > 0 else 0.0, 1
    )

    # ── Pandas-based breakdowns ───────────────────────────────────────
    priority_counts = df['priority'].value_counts()
    priority_breakdown = {
        'Low': int(priority_counts.get('Low', 0)),
        'Medium': int(priority_counts.get('Medium', 0)),
        'High': int(priority_counts.get('High', 0)),
    }

    status_counts = df['status'].value_counts()
    status_breakdown = {
        'Pending': int(status_counts.get('Pending', 0)),
        'In Progress': int(status_counts.get('In Progress', 0)),
        'Completed': int(status_counts.get('Completed', 0)),
    }

    return {
        'total_tasks': total_tasks,
        'completed_tasks': completed_tasks,
        'pending_tasks': pending_tasks,
        'in_progress_tasks': in_progress_tasks,
        'completion_percentage': completion_percentage,
        'priority_breakdown': priority_breakdown,
        'status_breakdown': status_breakdown,
    }
