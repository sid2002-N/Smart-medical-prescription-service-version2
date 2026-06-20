import "./globals.css";
import { AuthProvider } from "@/lib/useAuth";

export const metadata = {
  title: "Sanctuary — Connected Care",
  description: "A secure prescription and care coordination platform. Manage your health journey, prescriptions, and care team in one place.",
  keywords: "healthcare, prescription, doctor, pharmacy, patient",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
