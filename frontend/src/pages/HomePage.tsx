import React, { useState, useEffect } from 'react'
import CalculationTree from '../components/CalculationTree'
import NewRootCalculation from '../components/NewRootCalculation'
import AuthForm from '../components/AuthForm'
import { useSocket } from '../contexts/SocketContext'
import { useAuth } from '../contexts/AuthContext'
import type { Calculation } from '../types'

const HomePage: React.FC = () => {
    const [calculations, setCalculations] = useState<Calculation[]>([])
    const [loading, setLoading] = useState(true)
    const { socket, isConnected, reconnect, onlineUsers, authenticatedUsers } = useSocket() // TAMBAHKAN DISINI
    const { user, isLoading: authLoading } = useAuth()

    useEffect(() => {
        if (!socket || !isConnected) {
            console.log('⏳ Waiting for socket connection...');
            return;
        }

        console.log('🚀 Socket connected, setting up listeners...');

        const handleTreeUpdated = (data: Calculation[]) => {
            console.log('🌳 Tree updated:', data.length, 'calculations');
            setCalculations(data);
            setLoading(false);
        }

        const handleCalculationAdded = (calculation: Calculation) => {
            console.log('➕ Calculation added event received:', calculation);

            // Cek jika calculation sudah ada di state
            const exists = calculations.some(c => c.id === calculation.id);
            if (exists) {
                console.log('📝 Calculation already exists, skipping...');
                return;
            }

            setCalculations(prev => {
                if (calculation.isRoot) {
                    console.log('🌱 Adding new root calculation to list');
                    return [calculation, ...prev];
                } else {
                    console.log('🔄 Adding child calculation to parent:', calculation.parentId);

                    // Function untuk update tree
                    const updateTree = (nodes: Calculation[]): Calculation[] => {
                        return nodes.map(node => {
                            // Jika ini parent node
                            if (node.id === calculation.parentId) {
                                console.log(`✅ Found parent: ${node.id}, adding child`);
                                const updatedChildren = [
                                    ...(node.children || []),
                                    calculation
                                ].sort((a, b) =>
                                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                                );

                                return {
                                    ...node,
                                    children: updatedChildren,
                                    // Auto-expand parent ketika child ditambahkan
                                    _expanded: true // Tambahkan flag untuk auto-expand
                                };
                            }

                            // Rekursif ke children
                            if (node.children && node.children.length > 0) {
                                return {
                                    ...node,
                                    children: updateTree(node.children)
                                };
                            }

                            return node;
                        });
                    };

                    return updateTree(prev);
                }
            });

            setLoading(false);
        };

        const updateTreeWithNewCalculation = (
            calculations: Calculation[],
            newCalc: Calculation
        ): Calculation[] => {
            if (!newCalc.parentId) return calculations;

            return calculations.map(calc => {
                if (calc.id === newCalc.parentId) {
                    return {
                        ...calc,
                        children: [...(calc.children || []), newCalc]
                    };
                }

                if (calc.children && calc.children.length > 0) {
                    return {
                        ...calc,
                        children: updateTreeWithNewCalculation(calc.children, newCalc)
                    };
                }

                return calc;
            });
        };

        const handleCalculationDeleted = (data: { id: string }) => {
            console.log('🗑️ Calculation deleted:', data.id);
            setCalculations(prev => prev.filter(c => c.id !== data.id));
        }

        const handleError = (error: { message: string }) => {
            console.error('❌ Socket error:', error.message);
        }

        // Setup listeners dengan benar
        socket.on('tree_updated', handleTreeUpdated);
        socket.on('calculation_added', handleCalculationAdded);
        socket.on('calculation_deleted', handleCalculationDeleted);
        socket.on('error', handleError);

        // Request initial tree
        console.log('📤 Requesting initial tree...');
        socket.getTree();

        return () => {
            console.log('🧹 Cleaning up listeners');
            socket.off('tree_updated', handleTreeUpdated);
            socket.off('calculation_added', handleCalculationAdded);
            socket.off('calculation_deleted', handleCalculationDeleted);
            socket.off('error', handleError);
        }
    }, [socket, isConnected])

    // Tampilkan loading selama auth check
    if (authLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading authentication...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Calculator Tree</h1>
                            <p className="mt-2 text-gray-600">
                                {user
                                    ? `Welcome back, ${user.username}! Start calculating or continue existing chains.`
                                    : 'A collaborative tree of calculations. Login to participate!'
                                }
                            </p>
                        </div>

                        {/* Stats Panel */}
                        <div className="bg-gray-50 rounded-lg p-4 min-w-50"> {/* Changed from min-w-[200px] */}
                            <div className="grid grid-cols-2 gap-4 text-center">
                                <div>
                                    <div className="text-2xl font-bold text-blue-600">{onlineUsers}</div>
                                    <div className="text-xs text-gray-500">Online</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-green-600">{authenticatedUsers}</div>
                                    <div className="text-xs text-gray-500">Active</div>
                                </div>
                            </div>

                            {/* Connection Status */}
                            <div className="mt-4 flex items-center justify-between">
                                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${isConnected
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                    }`}>
                                    <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-yellow-500'
                                        }`}></div>
                                    {isConnected ? 'Live' : 'Connecting...'}
                                </div>

                                {!isConnected && (
                                    <button
                                        onClick={() => reconnect()}
                                        className="text-sm text-blue-600 hover:text-blue-800"
                                    >
                                        Retry
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    {!user ? (
                        // ... kode untuk unregistered user tetap sama ...
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Auth Form */}
                            <div className="bg-white shadow rounded-lg p-6 lg:col-span-2">
                                <h2 className="text-2xl font-bold mb-6">Join the Calculation Tree</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <h3 className="text-lg font-medium mb-4">Already have an account?</h3>
                                        <AuthForm mode="login" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-medium mb-4">New here?</h3>
                                        <AuthForm mode="register" />
                                    </div>
                                </div>
                            </div>

                            {/* Live Preview */}
                            <div className="space-y-6">
                                <div className="bg-white shadow rounded-lg p-6">
                                    <h3 className="text-lg font-medium mb-4">Live Preview</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Online Users:</span>
                                            <span className="font-bold">{onlineUsers}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Active Calculators:</span>
                                            <span className="font-bold">{authenticatedUsers}</span>
                                        </div>
                                        <div className="pt-4 border-t">
                                            <div className="text-sm text-gray-500 mb-2">Recent Activity</div>
                                            {calculations.slice(0, 5).map((calc, index) => (
                                                <div key={calc.id || index} className="flex justify-between text-sm py-1">
                                                    <span className="truncate">{calc.user?.username || 'Anonymous'}</span>
                                                    <span className="font-medium">{calc.value}</span>
                                                </div>
                                            ))}
                                            {calculations.length === 0 && (
                                                <div className="text-sm text-gray-400 text-center py-4">
                                                    No calculations yet. Be the first!
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* How It Works */}
                                <div className="bg-white shadow rounded-lg p-6">
                                    <h3 className="text-lg font-medium mb-4">How It Works</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-start space-x-3">
                                            <div className="shrink-0 w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center"> {/* Changed from flex-shrink-0 */}
                                                <span className="text-blue-600 text-sm">1</span>
                                            </div>
                                            <div>
                                                <h4 className="font-medium">Start with a Number</h4>
                                                <p className="text-sm text-gray-600">Anyone can start a calculation chain with any number.</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start space-x-3">
                                            <div className="shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center"> {/* Changed from flex-shrink-0 */}
                                                <span className="text-green-600 text-sm">2</span>
                                            </div>
                                            <div>
                                                <h4 className="font-medium">Add Operations</h4>
                                                <p className="text-sm text-gray-600">Others can add operations to continue the chain.</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start space-x-3">
                                            <div className="shrink-0 w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center"> {/* Changed from flex-shrink-0 */}
                                                <span className="text-purple-600 text-sm">3</span>
                                            </div>
                                            <div>
                                                <h4 className="font-medium">Watch It Grow</h4>
                                                <p className="text-sm text-gray-600">See the calculation tree expand in real-time.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        // Tampilan untuk user sudah login
                        <>
                            {/* User Actions */}
                            <div className="mb-8">
                                <div className="bg-white shadow rounded-lg p-6">
                                    <h3 className="text-lg font-medium mb-4">Start New Calculation Chain</h3>
                                    <NewRootCalculation />
                                </div>
                            </div>

                            {/* Calculations Tree */}
                            <div className="bg-white shadow rounded-lg p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-bold text-gray-900">
                                        Calculation Tree
                                        {calculations.length > 0 && ` (${calculations.length})`}
                                    </h2>
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => {
                                                console.log('🔄 Manual refresh requested');
                                                socket.getTree();
                                                setLoading(true);
                                            }}
                                            className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 flex items-center"
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                                                    Loading...
                                                </>
                                            ) : (
                                                'Refresh'
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {loading ? (
                                    <div className="text-center py-12">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                                        <p className="mt-4 text-gray-600">Loading calculations...</p>
                                    </div>
                                ) : calculations.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="text-gray-400 mb-4">
                                            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">No calculations yet</h3>
                                        <p className="text-gray-500 mb-4">Be the first to start a calculation chain!</p>
                                        <p className="text-sm text-gray-400">Enter a number above to get started</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="mb-4 text-sm text-gray-500">
                                            Showing {calculations.length} root calculations
                                        </div>
                                        <CalculationTree calculations={calculations} />
                                    </>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    )
}

export default HomePage