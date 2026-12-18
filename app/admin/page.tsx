import type { Metadata } from "next";
import { AdminDesk } from "@/components/AdminDesk";

export const metadata: Metadata = {
  title: "Rediger · Årets 2026",
};

export default function AdminPage() {
  return <AdminDesk />;
}
