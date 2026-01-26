import { NextResponse } from 'next/server'
import { clearTokenCookie } from '../../../../../lib/auth'

export async function POST() {
  const response = NextResponse.json(
    {
      success: true,
      message: 'Logged out successfully',
    },
    { status: 200 }
  )

  clearTokenCookie(response, 'adminToken')

  return response
}

