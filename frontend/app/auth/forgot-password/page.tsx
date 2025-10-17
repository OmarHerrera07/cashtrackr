import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm';
import type { Metadata } from 'next';
import Link from 'next/link';


export const metadata: Metadata = {
    title: 'CashTrackr - Olvidé mi password',
    description: 'CashTrackr - Olvidé mi password',
    keywords: 'NEXT.js Tailwindcss'
}

export default function ForgotPasswordPage() {


    return (
        <>
            <h1 className="font-black text-6xl text-purple-950">Olvidaste tu constraseña?</h1>
            <p className="text-3xl font-bold">Aquí puedes restablecerla <span className="text-amber-500">Restablecerla</span></p>

            <ForgotPasswordForm />

            <nav className='mt-10 space-y-4 text-center'>
                <Link
                    href='/auth/login'
                    className='text-gray-500'
                >
                    Ya tiene cuenta? Iniciar Sesión
                </Link>
                <br />
                <Link
                    href='/auth/register'
                    className='text-gray-500'
                >
                    No tienes cuenta? Crea una
                </Link>
            </nav>
        </>
    )
}
