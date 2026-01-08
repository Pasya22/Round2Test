import React, { useEffect, useState } from 'react'
import AddOperationForm from './AddOperationForm'
import type { Calculation } from '../types'

interface CalculationTreeProps {
    calculations: Calculation[]
    depth?: number
    showOperations?: boolean
}

const CalculationTree: React.FC<CalculationTreeProps> = ({
    calculations,
    depth = 0,
    showOperations = true
}) => {
    const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set())

    // Auto-expand all nodes by default for better UX
    useEffect(() => {
        const allIds = new Set<string>();
        
        const collectIds = (nodes: Calculation[]) => {
            nodes.forEach(node => {
                if (node.id) {
                    allIds.add(node.id);
                }
                if (node.children && node.children.length > 0) {
                    collectIds(node.children);
                }
            });
        };

        collectIds(calculations);
        setExpandedNodes(allIds);
        
        console.log(`🔓 Auto-expanded ${allIds.size} nodes at depth ${depth}`);
    }, [calculations, depth]);

    const toggleNode = (id: string) => {
        setExpandedNodes(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
                console.log(`🔒 Collapsed node: ${id}`);
            } else {
                newSet.add(id);
                console.log(`🔓 Expanded node: ${id}`);
            }
            return newSet;
        });
    };

    const formatNumber = (num: any): string => {
        try {
            const numberValue = typeof num === 'number' ? num : Number(num);
            if (isNaN(numberValue) || !isFinite(numberValue)) return '0';
            if (Number.isInteger(numberValue)) return numberValue.toString();
            const formatted = numberValue.toFixed(6);
            return formatted.replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.$/, '');
        } catch (error) {
            console.error('Error formatting number:', num, error);
            return '0';
        }
    };

    const formatDate = (dateString?: string): string => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return 'Invalid date';
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            console.error('Error formatting date:', dateString, error);
            return '';
        }
    };

    const getCurrentValue = (calc: Calculation): number => {
        try {
            const value = calc.currentValue !== undefined ? calc.currentValue : calc.value;
            return typeof value === 'number' ? value : Number(value) || 0;
        } catch {
            return 0;
        }
    };

    const getOperationDisplay = (operation: string, rightOperand: any) => {
        const opMap: Record<string, string> = {
            'ADD': '+',
            'ADDITION': '+',
            'SUBTRACT': '-',
            'SUBTRACTION': '-',
            'MULTIPLY': '×',
            'MULTIPLICATION': '×',
            'DIVIDE': '÷',
            'DIVISION': '÷'
        };
        const symbol = opMap[operation] || operation;
        return `${symbol} ${formatNumber(rightOperand)}`;
    };

    if (!calculations || calculations.length === 0) {
        return (
            <div className="text-gray-500 text-center py-8">
                <div className="text-gray-400 mb-4">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                </div>
                <p>No calculations to display</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {calculations.map((calc) => {
                if (!calc || !calc.id) return null;

                const isExpanded = expandedNodes.has(calc.id);
                const hasChildren = calc.children && calc.children.length > 0;
                const currentValue = getCurrentValue(calc);
                const formattedValue = formatNumber(currentValue);
                const displayValue = calc.value;
                const formattedDisplayValue = formatNumber(displayValue);

                return (
                    <div
                        key={calc.id}
                        className={`border rounded-lg p-4 hover:bg-gray-50 transition-colors ${
                            depth === 0 ? 'bg-white shadow-sm' : 'bg-gray-50'
                        }`}
                        style={{ marginLeft: depth > 0 ? 20 : 0 }}
                    >
                        {/* Calculation Header */}
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
                            <div className="flex-1">
                                <div className="flex items-start space-x-3">
                                    {/* Expand/Collapse button */}
                                    {hasChildren && (
                                        <button
                                            onClick={() => toggleNode(calc.id)}
                                            className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-200 mt-1 transition-colors"
                                            aria-label={isExpanded ? "Collapse" : "Expand"}
                                            title={isExpanded ? "Click to collapse" : "Click to expand"}
                                        >
                                            <svg
                                                className={`w-5 h-5 transform transition-transform ${
                                                    isExpanded ? 'rotate-90' : ''
                                                }`}
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </button>
                                    )}

                                    <div className="flex-1">
                                        {/* Value Display */}
                                        <div className="flex flex-wrap items-center gap-2 mb-2">
                                            <div className={`font-bold ${
                                                depth === 0 ? 'text-2xl sm:text-3xl' : 'text-xl'
                                            } text-blue-600`}>
                                                {formattedDisplayValue}
                                            </div>

                                            {/* Operation info */}
                                            {calc.operation && calc.rightOperand !== null && calc.rightOperand !== undefined && (
                                                <div className="text-gray-600 text-sm bg-gray-100 px-3 py-1 rounded-full">
                                                    {getOperationDisplay(calc.operation, calc.rightOperand)}
                                                </div>
                                            )}

                                            {/* Root badge */}
                                            {calc.isRoot && (
                                                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                                                    ROOT
                                                </span>
                                            )}

                                            {/* Children count badge */}
                                            {hasChildren && (
                                                <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full">
                                                    {calc.children?.length} child{calc.children?.length !== 1 ? 'ren' : ''}
                                                </span>
                                            )}
                                        </div>

                                        {/* User info and timestamp */}
                                        <div className="text-sm text-gray-500">
                                            <span className="font-medium">
                                                {calc.user?.username || 'Anonymous'}
                                            </span>
                                            <span className="mx-2">•</span>
                                            <span>{formatDate(calc.createdAt)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Current Value Badge */}
                            {!calc.isRoot && (
                                <div className="text-right">
                                    <div className="text-xs text-gray-500 mb-1">Current Value</div>
                                    <div className="text-xl font-bold text-green-600">
                                        {formattedValue}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Add Operation Form */}
                        {showOperations && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <AddOperationForm
                                    parentId={calc.id}
                                    currentValue={currentValue}
                                    compact={depth > 0}
                                />
                            </div>
                        )}

                        {/* Children (nested calculations) */}
                        {hasChildren && isExpanded && (
                            <div className="mt-4 pl-4 border-l-2 border-gray-300">
                                <div className="text-xs text-gray-500 uppercase font-medium mb-2">
                                    {calc.children?.length || 0} follow-up calculation{calc.children?.length !== 1 ? 's' : ''}
                                </div>
                                <CalculationTree
                                    calculations={calc.children || []}
                                    depth={depth + 1}
                                    showOperations={showOperations}
                                />
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default CalculationTree;