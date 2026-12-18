import { ArrowRight } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { AppButton } from "@/presentation/components/AppButton";
import { MorphSegmentedControl } from "@/presentation/components/MorphSegmentedControl";
import { TextField } from "@/presentation/components/TextField";
import { useLogin, useRegister } from "@/presentation/hooks/useAuth";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { colors, spacing } from "@/shared/theme";
import type { AuthFailure } from "./authTypes";

type PasswordMode = "login" | "register";

const modeOptions = [
  { value: "login", label: "Connexion" },
  { value: "register", label: "Inscription" }
] as const;

const MIN_IDENTIFIER_LENGTH = 2;
const MIN_PASSWORD_LENGTH = 6;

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
  const isPending = isLogin ? login.isPending : register.isPending;
  const canSubmit = identifier.trim().length >= MIN_IDENTIFIER_LENGTH && password.length >= MIN_PASSWORD_LENGTH;

  async function submit() {
    try {
      if (isLogin) {
        await login.mutateAsync({ identifier: identifier.trim(), password });
      } else {
        await register.mutateAsync({ pseudo: identifier.trim(), password });
      }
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
      <MorphSegmentedControl options={modeOptions} value={mode} onChange={changeMode} />
      <TextField
        label={isLogin ? "Pseudo ou identifiant public" : "Pseudo"}
        value={identifier}
        onChangeText={setIdentifier}
        placeholder={isLogin ? "nicolas ou nicolas#7647" : "nicolas"}
        autoCorrect={false}
      />
      <TextField label="Mot de passe" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry autoCorrect={false} />
      <AppButton
        title={isLogin ? "Se connecter" : "Créer mon compte"}
        onPress={() => void submit()}
        loading={isPending}
        disabled={!canSubmit}
        icon={<ArrowRight size={18} color={colors.white} strokeWidth={3} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md }
});
