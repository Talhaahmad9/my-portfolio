// For addresses no route matches. Only the root layout wraps this, so add the public one here.
import PublicLayout from "@/app/(public)/layout";
import NotFoundContent from "@/components/shared/not-found";

export { notFoundMetadata as metadata } from "@/components/shared/not-found";

export default function NotFound() {
  return (
    <PublicLayout>
      <NotFoundContent />
    </PublicLayout>
  );
}
