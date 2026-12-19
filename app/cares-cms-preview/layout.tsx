import "./preview.css";
export const metadata = {
  title: "Cares CMS preview | MASCA",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU">
      <body>{children}</body>
    </html>
  );
}
