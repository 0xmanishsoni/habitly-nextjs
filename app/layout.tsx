import ContentSection from "./components/ContentSection";
import theme from "../content/theme.json";
import Controls from "./components/Controls";
import "./layout.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-palette="sage"
      className={theme}
      suppressHydrationWarning
    >
      <head>
        <link rel="stylesheet" href="/design/3ni67letqywz1.css" />
        <link rel="stylesheet" href="/design/03htmu0omnva6.css" />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only">
          Skip to content
        </a>
        <ContentSection file="header.html" />
        {children}
        <ContentSection file="footer.html" />
        <Controls />
      </body>
    </html>
  );
}
