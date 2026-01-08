// operation.utils.ts
export const normalizeOperation = (op: string): string => {
    const normalized = op.toUpperCase().trim();
    
    const mapping: Record<string, string> = {
        'ADDITION': 'ADDITION',
        'ADD': 'ADDITION',
        '+': 'ADDITION',
        'SUBTRACTION': 'SUBTRACTION',
        'SUBTRACT': 'SUBTRACTION',
        '-': 'SUBTRACTION',
        'MULTIPLICATION': 'MULTIPLICATION',
        'MULTIPLY': 'MULTIPLICATION',
        '*': 'MULTIPLICATION',
        '×': 'MULTIPLICATION',
        'DIVISION': 'DIVISION',
        'DIVIDE': 'DIVISION',
        '/': 'DIVISION',
        '÷': 'DIVISION'
    };
    
    return mapping[normalized] || normalized;
};

export const getOperationSymbol = (op: string): string => {
    const normalized = normalizeOperation(op);
    
    switch (normalized) {
        case 'ADDITION': return '+';
        case 'SUBTRACTION': return '-';
        case 'MULTIPLICATION': return '×';
        case 'DIVISION': return '÷';
        default: return op;
    }
};

export const convertToBackendFormat = (op: string): string => {
    switch (op.toUpperCase()) {
        case 'ADDITION': return 'ADD';
        case 'SUBTRACTION': return 'SUBTRACT';
        case 'MULTIPLICATION': return 'MULTIPLY';
        case 'DIVISION': return 'DIVIDE';
        default: return op;
    }
};