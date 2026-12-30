import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/+$/, "");

type AuthInstance = {
  handler: (request: Request) => Promise<Response>;
};

type AuthGlobals = typeof globalThis & {
  __kindoraAuthPromise?: Promise<AuthInstance>;
  __kindoraMongoClient?: MongoClient;
};

const globalForAuth = globalThis as AuthGlobals;

function createMongoClient() {
  const uri = process.env.BETTER_AUTH_DB_URI;
  if (!uri) {
    throw new Error("Missing required environment variable: BETTER_AUTH_DB_URI");
  }
  return new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
  });
}

function createAuth(client: MongoClient): AuthInstance {
  const db = client.db(process.env.BETTER_AUTH_DB_NAME || "hermionedb");

  const socialProviders: {
    google?: { clientId: string; clientSecret: string };
  } = {};

  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    socialProviders.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
  }

  return betterAuth({
    baseURL,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: [
      baseURL,
      ...(process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean)
        : []),
    ],
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      maxPasswordLength: 128,
      autoSignIn: true,
    },
    socialProviders,
    database: mongodbAdapter(db, {
      client,
    }),
    plugins: [
      jwt({
        jwt: {
          issuer: baseURL,
          audience: baseURL,
          expirationTime: "1h",
        },
      }),
    ],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-up/email") return;
        const body = (ctx.body ?? {}) as Record<string, unknown>;
        const message = validatePasswordStrength(body.password);
        if (message) {
          throw new APIError("BAD_REQUEST", { message });
        }
        const name = typeof body.name === "string" ? body.name.trim() : "";
        if (name.length < 2) {
          throw new APIError("BAD_REQUEST", { message: "Name must be at least 2 characters." });
        }
      }),
    },
  });
}

export function validatePasswordStrength(password: unknown) {
  if (typeof password !== "string" || password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  if (password.length > 128) {
    return "Password cannot exceed 128 characters.";
  }
  return null;
}

/**
 * Returns the Better Auth instance after explicitly establishing the MongoDB
 * connection. Serverless runtimes freeze or terminate work that is left in
 * background promises, so the connection must be awaited inside the request
 * before Better Auth or its Mongo adapter runs any queries.
 */
export function getAuth(): Promise<AuthInstance> {
  if (!globalForAuth.__kindoraAuthPromise) {
    globalForAuth.__kindoraAuthPromise = (async () => {
      const client = createMongoClient();
      globalForAuth.__kindoraMongoClient = client;
      try {
        await client.connect();
        return createAuth(client);
      } catch (error) {
        await client.close().catch(() => {});
        globalForAuth.__kindoraMongoClient = undefined;
        throw error;
      }
    })().catch((error) => {
      globalForAuth.__kindoraAuthPromise = undefined;
      throw error;
    });
  }

  return globalForAuth.__kindoraAuthPromise;
}
