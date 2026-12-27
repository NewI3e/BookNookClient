import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { jwt } from "better-auth/plugins"
import { MongoClient } from "mongodb"

const mongoUri = process.env.MONGODB_URI

const globalForMongo = globalThis as unknown as {
  __booknookMongoClient?: MongoClient
}

const client =
  mongoUri && globalForMongo.__booknookMongoClient
    ? globalForMongo.__booknookMongoClient
    : new MongoClient(mongoUri || "mongodb://localhost:27017")

if (process.env.NODE_ENV !== "production" && mongoUri) {
  globalForMongo.__booknookMongoClient = client
}

const db = client.db("booknook")

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  plugins: [jwt()],
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },
})
