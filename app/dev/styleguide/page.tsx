import { notFound } from "next/navigation";
import { StyleguideView } from "./StyleguideView";

export const dynamic = "force-dynamic";

export default function DevStyleguidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <StyleguideView />;
}
