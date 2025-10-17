import LoginForm from '@/components/auth/LoginForm';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'CashTrackr - Iniciar Sesión',
    description: 'CashTrackr - Iniciar Sesión',
    keywords: 'NEXT.js Tailwindcss'
}

export default function LoginPage() {

    return (
        <>
            <h1 className="font-black text-6xl text-purple-950">Iniciar Sesión</h1>
            <p className="text-3xl font-bold">Crea una cuenta y controla tus <span className="text-amber-500">finanzas</span></p>
            <LoginForm />

            <nav className='mt-10 flex-col space-y-4 text-center'>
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
