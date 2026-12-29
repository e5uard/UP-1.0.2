import { createFileRoute } from "@tanstack/react-router";
import { Up } from "@/up/Up";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Up />;
}
