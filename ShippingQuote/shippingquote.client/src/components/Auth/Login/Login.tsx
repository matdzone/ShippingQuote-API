import { Link, useNavigate } from "react-router-dom";
import { LockKeyhole, Mail } from "lucide-react";

import { useForm, type SubmitHandler } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";

import { login as loginRequest } from "../../../api/auth";
import { saveAuth } from "../../../utils/auth";
import { ROUTES } from "../../../constants/routes";
import { useSnackbar } from "../../../hooks/useSnackbar";

import AuthShell from "../AuthShell";

import styles from "./Login.module.css";

type LoginFormValues = {
  email: string;
  password: string;
};

function Login() {
  const navigate = useNavigate();

  const { addErrorSnack } = useSnackbar();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onBlur",
  });

  const loginMutation = useMutation({
    mutationFn: loginRequest,

    onSuccess: (auth) => {
      saveAuth(auth);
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

  const onSubmit: SubmitHandler<LoginFormValues> = async (values) => {
    await loginMutation.mutateAsync(values);
  };

  return (
    <AuthShell>
      <div className={styles.formContainer}>
        <div className={styles.heading}>
          <h1>Welcome to ShippingQuote</h1>

          <p>Sign in with your email address to continue.</p>
        </div>

        <form
          className={styles.form}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className={styles.field}>
            <label htmlFor="email">Email address</label>

            <div
              className={`${styles.inputWrapper} ${
                errors.email ? styles.invalid : ""
              }`}
            >
              <Mail size={18} />

              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email", {
                  required: "Email address is required.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email address.",
                  },
                })}
              />
            </div>

            {errors.email && (
              <span className={styles.error}>{errors.email.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="password">Password</label>

            <div
              className={`${styles.inputWrapper} ${
                errors.password ? styles.invalid : ""
              }`}
            >
              <LockKeyhole size={18} />

              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                {...register("password", {
                  required: "Password is required.",
                })}
              />
            </div>

            {errors.password && (
              <span className={styles.error}>{errors.password.message}</span>
            )}
          </div>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className={styles.switchPage}>
          Don't have an account?{" "}
          <Link to={ROUTES.register}>Create account</Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default Login;
