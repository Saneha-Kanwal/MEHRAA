import { NextResponse } from 'next/server'
import prisma from '../../../../../lib/db'
import { comparePassword, generateAdminToken, setTokenCookie } from '../../../../../lib/auth'
import { validate, adminLoginSchema } from '../../../../../lib/validation'

export async function POST(request) {
  try {
    const body = await request.json()
    const validation = validate(adminLoginSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        validation.error,
        { status: 400 }
      )
    }

    const { email, password } = validation.data

    // Find admin
    const admin = await prisma.admin.findUnique({
      where: { email },
    })

    if (!admin) {
      console.error(`Admin not found for email: ${email}`)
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
    const isValidPassword = await comparePassword(password, admin.password)

    if (!isValidPassword) {
      console.error(`Invalid password for admin: ${email}`)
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

    // Generate admin JWT token
    const token = generateAdminToken(admin.id, admin.email)

    // Create response
    const response = NextResponse.json(
      {
        success: true,
        admin: {
          id: admin.id,
          email: admin.email,
        },
        message: 'Admin login successful',
      },
      { status: 200 }
    )

    // Set admin token in httpOnly cookie
    setTokenCookie(response, token, 'adminToken')
    
    // Verify cookie was set
    const cookieValue = response.cookies.get('adminToken')?.value
    console.log('✅ Admin login successful for:', admin.email)
    console.log('✅ Cookie set in response:', cookieValue ? 'Yes (length: ' + cookieValue.length + ')' : 'No')
    
    // Log the Set-Cookie header that will be sent
    const setCookieHeader = response.headers.get('Set-Cookie')
    if (setCookieHeader) {
      console.log('✅ Set-Cookie header will be sent:', setCookieHeader.substring(0, 100) + '...')
    } else {
      console.log('⚠️ Set-Cookie header not found in response headers')
    }
    
    // Set additional headers to ensure cookie is sent
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
    response.headers.set('X-Auth-Success', 'true')

    return response
  } catch (error) {
    console.error('Admin login error:', error)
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

