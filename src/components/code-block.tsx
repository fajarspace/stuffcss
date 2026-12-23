import { highlight } from "@/lib/highlight";
import { CopyButton } from "./copy-button";

type Props = { code: string; lang: string; title?: string; bare?: boolean };

export async function CodeBlock({ code, lang, title, bare = false }: Props) {
  const source = code.replace(/\n+$/, "");
  const html = await highlight(source, lang);

  return (
    <div className={bare ? "code code-bare" : "code"}>
      <div className="code-bar">
        <span>{title ?? lang}</span>
        <CopyButton text={source} />
      </div>
      <div className="code-body" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
