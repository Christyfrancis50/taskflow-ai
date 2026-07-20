import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "TaskFlow AI",
  description: "AI Task Manager",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-950">
        <Toaster position="top-right" />
        {children}
      </body>
    </html>
  );
}