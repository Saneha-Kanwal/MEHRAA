/**
 * ============================================================================
 * USER REGISTRATION API ENDPOINT
 * ============================================================================
 * 
 * This API route handles user registration (sign up).
 * 
 * ENDPOINT: POST /api/auth/register
 * 
 * WHAT IT DOES:
 * 1. Validates user input (email, password, name)
 * 2. Checks if email is already registered
 * 3. Hashes the password for security
 * 4. Creates a new user account in the database
 * 5. Creates a shopping cart for the new user
 * 6. Generates a JWT authentication token
 * 7. Sets the token in an httpOnly cookie
 * 8. Returns the user data (without password)
 * 
 * SECURITY:
 * - Passwords are hashed using bcrypt (12 rounds)
 * - JWT tokens are stored in httpOnly cookies (prevents XSS attacks)
 * - Input validation using Zod schema
 * - Email uniqueness check to prevent duplicate accounts
 */

// Import NextResponse to create HTTP responses
import { NextResponse } from 'next/server'

// Import Prisma database client to interact with the database
import prisma from '../../../../lib/db'

// Import authentication utilities
// hashPassword: Hashes passwords using bcrypt
// generateToken: Creates JWT tokens for authentication
// setTokenCookie: Sets JWT token in httpOnly cookie
import { hashPassword, generateToken, setTokenCookie } from '../../../../lib/auth'

// Import validation utilities
// validate: Validates data against a Zod schema
// registerSchema: Zod schema for registration data (email, password, name)
import { validate, registerSchema } from '../../../../lib/validation'

/**
 * POST Handler for User Registration
 * 
 * This function is called when a POST request is made to /api/auth/register
 * 
 * @param {Request} request - The incoming HTTP request object
 * @returns {Promise<NextResponse>} - HTTP response with user data or error
 */
export async function POST(request) {
  try {
    /**
     * STEP 1: Parse and Validate Request Body
     * 
     * Extract the JSON data from the request body
     * The request body should contain: email, password, name
     */
    const body = await request.json()
    
    /**
     * Validate the request body against the registration schema
     * 
     * The registerSchema checks:
     * - Email is valid format
     * - Password meets requirements (length, complexity)
     * - Name is provided and not empty
     * 
     * If validation fails, validation.success will be false
     */
    const validation = validate(registerSchema, body)

    /**
     * If validation failed, return a 400 Bad Request error
     * 
     * The validation.error contains details about what fields failed validation
     * Example: "Email is required" or "Password must be at least 8 characters"
     */
    if (!validation.success) {
      return NextResponse.json(
        validation.error, // Error details for the client
        { status: 400 }   // HTTP 400 Bad Request status code
      )
    }

    /**
     * STEP 2: Extract Validated Data
     * 
     * If validation passed, extract the validated data
     * validation.data contains the sanitized and validated values
     */
    const { email, password, name } = validation.data

    /**
     * STEP 3: Check if User Already Exists
     * 
     * Before creating a new user, check if an account with this email already exists
     * We use Prisma's findUnique to search by email (which is unique in the database)
     */
    const existingUser = await prisma.user.findUnique({
      where: { email }, // Search for user with this email
    })

    /**
     * If a user with this email already exists, return a 409 Conflict error
     * 
     * HTTP 409 Conflict is the appropriate status code for duplicate resources
     * We also provide a clear error message and error code for the frontend to handle
     */
    if (existingUser) {
      return NextResponse.json(
        {
          error: {
            message: 'Email already registered', // User-friendly error message
            code: 'EMAIL_EXISTS',                // Error code for programmatic handling
            details: { field: 'email' },        // Which field caused the error
          },
        },
        { status: 409 } // HTTP 409 Conflict
      )
    }

    /**
     * STEP 4: Hash the Password
     * 
     * NEVER store passwords in plain text!
     * We hash the password using bcrypt with 12 rounds
     * This makes it extremely difficult to reverse the password even if the database is compromised
     * 
     * Example: "password123" becomes "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY..."
     */
    const hashedPassword = await hashPassword(password)

    /**
     * STEP 5: Create User and Cart in Database Transaction
     * 
     * We use a database transaction to ensure both operations succeed or both fail
     * This prevents creating a user without a cart, or a cart without a user
     * 
     * A transaction ensures data consistency:
     * - If user creation succeeds but cart creation fails, the user is rolled back
     * - If cart creation succeeds but user creation fails, the cart is rolled back
     * - Both operations must succeed for the transaction to commit
     */
    const user = await prisma.$transaction(async (tx) => {
      /**
       * Create the new user in the database
       * 
       * We store:
       * - email: User's email address (unique, used for login)
       * - password: Hashed password (never plain text!)
       * - name: User's full name
       * 
       * Prisma automatically generates:
       * - id: Unique UUID for the user
       * - createdAt: Timestamp when user was created
       * - updatedAt: Timestamp when user was last updated
       */
      const newUser = await tx.user.create({
        data: {
          email,              // User's email address
          password: hashedPassword, // Hashed password (not plain text!)
          name,               // User's full name
        },
      })

      /**
       * Create a shopping cart for the new user
       * 
       * Every user needs a cart to store items they want to purchase
       * We link the cart to the user using userId
       * 
       * The cart will be empty initially, and items will be added when the user
       * clicks "Add to Cart" on products
       */
      await tx.cart.create({
        data: {
          userId: newUser.id, // Link cart to the newly created user
        },
      })

      // Return the newly created user
      return newUser
    })

    /**
     * STEP 6: Generate JWT Authentication Token
     * 
     * After successfully creating the user, we generate a JWT token
     * This token will be used to authenticate the user in future requests
     * 
     * The token contains:
     * - userId: User's unique ID
     * - email: User's email
     * - type: 'user' (to distinguish from admin tokens)
     * 
     * The token expires after 7 days (configured in lib/auth.js)
     */
    const token = generateToken(user.id, user.email)

    /**
     * STEP 7: Create Success Response
     * 
     * Create a JSON response with the user data
     * We return the user data (id, email, name) but NOT the password
     * 
     * HTTP 201 Created is the appropriate status code for successful resource creation
     */
    const response = NextResponse.json(
      {
        success: true, // Indicates the operation was successful
        user: {
          id: user.id,        // User's unique ID
          email: user.email,  // User's email
          name: user.name,    // User's name
          // NOTE: We never return the password, even if it's hashed!
        },
        message: 'Account created successfully', // Success message
      },
      { status: 201 } // HTTP 201 Created
    )

    /**
     * STEP 8: Set Authentication Token in Cookie
     * 
     * Store the JWT token in an httpOnly cookie
     * 
     * httpOnly cookies are:
     * - Not accessible via JavaScript (prevents XSS attacks)
     * - Automatically sent with every request to the same domain
     * - More secure than storing tokens in localStorage
     * 
     * The cookie will be used by the middleware to authenticate future requests
     */
    setTokenCookie(response, token)

    /**
     * Return the response
     * The client will receive the user data and the cookie will be set automatically
     */
    return response

  } catch (error) {
    /**
     * ERROR HANDLING
     * 
     * If any error occurs during the registration process, catch it here
     * This could be:
     * - Database connection errors
     * - Unexpected validation errors
     * - Network errors
     * 
     * We log the error for debugging but don't expose sensitive details to the client
     */
    console.error('Registration error:', error)
    
    /**
     * Return a generic error response
     * We don't expose internal error details to prevent information leakage
     */
    return NextResponse.json(
      {
        error: {
          message: 'Registration failed', // Generic error message
          code: 'REGISTRATION_ERROR',     // Error code for programmatic handling
        },
      },
      { status: 500 } // HTTP 500 Internal Server Error
    )
  }
}

