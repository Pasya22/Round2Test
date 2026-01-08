import React, { useState } from 'react'
import { useSocket } from '../contexts/SocketContext'
import { useAuth } from '../contexts/AuthContext'

interface AddOperationFormProps {
    parentId: string
    currentValue: number
    onSuccess?: () => void
    compact?: boolean
}

const AddOperationForm: React.FC<AddOperationFormProps> = ({
    parentId,
    currentValue,
    onSuccess,
    compact = false
}) => {
    const [operation, setOperation] = useState('ADDITION')
    const [rightOperand, setRightOperand] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { socket } = useSocket()
    const { user } = useAuth()

    // Format number nicely
    const formatNumber = (num: any): string => {
        try {
            const numberValue = typeof num === 'number' ? num : Number(num);

            if (isNaN(numberValue) || !isFinite(numberValue)) {
                return '0';
            }

            if (Number.isInteger(numberValue)) {
                return numberValue.toString();
            }

            const formatted = numberValue.toFixed(6);
            return formatted.replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.$/, '');
        } catch (error) {
            console.error('Error formatting number:', num, error);
            return '0';
        }
    };
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            alert('Please login to add operations');
            return;
        }

        if (!rightOperand || isNaN(Number(rightOperand))) {
            alert('Please enter a valid number');
            return;
        }

        if (operation === 'DIVISION' && Number(rightOperand) === 0) {
            alert('Cannot divide by zero');
            return;
        }

        setIsSubmitting(true);

        try {
            // Kirim ke backend
            socket.newCalculation({
                parentId,
                operation,
                rightOperand: Number(rightOperand)
            });

            // Reset form
            setRightOperand('');

            // Panggil callback jika ada
            if (onSuccess) {
                console.log('✅ Operation submitted, calling onSuccess');
                setTimeout(() => onSuccess(), 100);
            }

        } catch (error) {
            console.error('Failed to add operation:', error);
            alert('Failed to add operation. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const calculateResult = () => {
        if (!rightOperand || isNaN(Number(rightOperand))) return null;

        const num = Number(rightOperand);
        switch (operation) {
            case 'ADDITION': return currentValue + num;
            case 'SUBTRACTION': return currentValue - num;
            case 'MULTIPLICATION': return currentValue * num;
            case 'DIVISION': return num !== 0 ? currentValue / num : Infinity;
            default: return currentValue;
        }
    }

    const getSymbol = (op: string) => {
        switch (op) {
            case 'ADDITION': return '+';
            case 'SUBTRACTION': return '-';
            case 'MULTIPLICATION': return '×';
            case 'DIVISION': return '÷';
            default: return op;
        }
    }

    const result = calculateResult();
    const formattedResult = result !== null ? formatNumber(result) : null;
    const symbol = getSymbol(operation);

    if (compact) {
        return (
            <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{formatNumber(currentValue)}</span>
                <span className="text-gray-500">→</span>

                <select
                    value={operation}
                    onChange={(e) => setOperation(e.target.value)}
                    className="border rounded px-2 py-1 text-sm"
                    disabled={isSubmitting}
                >
                    <option value="ADDITION">+</option>
                    <option value="SUBTRACTION">-</option>
                    <option value="MULTIPLICATION">×</option>
                    <option value="DIVISION">÷</option>
                </select>

                <input
                    type="number"
                    value={rightOperand}
                    onChange={(e) => setRightOperand(e.target.value)}
                    placeholder="Number"
                    className="border rounded px-2 py-1 w-20 text-sm"
                    step="any"
                    disabled={isSubmitting}
                />

                {formattedResult !== null && (
                    <span className="text-gray-600">
                        = {formattedResult}
                    </span>
                )}

                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={!rightOperand || isSubmitting || !user}
                    className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300 text-sm font-medium"
                >
                    {isSubmitting ? '...' : 'Add'}
                </button>
            </div>
        )
    }

    return (
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <h4 className="font-medium text-gray-900 mb-3">Add New Operation</h4>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    {/* Current Value */}
                    <div className="flex items-center">
                        <div className="text-lg font-bold text-blue-600 bg-white px-3 py-2 rounded border">
                            {formatNumber(currentValue)}
                        </div>
                        <div className="mx-2 text-gray-500">→</div>
                    </div>

                    {/* Operation Select */}
                    <select
                        value={operation}
                        onChange={(e) => setOperation(e.target.value)}
                        className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        disabled={isSubmitting}
                    >
                        <option value="ADDITION">Addition (+)</option>
                        <option value="SUBTRACTION">Subtraction (-)</option>
                        <option value="MULTIPLICATION">Multiplication (×)</option>
                        <option value="DIVISION">Division (÷)</option>
                    </select>

                    {/* Right Operand Input */}
                    <input
                        type="number"
                        value={rightOperand}
                        onChange={(e) => setRightOperand(e.target.value)}
                        placeholder="Enter number"
                        className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        step="any"
                        required
                        disabled={isSubmitting}
                    />

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={!rightOperand || isSubmitting || !user}
                        className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    >
                        {isSubmitting ? (
                            <div className="flex items-center justify-center">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Adding...
                            </div>
                        ) : 'Add Operation'}
                    </button>
                </div>

                {/* Preview Result */}
                {rightOperand && !isNaN(Number(rightOperand)) && (
                    <div className="bg-white rounded-lg p-3 border">
                        <div className="text-sm text-gray-600 mb-1">Preview:</div>
                        <div className="text-lg font-semibold">
                            {formatNumber(currentValue)} {symbol} {formatNumber(Number(rightOperand))} =
                            <span className="ml-2 text-green-600">
                                {formattedResult}
                            </span>
                        </div>
                    </div>
                )}

                {/* User Info */}
                <div className="text-sm text-gray-500 pt-2 border-t border-gray-200">
                    {user ? (
                        <div className="flex items-center">
                            <span>Adding as </span>
                            <span className="font-medium text-blue-600 ml-1">{user.username}</span>
                        </div>
                    ) : (
                        <div className="text-amber-600">
                            Please login to add operations
                        </div>
                    )}
                </div>
            </form>
        </div>
    )
}

export default AddOperationForm;