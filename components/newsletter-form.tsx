"use client";

import * as React from "react";
import { Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { EMAIL_REGEX } from "@/lib/validation";

export function NewsletterForm() {
  const { success, error } = useToast();
  const [email, setEmail] = React.useState("");
  const [invalid, setInvalid] = React.useState(false);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!EMAIL_REGEX.test(email.trim())) {
      setInvalid(true);
      error("Invalid email", "Please enter a valid email address to subscribe.");
      return;
    }
    setInvalid(false);
    setEmail("");
    success("You're on the list!", "Thanks for staying connected with Kindora.");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setInvalid(false);
          }}
          placeholder="Your email address"
          aria-label="Email address"
          aria-invalid={invalid}
          className="input-base h-11 pl-9"
        />
      </div>
      <Button
        type="submit"
        size="lg"
        variant="secondary"
        className="h-11 border border-primary-foreground/20 bg-background px-5 text-foreground hover:bg-background/90"
      >
        <Send className="size-4" aria-hidden="true" />
        Subscribe
      </Button>
    </form>
  );
}
