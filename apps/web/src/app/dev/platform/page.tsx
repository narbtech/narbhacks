import { notFound } from "next/navigation";
import BenchClient from "./BenchClient";

// Bare 3D viewer for building and checking one platform at a time.
export default function PlatformBenchPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <BenchClient />;
}
