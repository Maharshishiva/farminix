import type { Metadata } from "next";
import { LEGAL_POLICIES } from "@/lib/farminix/data";
import { PolicyPageView } from "@/components/sites/farminix/PolicyPageView";

const policy = LEGAL_POLICIES[2];

export const metadata: Metadata = {
  title: `${policy.title} — Farminix`,
};

export default function TermsAndConditionsPage() {
  return <PolicyPageView policy={policy} />;
}
