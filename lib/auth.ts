import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import { eq } from "drizzle-orm"
import { users } from "@shared/schema"
import bcrypt from "bcryptjs"
import { db } from "@/lib/db"
import { validateEnvironmentVariables, getEnvironmentInfo } from "@/lib/env-validation"

// Validate environment variables on module load
validateEnvironmentVariables();
const envInfo = getEnvironmentInfo();

const authProviders = [];

// Add Google OAuth provider if configured
if (envInfo.hasGoogleOAuth) {
  authProviders.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    })
  );
}

// Always add credentials provider
authProviders.push(
  CredentialsProvider({
    name: "credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" }
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        return null
      }

      const user = await db.select().from(users).where(eq(users.email, credentials.email as string)).limit(1)
      
      if (!user.length) {
        return null
      }

      const isValidPassword = await bcrypt.compare(credentials.password as string, user[0].password)
      
      if (!isValidPassword) {
        return null
      }

      return {
        id: user[0].id,
        email: user[0].email,
        name: user[0].name,
        image: user[0].avatar,
        username: user[0].username,
        isAdmin: user[0].isAdmin,
      }
    }
  })
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: authProviders,
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id
        token.username = (user as any).username
        token.isAdmin = (user as any).isAdmin
      }
      
      // Handle Google OAuth
      if (account?.provider === "google" && user) {
        // Validate email domain if needed (optional)
        if (!user.email || !user.email.includes('@')) {
          throw new Error('Invalid email from OAuth provider');
        }
        
        // Check if user exists in database
        const existingUser = await db.select().from(users).where(eq(users.email, user.email!)).limit(1)
        
        if (existingUser.length === 0) {
          // Generate unique username from email
          let baseUsername = user.email!.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_');
          let username = baseUsername;
          let counter = 1;
          
          // Ensure username uniqueness
          while (true) {
            const existingUsername = await db.select().from(users).where(eq(users.username, username)).limit(1);
            if (existingUsername.length === 0) break;
            username = `${baseUsername}_${counter}`;
            counter++;
          }
          
          // Create new user for Google OAuth
          const newUser = await db.insert(users).values({
            username,
            password: '', // No password for OAuth users
            email: user.email!,
            name: user.name || user.email!.split('@')[0],
            avatar: user.image,
            joinDate: new Date(),
            isAdmin: false,
          }).returning()
          
          token.id = newUser[0].id
          token.username = newUser[0].username
          token.isAdmin = newUser[0].isAdmin
        } else {
          // Update existing user's avatar and name if they've changed
          if (existingUser[0].avatar !== user.image || existingUser[0].name !== user.name) {
            await db.update(users)
              .set({ 
                avatar: user.image,
                name: user.name || existingUser[0].name
              })
              .where(eq(users.id, existingUser[0].id));
          }
          
          token.id = existingUser[0].id
          token.username = existingUser[0].username
          token.isAdmin = existingUser[0].isAdmin
        }
      }
      
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.username = token.username as string
        session.user.isAdmin = token.isAdmin as boolean
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
  debug: envInfo.isDevelopment,
  logger: {
    error(code, metadata) {
      if (envInfo.isDevelopment) {
        console.error('NextAuth Error:', code, metadata);
      }
    },
    warn(code) {
      if (envInfo.isDevelopment) {
        console.warn('NextAuth Warning:', code);
      }
    },
    debug(code, metadata) {
      if (envInfo.isDevelopment) {
        console.debug('NextAuth Debug:', code, metadata);
      }
    }
  }
})
