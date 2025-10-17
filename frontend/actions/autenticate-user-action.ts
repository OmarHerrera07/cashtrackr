"use server"

import { ErrorResponseSchema, LoginSchema } from "@/src/schemas";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type ActionStateType = {
    errors: string[]
}

export const autenticate = async (prevState: ActionStateType, formData: FormData) => {
    console.log(prevState);
    console.log(formData);

    const loginCredential = {
        email: formData.get('email'),
        password: formData.get('password')
    }

    const auth = LoginSchema.safeParse(loginCredential);

    if (!auth.success) {
        return {
            errors: auth.error.issues.map(issue => issue.message),
            success: ''
        }
    }

    const url = `${process.env.API_URL}/auth/login`
    const req = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type' : 'application/json'
        },
        body: JSON.stringify({
            password: auth.data.password,
            email: auth.data.email
        })
    }) 

    const json = await req.json();

    if(!req.ok){

        const {error} = ErrorResponseSchema.parse(json);
        return {
            errors: [error]
        }
    }
    

    // Setear cookie
    (await cookies()).set({
        name: 'CASHTRACKR_TOKEN',
        value: json,
        httpOnly: true,
        path: '/'
    })

    redirect('/admin')
} 