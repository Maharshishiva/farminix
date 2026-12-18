import type { Metadata } from "next";
import { QueriesView } from "@/components/sites/farminix/QueriesView";

export const metadata: Metadata = {
  title: "Any Queries? — Farminix",
};

export default function QueriesPage() {
  return <QueriesView />;
}
