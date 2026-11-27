"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function LoginRequired() {
  const router = useRouter();

  useEffect(() => {
    function sendToLogin() {
      router.replace("/auth/login");
    }

    window.addEventListener("chinka:login-required", sendToLogin);
    return () => window.removeEventListener("chinka:login-required", sendToLogin);
  }, [router]);

  return null;
}
