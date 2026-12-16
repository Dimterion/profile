"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

type FormStatus = "idle" | "submitting" | "success" | "error";

type FormValues = {
  name: string;
  email: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

const initialValues: FormValues = {
  name: "",
  email: "",
  message: "",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const t = useTranslations("ContactForm");

  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    if (status !== "success") {
      return;
    }

    const timeoutId = setTimeout(() => {
      setStatus("idle");
      setStatusMessage("");
    }, 5000);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [status]);

  function validateField(
    field: keyof FormValues,
    value: string,
  ): string | undefined {
    const trimmedValue = value.trim();

    if (field === "name" && trimmedValue.length === 0) {
      return t("name.required");
    }

    if (field === "email") {
      if (trimmedValue.length === 0) {
        return t("email.required");
      }

      if (!emailPattern.test(trimmedValue)) {
        return t("email.invalid");
      }
    }

    if (field === "message") {
      if (trimmedValue.length === 0) {
        return t("message.required");
      }

      if (trimmedValue.length < 20) {
        return t("message.minLength");
      }
    }

    return undefined;
  }

  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};

    for (const field of ["name", "email", "message"] as const) {
      const error = validateField(field, values[field]);

      if (error) {
        nextErrors[field] = error;
      }
    }

    return nextErrors;
  }

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;
    const field = name as keyof FormValues;

    setValues((previousValues) => ({
      ...previousValues,
      [field]: value,
    }));

    setErrors((previousErrors) => {
      if (!previousErrors[field]) {
        return previousErrors;
      }

      const error = validateField(field, value);

      return {
        ...previousErrors,
        [field]: error,
      };
    });
  }

  function handleBlur(
    event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;
    const field = name as keyof FormValues;

    setErrors((previousErrors) => ({
      ...previousErrors,
      [field]: validateField(field, value),
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateForm();

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const formData = new FormData();

    formData.set(
      "access_key",
      process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ?? "",
    );
    formData.set("botcheck", "");
    formData.set("name", values.name.trim());
    formData.set("email", values.email.trim());
    formData.set("message", values.message.trim());

    setStatus("submitting");
    setStatusMessage("");

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? t("error"));
      }

      setValues(initialValues);
      setErrors({});
      setStatus("success");
      setStatusMessage(t("success"));
    } catch (error) {
      setStatus("error");
      setStatusMessage(
        error instanceof Error && error.message ? error.message : t("error"),
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
      {status === "success" ? (
        <p
          role="status"
          className="rounded-md border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200"
        >
          {statusMessage}
        </p>
      ) : null}

      {status === "error" ? (
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {statusMessage}
        </p>
      ) : null}

      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
        >
          {t("name.label")}
        </label>

        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={`mt-2 w-full rounded-md border bg-white px-3 py-2 text-neutral-900 transition-colors outline-none focus:border-neutral-500 dark:bg-neutral-900 dark:text-neutral-100 ${
            errors.name
              ? "border-red-500 dark:border-red-500"
              : "border-neutral-300 dark:border-neutral-700"
          }`}
        />

        {errors.name ? (
          <p
            id="name-error"
            role="alert"
            className="mt-2 text-sm text-red-600 dark:text-red-400"
          >
            {errors.name}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
        >
          {t("email.label")}
        </label>

        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={`mt-2 w-full rounded-md border bg-white px-3 py-2 text-neutral-900 transition-colors outline-none focus:border-neutral-500 dark:bg-neutral-900 dark:text-neutral-100 ${
            errors.email
              ? "border-red-500 dark:border-red-500"
              : "border-neutral-300 dark:border-neutral-700"
          }`}
        />

        {errors.email ? (
          <p
            id="email-error"
            role="alert"
            className="mt-2 text-sm text-red-600 dark:text-red-400"
          >
            {errors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="message"
          className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
        >
          {t("message.label")}
        </label>

        <textarea
          id="message"
          name="message"
          rows={5}
          value={values.message}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={`mt-2 w-full rounded-md border bg-white px-3 py-2 text-neutral-900 transition-colors outline-none focus:border-neutral-500 dark:bg-neutral-900 dark:text-neutral-100 ${
            errors.message
              ? "border-red-500 dark:border-red-500"
              : "border-neutral-300 dark:border-neutral-700"
          }`}
        />

        {errors.message ? (
          <p
            id="message-error"
            role="alert"
            className="mt-2 text-sm text-red-600 dark:text-red-400"
          >
            {errors.message}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={status === "submitting"}
        className="cursor-pointer rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
      >
        {status === "submitting" ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
