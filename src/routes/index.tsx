import { createFileRoute } from "@tanstack/react-router";
import { Room } from "@/room/Room";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Room />;
}
