// lib/accounting.ts

export type AccountType = 'asset' | 'liability' | 'equity' | 'income' | 'expense';

/**
 * Validates if a set of journal lines balance (Total Debit == Total Credit)
 */
export function validateBalance(lines: { debit: number; credit: number }[]) {
    const totalDebit = lines.reduce((sum, line) => sum + line.debit, 0);
    const totalCredit = lines.reduce((sum, line) => sum + line.credit, 0);

    // Using a small epsilon for floating point issues, though we use numeric in DB
    return Math.abs(totalDebit - totalCredit) < 0.001;
}

/**
 * Calculates the impact on account balance based on account type
 * Assets & Expenses: Increase on Debit, Decrease on Credit
 * Liabilities, Equity & Income: Decrease on Debit, Increase on Credit
 */
export function calculateBalanceChange(type: AccountType, debit: number, credit: number) {
    const net = debit - credit;
    if (['asset', 'expense'].includes(type)) {
        return net;
    } else {
        return -net;
    }
}
