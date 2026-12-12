import ContentSection from "../components/ContentSection";
import pages from "../../data/pages.json";
import { notFound } from "next/navigation";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(pages).map((key) => ({
    slug: key === "home" ? [] : key.split("__"),
  }));
}
type RouteProps = { params: Promise<{ slug?: string[] }> };
const routes: Record<string, { title: string; files: string[] }> = pages;
async function lookup(params: RouteProps["params"]) {
  const { slug } = await params;
  const key = slug?.join("__") || "home";
  if (!Object.hasOwn(routes, key)) notFound();
  return routes[key];
}
export async function generateMetadata({ params }: RouteProps) {
  const page = await lookup(params);
  return { title: page.title };
}
export default async function Page({ params }: RouteProps) {
  const page = await lookup(params);
  return (
    <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
      {page.files.map((file) => (
        <ContentSection
          style={{ display: "contents" }}
          key={file}
          file={file}
        />
      ))}
    </main>
  );
}
