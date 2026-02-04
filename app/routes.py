from flask import Blueprint, render_template, jsonify, request
from flask_socketio import emit
from app import socketio
from app.attack_manager import attack_manager
from app.attacks import run_attack_thread
import threading
import netifaces
import scapy.all as scapy
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

main = Blueprint('main', __name__)


@main.route('/')
def index():
    """Serve the main web interface"""
    return render_template('index.html')


@main.route('/api/interfaces', methods=['GET'])
def get_interfaces():
    """Get list of available network interfaces with Scapy fallbacks"""
    try:
        logger.info("Discovering network interfaces...")
        
        # Get interfaces from netifaces
        try:
            interfaces = netifaces.interfaces()
        except Exception as e:
            logger.warning(f"netifaces.interfaces() failed: {e}")
            interfaces = []

        # Fallback/merge with Scapy's interface list
        try:
            scapy_interfaces = scapy.get_if_list()
            interfaces = list(set(interfaces) | set(scapy_interfaces))
        except Exception as e:
            logger.warning(f"scapy.get_if_list() failed: {e}")
        
        # Filter out loopback
        interfaces = [iface for iface in interfaces if iface != 'lo']
        
        # Get interface details
        interface_details = []
        for iface in interfaces:
            ip = 'N/A'
            mac = 'N/A'
            
            # Try netifaces first for details
            try:
                addrs = netifaces.ifaddresses(iface)
                if netifaces.AF_INET in addrs:
                    ip = addrs[netifaces.AF_INET][0].get('addr', 'N/A')
                if netifaces.AF_LINK in addrs:
                    mac = addrs[netifaces.AF_LINK][0].get('addr', 'N/A')
            except Exception as e:
                logger.debug(f"netifaces failed for {iface}: {e}")
            
            # Fallback to Scapy for missing details
            if ip == 'N/A':
                try:
                    ip = scapy.get_if_addr(iface)
                    if ip == '0.0.0.0': ip = 'N/A'
                except:
                    pass
            
            if mac == 'N/A':
                try:
                    mac = scapy.get_if_hwaddr(iface)
                    if mac == '00:00:00:00:00:00': mac = 'N/A'
                except:
                    pass
            
            interface_details.append({
                'name': iface,
                'ip': ip,
                'mac': mac
            })
        
        logger.info(f"Found {len(interface_details)} interfaces")
        return jsonify({
            'success': True,
            'interfaces': interface_details
        })
    except Exception as e:
        logger.error(f"Error in get_interfaces: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main.route('/api/attack/start', methods=['POST'])
def start_attack():
    """Start the DHCP starvation attack"""
    try:
        data = request.get_json()
        
        interface = data.get('interface')
        target_ip = data.get('target_ip', '').strip()
        persistent = data.get('persistent', False)
        
        if not interface:
            return jsonify({
                'success': False,
                'error': 'Interface is required'
            }), 400
        
        # Convert empty string to None for target_ip
        if not target_ip:
            target_ip = None
        
        # Start the attack
        success, message = attack_manager.start_attack(
            interface=interface,
            target_ip=target_ip,
            persistent=persistent
        )
        
        if success:
            # Start attack thread
            attack_thread = threading.Thread(
                target=run_attack_thread,
                args=(interface, target_ip, persistent),
                daemon=True
            )
            attack_thread.start()
            
            return jsonify({
                'success': True,
                'message': message
            })
        else:
            return jsonify({
                'success': False,
                'error': message
            }), 400
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main.route('/api/attack/stop', methods=['POST'])
def stop_attack():
    """Stop the running attack"""
    try:
        success, message = attack_manager.stop_attack()
        
        return jsonify({
            'success': success,
            'message': message
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main.route('/api/attack/status', methods=['GET'])
def get_status():
    """Get current attack status"""
    try:
        status = attack_manager.get_status()
        return jsonify({
            'success': True,
            'status': status
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# SocketIO event handlers
@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    emit('connection_response', {'status': 'connected'})
    
    # Send current status
    status = attack_manager.get_status()
    emit('attack_status', status)


@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    pass


@socketio.on('request_status')
def handle_status_request():
    """Handle status request from client"""
    status = attack_manager.get_status()
    emit('attack_status', status)
