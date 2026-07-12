import "./globals.css";

export const metadata = {
  title: "GrowEasy CRM - AI-Powered CSV Importer",
  description: "Upload and map any lead CSV format intelligently using advanced AI models.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body>{children}</body>
    </html>
  );
}
