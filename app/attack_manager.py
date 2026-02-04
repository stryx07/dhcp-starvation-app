import threading
import time
from datetime import datetime

class AttackManager:
    """Singleton class to manage DHCP starvation attack state"""
    
    _instance = None
    _lock = threading.Lock()
    
    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
                    cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
        
        self.is_running = False
        self.attack_thread = None
        self.stop_event = threading.Event()
        
        # Attack statistics
        self.stats = {
            'discovers_sent': 0,
            'requests_sent': 0,
            'ips_acquired': 0,
            'arp_replies_sent': 0,
            'start_time': None,
            'elapsed_time': 0
        }
        
        # Attack configuration
        self.config = {
            'interface': None,
            'target_ip': None,
            'persistent': False
        }
        
        # Event log
        self.event_log = []
        self.max_log_size = 1000
        
        self._initialized = True
    
    def start_attack(self, interface, target_ip=None, persistent=False):
        """Start the DHCP starvation attack"""
        if self.is_running:
            return False, "Attack is already running"
        
        self.config['interface'] = interface
        self.config['target_ip'] = target_ip if target_ip else None
        self.config['persistent'] = persistent
        
        self.is_running = True
        self.stop_event.clear()
        self.stats['start_time'] = datetime.now().isoformat()
        self.reset_stats()
        
        return True, "Attack started successfully"
    
    def stop_attack(self):
        """Stop the running attack"""
        if not self.is_running:
            return False, "No attack is running"
        
        self.stop_event.set()
        self.is_running = False
        
        if self.attack_thread and self.attack_thread.is_alive():
            self.attack_thread.join(timeout=2)
        
        return True, "Attack stopped successfully"
    
    def reset_stats(self):
        """Reset attack statistics"""
        self.stats['discovers_sent'] = 0
        self.stats['requests_sent'] = 0
        self.stats['ips_acquired'] = 0
        self.stats['arp_replies_sent'] = 0
        self.stats['elapsed_time'] = 0
    
    def increment_stat(self, stat_name):
        """Increment a specific statistic"""
        if stat_name in self.stats:
            self.stats[stat_name] += 1
    
    def add_event(self, event_type, message, details=None):
        """Add an event to the log"""
        event = {
            'timestamp': datetime.now().strftime('%H:%M:%S.%f')[:-3],
            'type': event_type,
            'message': message,
            'details': details or {}
        }
        
        self.event_log.append(event)
        
        # Limit log size
        if len(self.event_log) > self.max_log_size:
            self.event_log = self.event_log[-self.max_log_size:]
        
        return event
    
    def get_status(self):
        """Get current attack status"""
        if self.stats['start_time']:
            from_time = datetime.fromisoformat(self.stats['start_time'])
            elapsed = (datetime.now() - from_time).total_seconds()
            self.stats['elapsed_time'] = int(elapsed)
        
        return {
            'is_running': self.is_running,
            'config': self.config,
            'stats': self.stats,
            'recent_events': self.event_log[-50:]  # Last 50 events
        }
    
    def should_stop(self):
        """Check if attack should stop"""
        return self.stop_event.is_set()

# Global instance
attack_manager = AttackManager()
