import { Link, useNavigate } from "react-router-dom";

import { LockKeyhole, Mail } from "lucide-react";

import { useMutation } from "@tanstack/react-query";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { register as registerUser } from "../../../api/auth";

import { ROUTES } from "../../../constants/routes";

import { useSnackbar } from "../../../hooks/useSnackbar";

import AuthShell from "../AuthShell";

import { registerSchema, type RegisterFormValues } from "./Register.types";

import styles from "../AuthForm.module.css";

function Register() {
  const navigate = useNavigate();

  const { addErrorSnack, addSuccessSnack } = useSnackbar();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),

    mode: "onChange",

    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: registerUser,

    onSuccess: () => {
      addSuccessSnack("Account created successfully.");

      navigate(ROUTES.login, {
        replace: true,
      });
    },

    onError: (error) => {
      addErrorSnack(
        error instanceof Error ? error.message : "Unable to create account.",
      );
    },
  });

  function submit(values: RegisterFormValues) {
    registerMutation.mutate({
      email: values.email,
      password: values.password,
    });
  }

  return (
    <AuthShell>
      <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
        <div className={styles.heading}>
          <h1>Create your account</h1>

          <p>Create an account to start using ShippingQuote.</p>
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
                autoComplete="new-password"
                placeholder="Create a password"
                {...register("password")}
              />
            </div>

            {errors.password && (
              <p className={styles.error}>{errors.password.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="confirmPassword">Confirm password</label>

            <div
              className={`${styles.inputWrapper} ${
                errors.confirmPassword ? styles.inputWrapperError : ""
              }`}
            >
              <LockKeyhole size={17} />

              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your password"
                {...register("confirmPassword")}
              />
            </div>

            {errors.confirmPassword && (
              <p className={styles.error}>{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          className={styles.submitButton}
          disabled={registerMutation.isPending || !isValid}
        >
          {registerMutation.isPending
            ? "Creating account..."
            : "Create account"}
        </button>

        <p className={styles.footer}>
          Already have an account? <Link to={ROUTES.login}>Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default Register;
