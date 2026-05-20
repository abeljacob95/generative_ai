import { ProtectedRoute } from "@/components/ProtectedRoute";

export default function ContentGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
