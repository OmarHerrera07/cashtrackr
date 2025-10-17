import { z } from 'zod'

export const RegisterSchema = z.object({
    email: z.string().min(1, { message: 'El email es obligatorio' }).email({ message: 'Email no valido' }),
    name: z.string().min(1, { message: 'El nombre no puede ir vacio' }),
    password: z.string().min(8, { message: 'El password es muy corto, minimo 8 caracteres' }),
    password_confirmation: z.string(),
}).refine((data) => data.password === data.password_confirmation, {
    message: 'Los password no son iguales',
    path: ['password_confirmation']
});


export const LoginSchema = z.object({
    email: z.string().min(1, { message: 'El email es obligatorio' }).email({ message: 'Email no valido' }),
    password: z.string().min(1, { message: 'El passwordno puede ir vacio' }),

})


export const SuccessSchema = z.string();
export const ErrorResponseSchema = z.object({
    error: z.string()
});


export const tokenSchema = z.string({ message: 'Token no valido' })
    .min(6, { message: 'Token no valido' }).max(6, { message: 'Token no valido' })


export const UserSchema = z.object({
    id: z.number(),
    name: z.string(),
    email: z.string().email()
})


export type User = z.infer<typeof UserSchema>

export const ForgotPasswordSchema = z.object({
    email: z.string()
        .min(1, { message: 'El Email es Obligatorio' })
        .email({ message: 'Email no válido' }),
});

export const ResetPasswordSchema = z.object({
    password: z.string()
        .min(8, { message: 'El Password debe ser de al menos 8 caracteres' }),
    password_confirmation: z.string()
}).refine((data) => data.password === data.password_confirmation, {
    message: "Los Passwords no son iguales",
    path: ["password_confirmation"]
});

export const ExpenseSchema = z.object({
    id: z.number(),
    name: z.string(),
    amount: z.string(),
    createdAt: z.string(),
    updatedAt: z.string(),
    budgetId: z.number()
})


export const DraftBudgetSchema = z.object({
    name: z.string()
        .min(1, { message: 'El Nombre del presupuesto es obligatorio' }),
    amount: z.coerce.
        number({ message: 'Cantidad no válida' })
        .min(1, { message: 'Cantidad no válida' }),
});

export const PasswordValitionSchema = z.string().min(1, { message: 'El password no puede ir vacio' })

export const BudgetAPIResponseSchema = z.object({
    id: z.number(),
    name: z.string(),
    amount: z.string(),
    userId: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
    expenses: z.array(ExpenseSchema)
});


export const DraftExpenseSchema = z.object({
    name: z.string().min(1, { message: 'El nombre del gasto es obligatorio' }),
    amount: z.coerce.number().min(1, { message: 'Cantidad no válida' })
})


export const BudgetsAPIResponseSchema = z.array(BudgetAPIResponseSchema);

export type Budget = z.infer<typeof BudgetAPIResponseSchema>

export type Expense = z.infer<typeof ExpenseSchema>

export type DraftExpense = z.infer<typeof DraftExpenseSchema>