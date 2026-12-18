import type { Metadata } from "next";
import { PageLoader } from "../PageLoader";

export const metadata: Metadata = { title: "Retailer dashboard" };

export default function Dashboard() {
  return <PageLoader page="dashboard" />;
}
