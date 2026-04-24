import 'next-auth'

declare module 'next-auth' {
  interface User {
    id: string
    email: string
    phone?: string | null
    activeRole: string
    senderID?: string | null
    courierID?: string | null
  }

  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      image?: string | null
      activeRole: string
      senderID?: string | null
      courierID?: string | null
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    activeRole: string
    senderID?: string | null
    courierID?: string | null
  }
}
