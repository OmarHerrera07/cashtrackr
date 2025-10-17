"use server"

import { ErrorResponseSchema, SuccessSchema, tokenSchema } from "@/src/schemas";
import { error } from "console";
import { success } from "zod";

type ActionStateType = {
    errors: string[],
    success: string
}

export const confirmAccount = async (token: string, prevState: ActionStateType) => {

    console.log('desde action');
    console.log(token);
    const confirmToken = tokenSchema.safeParse(token);

    if (!confirmToken.success) {
        return {
            errors: confirmToken.error.issues.map(issue => issue.message),
            success: ''
        }
    }

    const url = `${process.env.API_URL}/auth/confirm-account`


    console.log(url);
    const req = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            token: confirmToken.data
        })
    });

    const json = await req.json();
    if (!req.ok) {
        const { error } = ErrorResponseSchema.parse(json);
        return {
            errors: [error],
            success: ''
        }
    }


    const success = SuccessSchema.parse(json);

    return {
        errors: [],
        success
    }

}