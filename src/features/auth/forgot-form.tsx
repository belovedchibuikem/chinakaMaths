"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/fields";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/types";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export function ForgotForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [tone, setTone] = useState<"success" | "error">("success");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values: { email: string }) {
    setMessage(null);

    try {
      const response = await apiFetch<{ message: string }>("/api/v1/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setTone("success");
      setMessage(response.message);
    } catch (error) {
      setTone("error");
      setMessage(error instanceof ApiRequestError ? error.message : "The reset email could not be requested.");
    }
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field label="Email address" error={errors.email?.message}>
        <TextInput type="email" autoComplete="email" {...register("email")} />
      </Field>
      {message ? (
        <Alert tone={tone} title="Password reset">
          {message}
        </Alert>
      ) : null}
      <Button type="submit" fullWidth disabled={isSubmitting}>
        {isSubmitting ? "Please wait…" : "Send reset link"}
      </Button>
    </form>
  );
}
