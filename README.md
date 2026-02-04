# ⚡ DHCP Starvation Attack Simulator

A modern, web-based educational tool for simulating and monitoring DHCP starvation attacks with real-time feedback and comprehensive logging.

![License](https://img.shields.io/badge/license-Educational-blue)
![Python](https://img.shields.io/badge/python-3.8+-green)
![Flask](https://img.shields.io/badge/flask-3.0.0-red)

## ⚠️ Legal Disclaimer

**THIS TOOL IS FOR EDUCATIONAL AND AUTHORIZED TESTING PURPOSES ONLY.**

Unauthorized use of this tool against networks you don't own or have explicit permission to test is **ILLEGAL** and may result in criminal prosecution. The authors assume no liability for misuse of this software.

## 🎯 Features

- **Modern Web Interface**: Beautiful dark-themed UI with glassmorphism effects
- **Real-Time Monitoring**: Live attack statistics and event logging via WebSocket
- **Flexible Configuration**: 
  - Select network interface
  - Target specific DHCP server or auto-detect
  - Persistent or temporary attack modes
- **Comprehensive Logging**: Track all DHCP Discover, Request, and ARP packets
- **Attack Statistics**: Monitor packets sent, IPs acquired, and elapsed time
- **Easy Control**: Start/stop attacks with a single click

## 🛠️ Technical Architecture

### Backend
- **Flask**: Web framework for API endpoints
- **Flask-SocketIO**: Real-time bidirectional communication
- **Scapy**: Packet manipulation and network sniffing
- **Threading**: Background attack execution

### Frontend
- **Vanilla JavaScript**: No framework dependencies
- **Socket.IO Client**: Real-time updates
- **Modern CSS**: Glassmorphism, animations, responsive design

## 📋 Requirements

- **Operating System**: Linux (tested on Ubuntu)
- **Python**: 3.8 or higher
- **Privileges**: Root/sudo access (required for Scapy)
- **Network**: Active network interface

## 🚀 Installation

### 1. Clone or Download

```bash
cd /home/ilyass/Desktop/apppp
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

Or install manually:

```bash
pip install Flask==3.0.0 Flask-SocketIO==5.3.5 scapy==2.5.0 python-socketio==5.10.0 eventlet==0.33.3 netifaces==0.11.0
```

## 🎮 Usage

### Starting the Application

**Important**: This application requires root/sudo privileges to run.

```bash
sudo python run.py
```

Or if using a virtual environment:

```bash
sudo /path/to/venv/bin/python run.py
```

### Accessing the Interface

Once started, open your web browser and navigate to:

```
http://localhost:5000
```

### Running an Attack

1. **Select Network Interface**: Choose the interface to use for the attack
2. **Configure Target** (Optional): 
   - Leave empty to auto-detect DHCP server
   - Or specify a target DHCP server IP
3. **Choose Mode**:
   - **Temporary**: Stops after a few failed attempts
   - **Persistent**: Continues until manually stopped
4. **Start Attack**: Click "Start Attack" button
5. **Monitor**: Watch real-time statistics and event log
6. **Stop**: Click "Stop Attack" when done

## 📊 Understanding the Attack

### DHCP Starvation Explained

DHCP starvation is a denial-of-service attack where an attacker floods a DHCP server with DHCP requests using spoofed MAC addresses. This exhausts the server's IP address pool, preventing legitimate clients from obtaining IP addresses.

### Attack Flow

1. **DHCP Discover**: Broadcast request with spoofed MAC address
2. **DHCP Offer**: Server responds with available IP
3. **DHCP Request**: Request the offered IP
4. **ARP Reply**: Claim the IP address
5. **Repeat**: Continue with new spoofed MAC addresses

## 🔧 Configuration Options

### Interface
The network interface to use for sending packets (e.g., `eth0`, `wlan0`)

### Target IP
- **Empty**: Auto-detect DHCP server from first response
- **Specified**: Target a specific DHCP server IP address

### Persistent Mode
- **Off**: Attack stops after 3 failed attempts per MAC
- **On**: Attack continues indefinitely until manually stopped

## 📁 Project Structure

```
apppp/
├── run.py                      # Application entry point
├── requirements.txt            # Python dependencies
├── README.md                   # This file
└── app/
    ├── __init__.py            # Flask app factory
    ├── routes.py              # API endpoints and SocketIO handlers
    ├── attacks.py             # DHCP starvation attack logic
    ├── attack_manager.py      # Attack state management
    ├── static/
    │   ├── css/
    │   │   └── style.css      # Modern UI styles
    │   └── js/
    │       └── main.js        # Frontend logic
    └── templates/
        └── index.html         # Main web interface
```

## 🎨 UI Features

- **Dark Theme**: Easy on the eyes for extended use
- **Glassmorphism**: Modern, translucent card effects
- **Real-Time Updates**: No page refresh needed
- **Responsive Design**: Works on desktop and mobile
- **Smooth Animations**: Professional transitions and effects
- **Color-Coded Events**: Easy to distinguish event types

## 🔍 Event Types

- **🔵 Discover**: DHCP Discover packet sent
- **🟡 Request**: DHCP Request packet sent
- **🟢 Success**: IP address acquired
- **🟣 ARP**: ARP reply sent
- **⚪ Info**: General information
- **🟠 Warning**: Non-critical issues
- **🔴 Error**: Critical errors

## 🛡️ Security Considerations

### For Testers
- Always obtain written permission before testing
- Use only on isolated test networks when possible
- Document all testing activities
- Have a rollback plan

### For Network Administrators
- Monitor DHCP server logs for unusual activity
- Implement DHCP snooping on switches
- Limit DHCP pool size appropriately
- Use port security features
- Enable Dynamic ARP Inspection (DAI)

## 🐛 Troubleshooting

### "Permission denied" errors
- Ensure you're running with sudo/root privileges
- Check that your user has access to network interfaces

### No interfaces showing
- Verify network interfaces are up: `ip link show`
- Check netifaces installation: `pip show netifaces`

### Attack not working
- Verify DHCP server is reachable
- Check firewall rules aren't blocking DHCP traffic
- Ensure interface is connected to the network

### WebSocket connection issues
- Check that port 5000 is not blocked
- Verify Flask-SocketIO is installed correctly
- Check browser console for errors

## 📚 Educational Resources

### Learn More About DHCP
- [RFC 2131 - DHCP Protocol](https://tools.ietf.org/html/rfc2131)
- [DHCP Security Best Practices](https://www.cisco.com/c/en/us/about/security-center/dhcp-snooping.html)

### Network Security
- [OWASP Network Security](https://owasp.org/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)

## 🤝 Contributing

This is an educational project. Contributions for educational enhancements are welcome:

- Bug fixes
- Documentation improvements
- UI/UX enhancements
- Additional educational features

## 📝 License

This project is provided for **educational purposes only**. Use responsibly and legally.

## 👨‍💻 Author

Created as an educational tool for network security students and professionals.

## 🙏 Acknowledgments

- Built with Flask and Scapy
- Inspired by network security education needs
- Designed for responsible security testing

---

**Remember**: With great power comes great responsibility. Use this tool ethically and legally.
# dhcp-starvation-app
