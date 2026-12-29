import "@fontsource-variable/dm-sans";
import "./style.css";
export const metadata = {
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
