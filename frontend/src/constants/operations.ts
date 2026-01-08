// Versi untuk match backend yang mungkin
export const OPERATIONS = {
  // Jika backend pakai: ADD, SUBTRACT, MULTIPLY, DIVIDE
  ADD: 'ADD',
  SUBTRACT: 'SUBTRACT', 
  MULTIPLY: 'MULTIPLY',
  DIVIDE: 'DIVIDE',
  
  // Atau jika backend pakai: ADDITION, SUBTRACTION, MULTIPLICATION, DIVISION
  // ADDITION: 'ADDITION',
  // SUBTRACTION: 'SUBTRACTION',
  // MULTIPLICATION: 'MULTIPLICATION',
  // DIVISION: 'DIVISION',
} as const;

export type OperationType = keyof typeof OPERATIONS;

// Mapping symbols ke backend values
export const SYMBOL_TO_OPERATION: Record<string, OperationType> = {
  '+': 'ADD',           // atau 'ADDITION'
  '-': 'SUBTRACT',      // atau 'SUBTRACTION'
  '*': 'MULTIPLY',      // atau 'MULTIPLICATION'
  '/': 'DIVIDE',        // atau 'DIVISION'
};

export const OPERATION_TO_SYMBOL: Record<OperationType, string> = {
  ADD: '+',             // atau 'ADDITION': '+'
  SUBTRACT: '-',        // atau 'SUBTRACTION': '-'
  MULTIPLY: '*',        // atau 'MULTIPLICATION': '*'
  DIVIDE: '/',          // atau 'DIVISION': '/'
};

export const getOperationType = (symbol: string): OperationType => {
  return SYMBOL_TO_OPERATION[symbol] || 'ADD';
};

export const getOperationSymbol = (type: OperationType): string => {
  return OPERATION_TO_SYMBOL[type] || '+';
};