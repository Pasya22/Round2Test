import React, { useState } from 'react'
import { type Calculation } from '../types'
import { useAuth } from '../contexts/AuthContext'



const OPERATION_TYPES = {
    ADDITION: 'ADDITION',
    SUBTRACTION: 'SUBTRACTION',
    MULTIPLICATION: 'MULTIPLICATION',
    DIVISION: 'DIVISION'
} as const;

interface CalculationNodeProps {
    calculation: Calculation
    isExpanded: boolean
    onToggle: () => void
    onAddOperation: (operation: string, rightOperand: number) => void
    depth: number
}

const CalculationNode: React.FC<CalculationNodeProps> = ({
    calculation,
    isExpanded,
    onToggle,
    onAddOperation,
    depth,
}) => {
    const { user } = useAuth()
    const [showOperationForm, setShowOperationForm] = useState(false)
    const [operation, setOperation] = useState<string>(OPERATION_TYPES.ADDITION)
    const [rightOperand, setRightOperand] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user) return

        const num = parseFloat(rightOperand)
        if (isNaN(num)) {
            alert('Please enter a valid number')
            return
        }

        setIsSubmitting(true)
        try {
            await onAddOperation(operation, num) // operation sudah string
            setShowOperationForm(false)
            setRightOperand('')
        } catch (error) {
            console.error('Error adding operation:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    // Perbaiki getOperationSymbol untuk menerima string
    const getOperationSymbol = (op?: string) => {
        if (!op) return '';

        switch (op.toUpperCase()) {
            case 'ADDITION':
            case 'ADD':
                return '+';
            case 'SUBTRACTION':
            case 'SUBTRACT':
                return '-';
            case 'MULTIPLICATION':
            case 'MULTIPLY':
                return '×';
            case 'DIVISION':
            case 'DIVIDE':
                return '÷';
            default:
                return op; // Fallback ke value asli
        }
    }

    const formatValue = (value: number) => {
        const num = Number(value)
        return Number.isInteger(num) ? num.toString() : num.toFixed(4)
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString()
    }

    const hasChildren = calculation.children && calculation.children.length > 0

    return (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="p-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <div className="flex items-center space-x-3">
                            {hasChildren && (
                                <button
                                    onClick={onToggle}
                                    className="text-gray-500 hover:text-gray-700 focus:outline-none"
                                    aria-label={isExpanded ? "Collapse" : "Expand"}
                                >
                                    <svg
                                        className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                            )}

                            <div>
                                {calculation.isRoot ? (
                                    <div className="flex items-center space-x-2">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            ROOT
                                        </span>
                                        <span className="text-2xl font-bold text-blue-600">
                                            {formatValue(calculation.value)}
                                        </span>
                                    </div>
                                ) : (
                                    <div className="flex items-baseline space-x-2">
                                        <span className="text-xl font-semibold text-gray-900">
                                            {formatValue(calculation.value)}
                                        </span>
                                        <span className="text-sm text-gray-500">
                                            = {formatValue(calculation.parent?.value || 0)} {getOperationSymbol(calculation.operation)} {calculation.rightOperand}
                                        </span>
                                    </div>
                                )}

                                <div className="mt-2 text-sm text-gray-500">
                                    <span className="font-medium">by {calculation.user?.username || 'Unknown'}</span>
                                    <span className="mx-2">•</span>
                                    <span>{formatDate(calculation.createdAt)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Operation details */}
                        {!calculation.isRoot && calculation.operation && (
                            <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                                <span className="mr-2">Operation:</span>
                                <span className="font-bold">
                                    {getOperationSymbol(calculation.operation)} {calculation.rightOperand}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Expand/collapse button for leaf nodes */}
                    {!hasChildren && depth > 0 && (
                        <button
                            onClick={onToggle}
                            className="text-gray-400 hover:text-gray-600"
                            aria-label="Toggle"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                    )}
                </div>

                {/* Add Operation Form */}
                {user && !calculation.isRoot && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                        {!showOperationForm ? (
                            <button
                                onClick={() => setShowOperationForm(true)}
                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                            >
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Add Operation
                            </button>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 space-y-3 sm:space-y-0">
                                    <select
                                        value={operation}
                                        onChange={(e) => setOperation(e.target.value)}
                                        className="block w-full sm:w-auto rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        disabled={isSubmitting}
                                    >
                                        <option value={OPERATION_TYPES.ADDITION}>Addition (+)</option>
                                        <option value={OPERATION_TYPES.SUBTRACTION}>Subtraction (-)</option>
                                        <option value={OPERATION_TYPES.MULTIPLICATION}>Multiplication (×)</option>
                                        <option value={OPERATION_TYPES.DIVISION}>Division (÷)</option>
                                    </select>
                                    <input
                                        type="number"
                                        step="any"
                                        value={rightOperand}
                                        onChange={(e) => setRightOperand(e.target.value)}
                                        placeholder="Enter number"
                                        className="block w-full sm:flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        required
                                        disabled={isSubmitting}
                                    />

                                    <div className="flex space-x-2">
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                                        >
                                            {isSubmitting ? 'Adding...' : 'Add'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowOperationForm(false)}
                                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                                            disabled={isSubmitting}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>

                                <div className="text-sm text-gray-500">
                                    Result will be: {formatValue(calculation.value)} {getOperationSymbol(operation)} {rightOperand || '?'} =
                                    <span className="font-semibold ml-1">
                                        {rightOperand && !isNaN(parseFloat(rightOperand))
                                            ? formatValue(eval(`${calculation.value} ${getOperationSymbol(operation) === '+' ? '+' : getOperationSymbol(operation) === '-' ? '-' : getOperationSymbol(operation) === '×' ? '*' : '/'} ${parseFloat(rightOperand)}`))
                                            : '?'
                                        }
                                    </span>
                                </div>
                            </form>
                        )}
                    </div>
                )}
            </div>

            {/* Children count badge */}
            {hasChildren && (
                <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 rounded-b-lg">
                    <button
                        onClick={onToggle}
                        className="text-sm text-gray-600 hover:text-gray-900 flex items-center"
                    >
                        <span className="mr-1">
                            {isExpanded ? 'Hide' : 'Show'} {calculation.children?.length} operation{calculation.children?.length !== 1 ? 's' : ''}
                        </span>
                        <svg
                            className={`w-4 h-4 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                </div>
            )}
        </div>
    )
}

export default CalculationNode