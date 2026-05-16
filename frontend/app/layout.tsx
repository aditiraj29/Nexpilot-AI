import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "NexPilot AI — Multi-Agent Workspace",
  description: "AI-powered autonomous workspace platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#16161f",
              color: "#f0f0ff",
              border: "1px solid #2a2a3a",
              borderRadius: "10px",
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
