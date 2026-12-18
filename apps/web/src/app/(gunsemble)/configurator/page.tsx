import type { Metadata } from "next";
import { PageLoader } from "../PageLoader";

export const metadata: Metadata = { title: "Configurator" };

export default function Configurator() {
  return <PageLoader page="configurator" />;
}
