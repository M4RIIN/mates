import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useLogin, useRegister } from "@/presentation/hooks/useAuth";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { Button } from "@/presentation/ui/Button";
import { Field } from "@/presentation/ui/Field";
import { Selector } from "@/presentation/ui/Selector";
import { spacing } from "@/shared/theme";
import type { AuthFailure } from "./authTypes";

type PasswordMode = "login" | "register";

const modeOptions = [
  { value: "login", label: "Connexion" },
  { value: "register", label: "Inscription" }
] as const;

const minIdentifierLength = 2;
const minPasswordLength = 6;

type PasswordFormProps = {
  onAuthenticated: () => void;
  onFailure: (failure: AuthFailure) => void;
  onModeChange: () => void;
};

export function PasswordForm({ onAuthenticated, onFailure, onModeChange }: PasswordFormProps) {
  const [mode, setMode] = useState<PasswordMode>("login");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();
  const register = useRegister();
  const isLogin = mode === "login";
  const pending = isLogin ? login.isPending : register.isPending;
  const canSubmit = identifier.trim().length >= minIdentifierLength && password.length >= minPasswordLength;

  async function submit() {
    try {
      if (isLogin) await login.mutateAsync({ identifier: identifier.trim(), password });
      else await register.mutateAsync({ pseudo: identifier.trim(), password });
      onAuthenticated();
    } catch (error: unknown) {
      onFailure({ title: isLogin ? "Connexion impossible" : "Inscription impossible", message: getErrorMessage(error) });
    }
  }

  function changeMode(next: PasswordMode) {
    setMode(next);
    onModeChange();
  }

  return (
    <View style={styles.form}>
      <Selector accessibilityLabel="Mode" options={modeOptions} value={mode} onChange={changeMode} />
      <Field label={isLogin ? "Pseudo ou identifiant" : "Pseudo"} value={identifier} onChangeText={setIdentifier} placeholder={isLogin ? "nicolas ou nicolas#7647" : "nicolas"} autoCapitalize="none" autoCorrect={false} />
      <Field label="Mot de passe" value={password} onChangeText={setPassword} placeholder="6 caractères minimum" secureTextEntry autoCorrect={false} />
      <Button label={isLogin ? "Se connecter" : "Créer mon compte"} disabled={!canSubmit} loading={pending} onPress={() => { void submit(); }} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg }
});
