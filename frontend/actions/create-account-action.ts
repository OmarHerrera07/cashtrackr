"use server"

import { ErrorResponseSchema, RegisterSchema, SuccessSchema } from "@/src/schemas"
import { error } from 'console';
import { success } from "zod";

type ActionStateType = {
    errors: string[] ;
    success: string;
}

export const register = async (prevState : ActionStateType, formData: FormData) => {
    const registerData = {
        email: formData.get('email'),
        name: formData.get('name'),
        password: formData.get('password'),
        password_confirmation: formData.get('password_confirmation'),
    }

    // validar 
    const register = RegisterSchema.safeParse(registerData);

    if(!register.success){
        const errors = register?.error?._zod.def.map(error => error.message);
        console.log(errors);
        return {
            errors,
            success: prevState.success
        }
    }



    const url = `${process.env.API_URL}/auth/create-account`


    console.log( url );
    const req = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: register.data.email,
            name: register.data.name,
            password: register.data.password,
        })
    });
    const json = await req.json();

    if(req.status === 409){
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
