import Link from "next/link";

interface AuthFooterLinkProps {
  text: string;
  href: string;
  label: string;
}

/** "Already have an account? Sign in" under an auth form. */
export function AuthFooterLink({ text, href, label }: AuthFooterLinkProps) {
  return (
    <p className="text-center text-sm text-muted-foreground">
      {text}{" "}
      <Link href={href} className="font-medium text-primary underline-offset-4 hover:underline">
        {label}
      </Link>
    </p>
  );
}
