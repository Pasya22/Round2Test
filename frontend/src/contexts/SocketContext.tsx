import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { socketService } from '../services/socket.service'
import { useAuth } from './AuthContext'
import type { Calculation } from '../types'

interface SocketContextType {
    socket: any
    isConnected: boolean
    reconnect: () => void
    onlineUsers: number
    authenticatedUsers: number
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export const useSocket = () => {
    const context = useContext(SocketContext)
    if (!context) {
        throw new Error('useSocket must be used within SocketProvider')
    }
    return context
}

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isConnected, setIsConnected] = useState(false)
    const { user } = useAuth()
    const [onlineUsers, setOnlineUsers] = useState(0)
    const [authenticatedUsers, setAuthenticatedUsers] = useState(0)

    const connectSocket = useCallback(() => {
        console.log('🔄 Attempting to connect socket, user:', user?.username);

        if (!user) {
            console.log('❌ No user, disconnecting socket');
            socketService.disconnect()
            setIsConnected(false)
            return
        }

        const token = user ? localStorage.getItem('token') : null;
        if (!token) {
            console.error('❌ No token found in localStorage');
            setIsConnected(false)
            return
        }

        console.log('🔑 Token length:', token.length);

        try {
            socketService.disconnect()

            // HAPUS SEMUA LISTENER SEBELUMNYA DULU (menggunakan getter)
            const existingSocket = socketService.getSocketInstance();
            if (existingSocket) {
                existingSocket.off('connect');
                existingSocket.off('disconnect');
                existingSocket.off('connect_error');
            }

            socketService.connect(token)

            // LISTEN TO SOCKET EVENTS melalui socketService
            socketService.on('connect', () => {
                console.log('✅ WebSocket connected successfully');
                setIsConnected(true);
            });
            socketService.on('user_count', (data: { count: number, authenticated: number }) => {
                console.log('👥 User count update:', data);
                setOnlineUsers(data.count);
                setAuthenticatedUsers(data.authenticated);
            });

            socketService.on('tree_updated', (data: Calculation[]) => {
                console.log('🌳 Tree updated from socket:', data.length);
                // State akan diupdate oleh HomePage
            });

            socketService.on('calculation_added', (calculation: Calculation) => {
                console.log('➕ Calculation added from socket:', calculation.id);
                // State akan diupdate oleh HomePage
            });
            socketService.on('disconnect', () => {
                console.log('❌ WebSocket disconnected');
                setIsConnected(false);
            });

            socketService.on('connect_error', (error) => {
                console.error('❌ WebSocket connection error:', error);
                setIsConnected(false);
            });




        } catch (err) {
            console.error('❌ Failed to setup WebSocket:', err);
            setIsConnected(false);
        }
    }, [user])

    useEffect(() => {
        console.log('🎯 SocketProvider useEffect triggered, user:', user?.username);
        connectSocket()

        return () => {
            console.log('🧹 Cleaning up socket');
            socketService.disconnect()
            setIsConnected(false)
        }
    }, [connectSocket])

    const reconnect = () => {
        console.log('🔁 Manual reconnect')
        connectSocket()
    }

    return (
        <SocketContext.Provider value={{
            socket: socketService,
            isConnected,
            reconnect,
            onlineUsers,
            authenticatedUsers
        }}>
            {children}
        </SocketContext.Provider>
    )
}