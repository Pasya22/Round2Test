import React, { useState } from 'react'
import { useSocket } from '../contexts/SocketContext'
import { useAuth } from '../contexts/AuthContext'

const NewRootCalculation: React.FC = () => {
    const [value, setValue] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { socket } = useSocket()
    const { user } = useAuth()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!socket || !user) return

        const numValue = parseFloat(value)
        if (isNaN(numValue)) {
            alert('Please enter a valid number')
            return
        }

        setIsSubmitting(true)
        try {
            socket.emit('new_calculation', { value: numValue })
            setValue('')
        } catch (error) {
            console.error('Error creating calculation:', error)
            alert('Failed to create calculation')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="startingNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    Start New Calculation Chain
                </label>
                <p className="text-sm text-gray-500 mb-3">
                    Enter a starting number to create a new calculation tree. Others can then add operations to it.
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                    <div className="flex-1">
                        <input
                            type="number"
                            id="startingNumber"
                            step="any"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-lg py-3"
                            placeholder="Enter starting number (e.g., 10, 3.14, -5)"
                            required
                            disabled={isSubmitting}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Creating...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Start New Chain
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="text-sm text-gray-500">
                <p>Example chains you could create:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Start with 10, then others can add +5, ×2, ÷3, etc.</li>
                    <li>Start with π (3.14159), create mathematical explorations</li>
                    <li>Start with a negative number like -100 and see how operations affect it</li>
                </ul>
            </div>
        </form>
    )
}

export default NewRootCalculation