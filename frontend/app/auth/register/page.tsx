import RegisterForm from '@/components/auth/RegisterForm'
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'CashTrackr - Crear cuenta',
    description: 'CashTrackr - Crear cuenta',
    keywords: 'NEXT.js Tailwindcss'
}

export default function RegisterPage() {
    return (
        <>
            <h1 className="font-black text-6xl text-purple-950">Crear cuenta</h1>
            <p className="text-3xl font-bold">Crea una cuenta y controla tus <span className="text-amber-500">finanzas</span></p>
            <RegisterForm />

            <nav className='mt-10  text-center'>
                <Link
                    href='/auth/login'
                    className='text-gray-500'
                >
                    Ya tiene cuenta? Iniciar Sesión
                </Link>
                <br />
                <Link
                    href='/auth/forgot-password'
                    className='text-gray-500'
                >
                    Olvidaste tu contrseña? Reestablecer
                </Link>
            </nav>
        </>
    )
}
