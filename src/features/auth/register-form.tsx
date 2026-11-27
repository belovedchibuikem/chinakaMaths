"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/fields";
import { homeFor, rememberReturn, type Account } from "@/lib/api/auth";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

const schema = z
  .object({
    name: z.string().trim().min(2, "Enter the name you want on the account."),
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(8, "Use at least 8 characters."),
    password_confirmation: z.string(),
  })
  .refine((values) => values.password === values.password_confirmation, {
    message: "The passwords do not match.",
    path: ["password_confirmation"],
  });

type FormValues = z.infer<typeof schema>;

export function RegisterForm({
  role,
  submitLabel,
}: {
  role: "learner" | "parent" | "teacher";
  submitLabel: string;
}) {
  const router = useRouter();
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setNotice(null);

    try {
      const account = await apiFetch<Account>("/api/v1/auth/register", {
        method: "POST",
        body: JSON.stringify({ ...values, role }),
      });
      rememberReturn();
      router.push(homeFor(account));
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setNotice({ tone: "error", message: error.message });
        for (const [field, messages] of Object.entries(error.fieldErrors ?? {})) {
          if (field in values) {
            setError(field as keyof FormValues, { message: messages[0] });
          }
        }
        return;
      }

      setNotice({ tone: "error", message: "The account could not be created." });
    }
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field label="Your name" error={errors.name?.message}>
        <TextInput autoComplete="name" {...register("name")} />
      </Field>
      <Field label="Email address" error={errors.email?.message}>
        <TextInput type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field label="Password" error={errors.password?.message}>
        <TextInput type="password" autoComplete="new-password" {...register("password")} />
      </Field>
      <Field label="Confirm password" error={errors.password_confirmation?.message}>
        <TextInput type="password" autoComplete="new-password" {...register("password_confirmation")} />
      </Field>
      {notice ? (
        <Alert tone={notice.tone} title="Account">
          {notice.message}
        </Alert>
      ) : null}
      <Button type="submit" fullWidth disabled={isSubmitting}>
        {isSubmitting ? "Please wait…" : submitLabel}
      </Button>
    </form>
  );
}
