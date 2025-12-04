export type OperationType = 'income' | 'expense'

export interface TransactionItem {
    date: Date
    type: OperationType
    category: string
    note?: string
    amount: number
    id: string
}