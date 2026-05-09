from app import create_app, socketio
from flask_socketio import join_room
from flask_login import current_user

app = create_app()


@socketio.on('join')
def handle_join():
    """Join a user-specific room for targeted WebSocket events."""
    if current_user.is_authenticated:
        join_room(f'user_{current_user.id}')


if __name__ == '__main__':
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)
