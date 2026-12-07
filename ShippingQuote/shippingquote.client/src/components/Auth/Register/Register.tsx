import { Link, useNavigate } from "react-router-dom";
import { LockKeyhole, Mail } from "lucide-react";

import { useForm, type SubmitHandler } from "react-hook-form";

import { useMutation } from "@tanstack/react-query";

import { register as registerRequest } from "../../../api/auth";

import { ROUTES } from "../../../constants/routes";
import { useSnackbar } from "../../../hooks/useSnackbar";

import AuthShell from "../AuthShell";

import styles from "./Register.module.css";

type RegisterFormValues = {
  email: string;
  password: string;
  confirmPassword: string;
};

function Register() {
  const navigate = useNavigate();

  const { addErrorSnack, addSuccessSnack } = useSnackbar();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onBlur",
  });

  const password = watch("password");

  const registerMutation = useMutation({
    mutationFn: registerRequest,

    onSuccess: () => {
      addSuccessSnack("Account created successfully. You can now sign in.");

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

  const onSubmit: SubmitHandler<RegisterFormValues> = async (values) => {
    await registerMutation.mutateAsync({
      email: values.email,
      password: values.password,
    });
  };

  return (
    <AuthShell>
      <div className={styles.formContainer}>
        <div className={styles.heading}>
          <h1>Create your account</h1>

          <p>Register to start managing your delivery options.</p>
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
                autoComplete="new-password"
                placeholder="Create a password"
                {...register("password", {
                  required: "Password is required.",
                  minLength: {
                    value: 8,
                    message: "Password must contain at least 8 characters.",
                  },
                })}
              />
            </div>

            {errors.password && (
              <span className={styles.error}>{errors.password.message}</span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="confirmPassword">Confirm password</label>

            <div
              className={`${styles.inputWrapper} ${
                errors.confirmPassword ? styles.invalid : ""
              }`}
            >
              <LockKeyhole size={18} />

              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your password"
                {...register("confirmPassword", {
                  required: "Confirm your password.",
                  validate: (value) =>
                    value === password || "Passwords do not match.",
                })}
              />
            </div>

            {errors.confirmPassword && (
              <span className={styles.error}>
                {errors.confirmPassword.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending
              ? "Creating account..."
              : "Create account"}
          </button>
        </form>

        <p className={styles.switchPage}>
          Already have an account? <Link to={ROUTES.login}>Sign in</Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default Register;
