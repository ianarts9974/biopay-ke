import { SignupClient } from "@/components/SignupClient";

export const dynamic = "force-dynamic";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string }>;
}) {
  const params = await searchParams;
  const initialStep = params.step === "shop" ? 2 : 1;

  return <SignupClient initialStep={initialStep} />;
}
