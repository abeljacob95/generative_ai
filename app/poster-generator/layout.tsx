import { ProtectedRoute } from "@/components/ProtectedRoute";

export default function PosterGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
