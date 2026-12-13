"use client";

import { createContext, useContext, useState } from "react";

const SignupCredentialsContext = createContext(null);

export function SignupCredentialsProvider({ children }) {
  const [credentials, setCredentials] = useState(null);
  return <SignupCredentialsContext.Provider value={{ credentials, setCredentials }}>{children}</SignupCredentialsContext.Provider>;
}

export function useSignupCredentials() {
  return useContext(SignupCredentialsContext);
}
