"use client";

import { RoleBadge } from "@/components/shared/role-badge";
import { getDemoAccounts } from "@/services/auth-service";

interface DemoAccountsProps {
  onPick: (email: string, password: string) => void;
}

/**
 * Demo accounts while the app runs on mock data: a click fills the sign-in form.
 * Removed together with the mock services (phase 4).
 */
export function DemoAccounts({ onPick }: DemoAccountsProps) {
  const accounts = getDemoAccounts();

  return (
    <section
      aria-labelledby="demo-accounts-title"
      className="flex flex-col gap-3 rounded-xl border border-dashed bg-card/60 p-4"
    >
      <div>
        <h2 id="demo-accounts-title" className="text-sm font-medium">
          Demo accounts
        </h2>
        <p className="text-xs text-muted-foreground">
          Password for all: <span className="font-mono">{accounts[0]?.password}</span>
        </p>
      </div>
      <ul className="flex flex-col gap-1">
        {accounts.map((account) => (
          <li key={account.email}>
            <button
              type="button"
              onClick={() => onPick(account.email, account.password)}
              className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="flex min-w-0 flex-col sm:block">
                <span className="font-medium">{account.name}</span>{" "}
                <span className="text-muted-foreground">{account.email}</span>
              </span>
              <RoleBadge role={account.role} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
