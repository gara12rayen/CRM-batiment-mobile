import { useEffect, useState } from "react";
import LoginView from "@/features/auth/views/LoginView";
import { useLoginViewModel } from "@/features/auth/viewmodels/useLoginViewModel";
import { consumeSessionMessage, getLastEmail } from "@/features/auth/services/authStorage";

export default function LoginScreen() {
  const { handleLogin, isLoading, errorMessage } = useLoginViewModel();
  const [infoMessage] = useState(() => consumeSessionMessage());
  const [initialEmail, setInitialEmail] = useState<string | null>(null);

  useEffect(() => {
    void getLastEmail().then(setInitialEmail);
  }, []);

  return (
    <LoginView
      onLogin={handleLogin}
      isLoading={isLoading}
      errorMessage={errorMessage}
      infoMessage={infoMessage}
      initialEmail={initialEmail}
    />
  );
}
