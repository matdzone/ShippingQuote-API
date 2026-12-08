import { Link, useNavigate } from "react-router-dom";

import { LockKeyhole, Mail } from "lucide-react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { login } from "../../../api/auth";

import { ROUTES } from "../../../constants/routes";

import { useSnackbar } from "../../../hooks/useSnackbar";

import { saveAuth } from "../../../utils/auth";

import AuthShell from "../AuthShell";

import { loginSchema, type LoginFormValues } from "./Login.types";

import styles from "../AuthForm.module.css";

function Login() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { addErrorSnack } = useSnackbar();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),

    mode: "onChange",

    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: login,

    onSuccess: (auth) => {
      saveAuth(auth);
      queryClient.clear();

      navigate(ROUTES.dashboard, {
        replace: true,
      });
    },

    onError: (error) => {
      addErrorSnack(
        error instanceof Error ? error.message : "Unable to sign in.",
      );
    },
  });

  function submit(values: LoginFormValues) {
    loginMutation.mutate(values);
  }

  return (
    <AuthShell>
      <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
        <div className={styles.heading}>
          <h1>Welcome to ShippingQuote</h1>

          <p>Sign in with your email address to continue.</p>
        </div>

        <div className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor="email">Email address</label>

            <div
              className={`${styles.inputWrapper} ${
                errors.email ? styles.inputWrapperError : ""
              }`}
            >
              <Mail size={17} />

              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
              />
            </div>

            {errors.email && (
              <p className={styles.error}>{errors.email.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="password">Password</label>

            <div
              className={`${styles.inputWrapper} ${
                errors.password ? styles.inputWrapperError : ""
              }`}
            >
              <LockKeyhole size={17} />

              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                {...register("password")}
              />
            </div>

            {errors.password && (
              <p className={styles.error}>{errors.password.message}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          className={styles.submitButton}
          disabled={loginMutation.isPending || !isValid}
        >
          {loginMutation.isPending ? "Signing in..." : "Sign in"}
        </button>

        <p className={styles.footer}>
          Don't have an account?{" "}
          <Link to={ROUTES.register}>Create account</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default Login;
