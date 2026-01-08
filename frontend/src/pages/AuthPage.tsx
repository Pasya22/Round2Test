import React from 'react'
import { Navigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm'
import { useAuth } from '../contexts/AuthContext'

const AuthPage: React.FC = () => {
    const { user, isLoading } = useAuth()

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    if (user) {
        return <Navigate to="/" replace />
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Calculator Tree
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Join the collaborative calculation community
                    </p>
                </div>
                <AuthForm />
            </div>
        </div>
    )
}

export default AuthPage