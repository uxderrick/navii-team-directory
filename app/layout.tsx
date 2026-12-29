import "@fontsource-variable/dm-sans";
import "./style.css";
export const metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://navii-team-directory.vercel.app",
  ),
  title: "People · Navii Team Directory",
  description: "Find teammates and manage your profile.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
