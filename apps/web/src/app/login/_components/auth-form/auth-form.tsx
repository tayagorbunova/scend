"use client";

import { useAuthForm } from "./hooks";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export default function AuthForm() {
  const { mode, submissionState, isSubmitting, isSignUp, handleSubmit, handleModeChange } =
    useAuthForm();

  const submitLabel = isSignUp ? "Create account" : "Sign in";

  return (
    <form onSubmit={handleSubmit}>
      <h2>{isSignUp ? "Create an account" : "Sign in"}</h2>
      <fieldset key={mode} disabled={isSubmitting}>
        <legend>{isSignUp ? "Account details" : "Sign-in details"}</legend>
        {isSignUp && (
          <p>
            <label htmlFor="name">Name</label>{" "}
            <input id="name" name="name" autoComplete="name" required />
          </p>
        )}
        <p>
          <label htmlFor="email">Email</label>{" "}
          <input id="email" name="email" type="email" autoComplete="email" required />
        </p>
        <p>
          <label htmlFor="password">Password</label>{" "}
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            minLength={isSignUp ? MIN_PASSWORD_LENGTH : undefined}
            maxLength={MAX_PASSWORD_LENGTH}
            aria-describedby={isSignUp ? "password-hint" : undefined}
            required
          />
        </p>
        {isSignUp && (
          <p id="password-hint">
            Use {MIN_PASSWORD_LENGTH}–{MAX_PASSWORD_LENGTH} characters.
          </p>
        )}
        <button type="submit">{isSubmitting ? "Please wait…" : submitLabel}</button>
      </fieldset>
      {isSubmitting && <p role="status">Submitting your details…</p>}
      {submissionState.status === "error" && <p role="alert">{submissionState.message}</p>}
      <button type="button" onClick={handleModeChange} disabled={isSubmitting}>
        {isSignUp ? "Sign in instead" : "Create an account instead"}
      </button>
    </form>
  );
}
