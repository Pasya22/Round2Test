import { io, Socket } from 'socket.io-client';
import type { OperationType } from '../types';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3000';

export class SocketService {
    private socket: Socket | null = null; // Tetap private
    private listeners: Map<string, ((data: any) => void)[]> = new Map();

    // Getter untuk mengakses socket instance
    getSocketInstance(): Socket | null {
        return this.socket;
    }

    // Method untuk mendapatkan socket ID
    getSocketId(): string | null {
        return this.socket?.id || null;
    }

    connect(token?: string): void {
        console.log('🔌 SocketService.connect() called');

        // Cek jika sudah connected, disconnect dulu
        if (this.socket?.connected) {
            console.log('⚠️ Socket already connected, disconnecting first');
            this.disconnect();
        }

        this.socket = io(`${WS_URL}/calculations`, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        // Setup basic listeners
        this.socket.on('connect', () => {
            console.log('✅ Socket connected, ID:', this.socket?.id);
        });

        this.socket.on('disconnect', (reason) => {
            console.log('❌ Socket disconnected:', reason);
        });

        this.socket.on('connect_error', (error) => {
            console.error('❌ Socket connection error:', error.message);
        });

        // Forward all events to listeners
        this.socket.onAny((event, data) => {
            console.log(`📨 Received event: ${event}`, data);
            const eventListeners = this.listeners.get(event);
            if (eventListeners) {
                eventListeners.forEach(listener => listener(data));
            }
        });
    }

    disconnect(): void {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            console.log('🔌 Socket disconnected');
        }
    }

    emit(event: string, data: any): void {
        if (this.socket) {
            console.log(`📤 Emitting event: ${event}`, data);
            this.socket.emit(event, data);
        } else {
            console.error(`❌ Cannot emit ${event}: socket not connected`);
        }
    }

    on(event: string, listener: (data: any) => void): void {
        console.log(`🎯 Adding listener for event: ${event}`);

        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event)?.push(listener);

        // Juga attach ke socket langsung
        this.socket?.on(event, (data) => {
            console.log(`📨 Event received: ${event}`, data);
            listener(data);
        });
    }

    off(event: string, listener: (data: any) => void): void {
        const eventListeners = this.listeners.get(event);
        if (eventListeners) {
            const index = eventListeners.indexOf(listener);
            if (index > -1) {
                eventListeners.splice(index, 1);
            }
        }

        // Juga detach dari socket
        this.socket?.off(event, listener);
    }

    isConnected(): boolean {
        return this.socket?.connected || false;
    }

    // Type-safe convenience methods
    getTree(): void {
        this.emit('get_tree', {});
    }

    newCalculation(data: {
        parentId?: string;
        operation?: string;
        rightOperand?: number;
        value?: number
    }): void {
        this.emit('new_calculation', data);
    }

    deleteCalculation(calculationId: string): void {
        this.emit('delete_calculation', { calculationId });
    }
}

export const socketService = new SocketService();