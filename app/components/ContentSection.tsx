import { readFileSync } from "node:fs";
import type { CSSProperties } from "react";

// Only the build-time page index and shared layout supply these trusted fragments.
export default function ContentSection({
  file,
  style,
}: {
  file: string;
  style?: CSSProperties;
}) {
  const markup = readFileSync("content/" + file, "utf8");
  return <div style={style} dangerouslySetInnerHTML={{ __html: markup }} />;
}
