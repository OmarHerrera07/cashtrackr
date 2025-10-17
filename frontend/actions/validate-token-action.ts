"use server"

import { ErrorResponseSchema, SuccessSchema, tokenSchema } from "@/src/schemas"
import { success } from "zod"

type ActionStateType = {
    errors: string[],
    success: string
}
export const validateToken = async (token: string, prevState: ActionStateType) => {

    const resetPasswordToken = tokenSchema.safeParse(token)

    if (!resetPasswordToken.success) {
        return {
            errors: resetPasswordToken.error.issues.map(issue => issue.message),
            success: ''
        }
    }

    const url = `${process.env.API_URL}/auth/validate-token`

    const req = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            token: resetPasswordToken.data
        })
    });

    const json = await req.json();

    if(!req.ok){
        const {error} = ErrorResponseSchema.parse(json);
        return {
            errors: [error],
            success: ''
        }
    }

    const success = SuccessSchema.parse(json);
    return {
        errors: [],
        success: success
    }
}