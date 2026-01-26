import { NextResponse } from 'next/server'
import prisma from '../../../../lib/db'
import { comparePassword, generateToken, setTokenCookie } from '../../../../lib/auth'
import { validate, loginSchema } from '../../../../lib/validation'

export async function POST(request) {
  try {
    const body = await request.json()
    const validation = validate(loginSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        validation.error,
        { status: 400 }
      )
    }

    const { email, password } = validation.data

    // Check if this is an admin email first
    const admin = await prisma.admin.findUnique({
      where: { email },
    })

    if (admin) {
      // This is an admin account, tell them to use admin login
      return NextResponse.json(
        {
          error: {
            message: 'This is an admin account. Please use the admin login page.',
            code: 'ADMIN_ACCOUNT',
            redirectTo: '/admin/login',
          },
        },
        { status: 403 }
      )
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      return NextResponse.json(
        {
          error: {
            message: 'Invalid email or password',
            code: 'INVALID_CREDENTIALS',
          },
        },
        { status: 401 }
      )
    }

    // Verify password
    const isValidPassword = await comparePassword(password, user.password)

    if (!isValidPassword) {
      return NextResponse.json(
        {
          error: {
            message: 'Invalid email or password',
            code: 'INVALID_CREDENTIALS',
          },
        },
        { status: 401 }
      )
    }

    // Generate JWT token
    const token = generateToken(user.id, user.email)

    // Create response
    const response = NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        message: 'Login successful',
      },
      { status: 200 }
    )

    // Set token in httpOnly cookie
    setTokenCookie(response, token)

    return response
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      {
        error: {
          message: 'Login failed',
          code: 'LOGIN_ERROR',
        },
      },
      { status: 500 }
    )
  }
}

