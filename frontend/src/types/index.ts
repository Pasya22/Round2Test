export interface User {
    id: string;
    username: string;
}
export interface OperationFormProps {
    parentId: string;
    onSuccess: () => void;
}

export interface CalculationCardProps {
    calculation: CalculationNode;
    onNewOperation: () => void;
    level: number;
}



export interface CreateCalculationProps {
    onSuccess: () => void;
}

export interface CalculationTreeProps {
    calculations: CalculationNode[];
    onNewOperation: () => void;
}


export interface CalculationNode extends Calculation {
    children: CalculationNode[];
}

export interface AuthFormProps {
    onAuth: (user: User, token: string) => void;
}



export type OperationTypeString = 'ADDITION' | 'SUBTRACTION' | 'MULTIPLICATION' | 'DIVISION' | 'ADD' | 'SUBTRACT' | 'MULTIPLY' | 'DIVIDE';

export interface Calculation {
    id: string;
    value: number;
    currentValue?: number;
    operation?: string;
    rightOperand?: number;
    parentId?: string;
    parent?: Calculation;
    children?: Calculation[];
    user: User;
    userId: string;
    isRoot: boolean;
    createdAt: string;
    updatedAt: string;
    _expanded?: boolean; // Optional flag untuk auto-expand
}

// Hapus atau update OperationType object
export const OperationType = {
    ADDITION: 'ADDITION',
    SUBTRACTION: 'SUBTRACTION',
    MULTIPLICATION: 'MULTIPLICATION',
    DIVISION: 'DIVISION'
} as const;


export interface User {
    id: string
    username: string
    isActive?: boolean
    createdAt?: string
    updatedAt?: string
}

// export interface Calculation {
//     id: string;
//     value: number;
//     currentValue?: number
//     operation: OperationType;
//     rightOperand?: number;
//     parentId?: string;
//     parent?: Calculation;
//     children?: Calculation[];
//     user: User;
//     userId: string;
//     isRoot: boolean;
//     createdAt: string;
//     updatedAt: string;
// }
// export interface Calculation {
//     id: string
//     value: number
//     currentValue?: number // Tambahkan ini
//     operation?: '+' | '-' | '*' | '/' | null
//     rightOperand?: number | null
//     isRoot: boolean
//     userId: string
//     parentId?: string | null
//     user?: User
//     children?: Calculation[]
//     createdAt?: string
//     updatedAt?: string
// }

export interface SocketEvent {
    type: string
    data: any
}