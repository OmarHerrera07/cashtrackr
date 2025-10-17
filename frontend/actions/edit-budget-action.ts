"use server"
import { DraftBudgetSchema, SuccessSchema } from '@/src/schemas';
import async from '../app/admin/budgets/[id]/edit/page';
import { error } from 'console';
import { success } from 'zod';
import getToken from '@/src/auth/token';
import { ErrorResponseSchema } from '../src/schemas/index';
import { revalidatePath } from 'next/cache';

type ActionStateType = {
    errors: string[],
    success: string
}

export const editBudget = async (budgetId: number, prevSatate: ActionStateType, formData: FormData) => {


    const budgetData = {
        name: formData.get('name'),
        amount: formData.get('amount'),
    }

    const budget = DraftBudgetSchema.safeParse(budgetData);

    if (!budget.success) {
        return {
            errors: budget.error.issues.map(isssue => isssue.message),
            success: ''
        }
    }

    const token = await getToken();
    const url = `${process.env.API_URL}/budgets/${budgetId}`
    const req = await fetch(url, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            name: budget.data.name,
            amount: budget.data.amount
        })
    })
    const json = await req.json();
    if (!req.ok) {
        const { error } = ErrorResponseSchema.parse(json);
        return {
            errors: [error],
            success: ''
        }
    }

    revalidatePath('/admin')

    const success = SuccessSchema.parse(json);

    return {
        errors: [],
        success
    }

}