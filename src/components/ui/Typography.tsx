// Reuse Vocs' Markdown typography in other components. Vocs v2 styles Markdown
// elements through a bare `data-v` attribute (e.g. `h2[data-v]`, `code[data-v]`)
import { HTMLAttributes, PropsWithChildren } from 'react'

import { cn } from '../../lib/utils'

type HeadingProps = PropsWithChildren<HTMLAttributes<HTMLHeadingElement>>

export function H1({ className, ...props }: HeadingProps) {
  return <h1 data-v className={className} {...props} />
}

export function H2({ className, ...props }: HeadingProps) {
  return <h2 data-v className={className} {...props} />
}

export function H3({ className, ...props }: HeadingProps) {
  return <h3 data-v className={className} {...props} />
}

export function P({
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLParagraphElement>>) {
  return <p data-v className={className} {...props} />
}

export function A({
  className,
  ...props
}: PropsWithChildren<React.AnchorHTMLAttributes<HTMLAnchorElement>>) {
  return <a data-v data-v-link className={className} {...props} />
}

export function UL({
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLUListElement>>) {
  return <ul data-v className={className} {...props} />
}

export function LI({
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLLIElement>>) {
  return <li data-v className={className} {...props} />
}

export function Code({
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLElement>>) {
  return <code data-v className={className} {...props} />
}

// Code block matching Vocs' markup, with no syntax highlighting and an
// optional title
export function CodeBlock({
  title,
  children,
  className,
}: PropsWithChildren<{
  title?: string
  className?: string
}>) {
  return (
    <div data-v-code-container className={className}>
      {title && (
        <div data-v-code-header>
          <span data-v-code-title>{title}</span>
        </div>
      )}
      <pre
        data-v
        tabIndex={0}
        className={cn(
          'shiki shiki-themes github-light github-dark-dimmed',
          title && 'rounded-t-none border-t-0'
        )}
      >
        <code data-v>
          <span className="line">{children}</span>
        </code>
      </pre>
    </div>
  )
}
