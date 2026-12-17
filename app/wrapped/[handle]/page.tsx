import { redirect } from "next/navigation";

/** A bare /wrapped/<handle> has no answers in it, so send people to make theirs. */
export default function WrappedHandleOnly() {
  redirect("/your-worth");
}
