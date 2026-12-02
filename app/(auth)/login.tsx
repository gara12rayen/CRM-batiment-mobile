import { useState } from "react";
import LoginView from "@/features/auth/views/LoginView";
import { useLoginViewModel } from "@/features/auth/viewmodels/useLoginViewModel";
import { consumeSessionMessage } from "@/features/auth/services/authStorage";

/** Sign-in: both fields start empty (no e-mail of the last account written in advance). */
export default function LoginScreen() {
  const { handleLogin, isLoading, errorMessage } = useLoginViewModel();
  const [infoMessage] = useState(() => consumeSessionMessage());

  return (
    <LoginView
      onLogin={handleLogin}
      isLoading={isLoading}
      errorMessage={errorMessage}
      infoMessage={infoMessage}
    />
  );
}
