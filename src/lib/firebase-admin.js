import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

function getProjectId() {
  return process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
}

function getFirebaseAdminAuth() {
  const projectId = getProjectId();
  if (!projectId) {
    throw new Error("Firebase project ID is not configured.");
  }

  const app =
    getApps().find((candidate) => candidate.name === "resumelens-admin") ??
    initializeApp({ projectId }, "resumelens-admin");

  return getAuth(app);
}

function isInvalidTokenError(error) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string" &&
    [
      "auth/argument-error",
      "auth/id-token-expired",
      "auth/id-token-revoked",
      "auth/invalid-id-token",
      "auth/user-disabled",
      "auth/user-not-found",
    ].includes(error.code)
  );
}

export async function requireFirebaseUser(request) {
  if (!getProjectId()) {
    return Response.json(
      { error: "Firebase project ID is not configured on the server." },
      { status: 503 },
    );
  }

  const authorization = request.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";
  if (!token) {
    return Response.json({ error: "Sign in to use this endpoint." }, { status: 401 });
  }

  try {
    return await getFirebaseAdminAuth().verifyIdToken(token);
  } catch (error) {
    if (isInvalidTokenError(error)) {
      return Response.json(
        { error: "Your session is invalid or expired. Please sign in again." },
        { status: 401 },
      );
    }
    throw error;
  }
}
