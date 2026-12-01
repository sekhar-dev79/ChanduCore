import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useState } from 'react'
import { Copy } from 'lucide-react'
export const headingId = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
export function articleHeadings(markdown: string) {
  return Array.from(
    markdown.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '').matchAll(/^##\s+(.+)/gm),
    (m) => m[1],
  )
}
function Snippet({ text }: { text: string }) {
  const [copy, setCopy] = useState('Copy')
  return (
    <div className="code">
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text)
            setCopy('Copied')
          } catch {
            setCopy('Select code to copy')
          }
        }}
      >
        <Copy size={14} />
        {copy}
      </button>
      <pre>
        <code>
          {text
            .split(
              /(\b(?:const|let|function|return|import|export|class|if|else|true|false|await|async|interface|type)\b)/g,
            )
            .map((part, i) => (
              <span className={i % 2 ? 'keyword' : ''} key={i}>
                {part}
              </span>
            ))}
        </code>
      </pre>
    </div>
  )
}
export default function ArticleBody({ markdown }: { markdown: string }) {
  const headings = articleHeadings(markdown)
  let nextHeading = 0
  return (
    <>
      {headings.length > 0 && (
        <nav aria-label="Table of contents">
          {headings.map((h, i) => (
            <a key={i} href={'#' + headingId(h) + '-' + i}>
              {h}
            </a>
          ))}
        </nav>
      )}
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => {
            const index = nextHeading++
            return <h2 id={headingId(headings[index] ?? 'section') + '-' + index}>{children}</h2>
          },
          pre: ({ node }) => {
            const code = node?.children[0]
            const text =
              code?.type === 'element'
                ? code.children
                    .filter((n) => n.type === 'text')
                    .map((n) => n.value)
                    .join('')
                : ''
            return <Snippet text={text.replace(/\n$/, '')} />
          },
        }}
      >
        {markdown}
      </Markdown>
    </>
  )
}
