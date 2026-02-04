from app import create_app, socketio

app = create_app()

if __name__ == '__main__':
    print("=" * 60)
    print("DHCP Starvation Attack Simulator")
    print("=" * 60)
    print("⚠️  WARNING: This tool requires ROOT/SUDO privileges!")
    print("⚠️  Use only for educational and authorized testing!")
    print("=" * 60)
    print("\n🌐 Starting server on http://localhost:5000")
    print("📡 WebSocket support enabled for real-time updates\n")
    
    # Run with SocketIO support
    socketio.run(app, host='0.0.0.0', port=5000, debug=True, allow_unsafe_werkzeug=True)
