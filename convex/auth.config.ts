import type { AuthConfig } from "convex/server";
import firebaseConfig from "../firebase-applet-config.json";

export default {
  providers: [
    {
      type: "customJwt",
      issuer: `https://securetoken.google.com/${firebaseConfig.projectId}`,
      applicationID: firebaseConfig.projectId,
      jwks: "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
      algorithm: "RS256",
    },
  ],
} satisfies AuthConfig;
