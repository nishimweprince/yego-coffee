import { AccountNav, SignOutButton } from "@/components/account/account-nav";
import { readIdentity } from "@/lib/customer/session";

/**
 * The shell for the signed-in account area (plan.md §11, §64).
 *
 * A Server Component. §64 warns against desktop-dashboard conventions
 * on mobile, so this is a page with a tab bar above it rather than a
 * sidebar squeezed onto a phone.
 *
 * The top line says whose account this is and holds Sign out, so the
 * tab bar keeps the full width for tabs. The email comes from the id
 * token (no API call); when there is none, the line just says nothing.
 */
export default async function SignedInLayout({
  children,
}: LayoutProps<"/account">) {
  const identity = await readIdentity();

  return (
    <main className="px-page-x py-section-sm">
      <div className="mx-auto max-w-page">
        <div className="flex flex-wrap items-center justify-between gap-x-stack-md gap-y-stack-xs pb-stack-sm">
          <p className="min-w-0 truncate text-body-s text-muted-foreground">
            {identity ? (
              <>
                Signed in as{" "}
                <span className="text-foreground">{identity.email}</span>
              </>
            ) : (
              "Your account"
            )}
          </p>
          <SignOutButton />
        </div>
        <AccountNav />
        <div className="mt-section-sm">{children}</div>
      </div>
    </main>
  );
}
