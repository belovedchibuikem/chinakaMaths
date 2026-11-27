"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/fields";
import { apiFetch } from "@/lib/api/client";
import { homeFor, rememberReturn, type Account } from "@/lib/api/auth";
import { ApiRequestError } from "@/lib/api/types";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type FormValues = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setNotice(null);

    try {
      const account = await apiFetch<Account>("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify(values),
      });
      rememberReturn();
      router.push(homeFor(account));
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setNotice(error.message);
        for (const [field, messages] of Object.entries(error.fieldErrors ?? {})) {
          if (field in values) {
            setError(field as keyof FormValues, { message: messages[0] });
          }
        }
        return;
      }

      setNotice("Sign-in could not be completed.");
    }
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field label="Email address" error={errors.email?.message}>
        <TextInput type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field label="Password" error={errors.password?.message}>
        <TextInput type="password" autoComplete="current-password" {...register("password")} />
      </Field>
      {notice ? (
        <Alert tone="error" title="Sign in">
          {notice}
        </Alert>
      ) : null}
      <Button type="submit" fullWidth disabled={isSubmitting}>
        {isSubmitting ? "Please wait…" : "Sign In →"}
      </Button>
    </form>
  );
}
