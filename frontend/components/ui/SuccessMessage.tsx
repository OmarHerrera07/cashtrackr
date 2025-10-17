import React from 'react'

export default function SuccessMessage({children} : {children: React.ReactNode}) {
  return (
        <p className='text-center bg-emerald-500 my-4 bg-green-300-600 text-white font-bold p-3 uppercase text-sm'>{children}</p>

  )
}
