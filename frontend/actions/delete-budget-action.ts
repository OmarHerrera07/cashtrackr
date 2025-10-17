"use server"

import getToken from "@/src/auth/token";
import { Budget, ErrorResponseSchema, PasswordValitionSchema, SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
    errors: string[],
    success: string
}

export const deleteBudget = async (budgetId: Budget['id'], prevState: ActionStateType, formData: FormData) => {

    const currentPassword = PasswordValitionSchema.safeParse(formData.get('password'));


    if (!currentPassword.success) {
        return {
            errors: currentPassword.error.issues.map(isssue => isssue.message),
            success: ''
        }
    }


    const token = await getToken();
    const checkPasswordUrl = `${process.env.API_URL}/auth/check-password`;
    const checkPasswordReq = await fetch(checkPasswordUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
            password: currentPassword.data,
        })
    });

    const passwordJson = await checkPasswordReq.json();
    if (!checkPasswordReq.ok) {
        const { error } = ErrorResponseSchema.parse(passwordJson);
        return {
            errors: [error],
            success: ''
        }
    }

    // Eliminar presupuesto
    const url = `${process.env.API_URL}/budgets/${budgetId}`;
    const req = await fetch(url, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        }
    });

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
        success: success
    }

}