import type { Segment } from "@/lib/markdown";
import { CodeBlock } from "./code-block";
import { Preview } from "./preview";

type Props = { segments: Segment[]; stylesheet: string; title: string };

export function Markdown({ segments, stylesheet, title }: Props) {
  return (
    <div className="md">
      {segments.map((segment, index) => {
        if (segment.kind === "html") {
          return <div key={index} dangerouslySetInnerHTML={{ __html: segment.html }} />;
        }
        if (segment.kind === "code") {
          return <CodeBlock key={index} code={segment.code} lang={segment.lang} />;
        }
        return (
          <Preview
            key={index}
            html={segment.code}
            stylesheet={stylesheet}
            title={`${title} example ${index + 1}`}
            minHeight={segment.height}
          >
            <CodeBlock code={segment.code} lang={segment.lang} bare />
          </Preview>
        );
      })}
    </div>
  );
}
