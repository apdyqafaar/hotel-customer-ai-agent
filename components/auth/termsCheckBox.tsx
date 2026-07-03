"use client";
import { useState } from "react";
import Link from "next/link";

export function TermsCheckbox() {
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="flex items-center gap-2 mb-5">
      <input
        id="terms"
        type="checkbox"
        required
        checked={accepted}
        onChange={(e) => setAccepted(e.target.checked)}
        className="h-3.5 w-3.5 rounded border-input accent-primary cursor-pointer"
      />
      <label htmlFor="terms" className="text-xs text-muted-foreground cursor-pointer">
        I agree to the{" "}
        <Link href="/terms" className="font-medium text-primary hover:underline">
          Terms
        </Link>
        {" "}and{" "}
        <Link href="/privacy" className="font-medium text-primary hover:underline">
          Privacy
        </Link>
      </label>
    </div>
  );
}