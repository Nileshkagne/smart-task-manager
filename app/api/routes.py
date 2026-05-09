from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from app import db, socketio
from app.models import Task

api = Blueprint('api', __name__)


# ─── REST API: CRUD Operations for Tasks ─────────────────────────────

@api.route('/tasks', methods=['GET'])
@login_required
def get_all_tasks():
    """GET /api/tasks — Retrieve all tasks for the current user."""
    tasks = Task.query.filter_by(user_id=current_user.id)\
                      .order_by(Task.created_date.desc()).all()
    return jsonify({'tasks': [task.to_dict() for task in tasks]}), 200


@api.route('/tasks', methods=['POST'])
@login_required
def add_task():
    """POST /api/tasks — Create a new task."""
    data = request.get_json()

    if not data or not data.get('title'):
        return jsonify({'error': 'Title is required'}), 400

    # Validate priority and status values
    valid_priorities = ['Low', 'Medium', 'High']
    valid_statuses = ['Pending', 'In Progress', 'Completed']

    priority = data.get('priority', 'Medium')
    status = data.get('status', 'Pending')

    if priority not in valid_priorities:
        return jsonify({'error': f'Priority must be one of: {valid_priorities}'}), 400
    if status not in valid_statuses:
        return jsonify({'error': f'Status must be one of: {valid_statuses}'}), 400

    task = Task(
        title=data['title'],
        description=data.get('description', ''),
        priority=priority,
        status=status,
        user_id=current_user.id
    )
    db.session.add(task)
    db.session.commit()

    # Emit WebSocket event for real-time update
    socketio.emit('task_update', {
        'action': 'added',
        'task': task.to_dict()
    }, room=f'user_{current_user.id}')

    return jsonify({'message': 'Task created successfully', 'task': task.to_dict()}), 201


@api.route('/tasks/<int:task_id>', methods=['PUT'])
@login_required
def update_task(task_id):
    """PUT /api/tasks/<id> — Update an existing task."""
    task = Task.query.get_or_404(task_id)

    # Ensure user owns the task
    if task.user_id != current_user.id:
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    valid_priorities = ['Low', 'Medium', 'High']
    valid_statuses = ['Pending', 'In Progress', 'Completed']

    if 'title' in data:
        if not data['title'].strip():
            return jsonify({'error': 'Title cannot be empty'}), 400
        task.title = data['title'].strip()
    if 'description' in data:
        task.description = data['description']
    if 'priority' in data:
        if data['priority'] not in valid_priorities:
            return jsonify({'error': f'Priority must be one of: {valid_priorities}'}), 400
        task.priority = data['priority']
    if 'status' in data:
        if data['status'] not in valid_statuses:
            return jsonify({'error': f'Status must be one of: {valid_statuses}'}), 400
        task.status = data['status']

    db.session.commit()

    # Emit WebSocket event for real-time update
    socketio.emit('task_update', {
        'action': 'updated',
        'task': task.to_dict()
    }, room=f'user_{current_user.id}')

    return jsonify({'message': 'Task updated successfully', 'task': task.to_dict()}), 200


@api.route('/tasks/<int:task_id>', methods=['DELETE'])
@login_required
def delete_task(task_id):
    """DELETE /api/tasks/<id> — Delete a task."""
    task = Task.query.get_or_404(task_id)

    # Ensure user owns the task
    if task.user_id != current_user.id:
        return jsonify({'error': 'Unauthorized'}), 403

    task_data = task.to_dict()
    db.session.delete(task)
    db.session.commit()

    # Emit WebSocket event for real-time update
    socketio.emit('task_update', {
        'action': 'deleted',
        'task': task_data
    }, room=f'user_{current_user.id}')

    return jsonify({'message': 'Task deleted successfully'}), 200
