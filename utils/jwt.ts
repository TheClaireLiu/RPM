import { NextRequest } from "next/server";
import jwt, { JsonWebTokenError } from "jsonwebtoken";

export const decodeToken = (request: NextRequest) => {
  const authorization = request.headers.get("Authorization");
  const authToken = authorization?.split(" ")[1];
  if (!authToken) {
    return null;
  }
  const tokenSecret = process.env.TOKEN_SECRET;
  if (!tokenSecret) {
    // A server misconfiguration, not a bad token: let it surface as a 500.
    throw new Error("TOKEN_SECRET is not defined");
  }
  try {
    return jwt.verify(authToken, tokenSecret) as { userId: string };
  } catch (err) {
    // Invalid, expired or not-yet-valid tokens are treated as "not logged in" (401).
    if (err instanceof JsonWebTokenError) {
      return null;
    }
    throw err;
  }
};


