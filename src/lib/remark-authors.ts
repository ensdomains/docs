import matter from 'gray-matter'
import type { Paragraph, PhrasingContent, Root } from 'mdast'
import type {} from 'mdast-util-directive'
import { visit } from 'unist-util-visit'

// Remark plugin that renders the `::authors` directive (supported natively in
// Vocs v1, but not in v2) as a "By a, b and c" line, using the page's
// `authors` frontmatter.
export function remarkAuthors() {
  return (tree: Root) => {
    let authors: string[] = []
    visit(tree, 'yaml', (node: { value: string }) => {
      const data = matter(`---\n${node.value}\n---`).data
      if (Array.isArray(data.authors)) authors = data.authors.map(String)
    })

    visit(tree, 'leafDirective', (node, index, parent) => {
      if (node.name !== 'authors' || !parent || index === undefined) return

      const names = authors.flatMap<PhrasingContent>((author, i) => {
        const separator =
          i === 0 ? '' : i === authors.length - 1 ? ' and ' : ', '
        const name = {
          type: 'strong' as const,
          children: [{ type: 'text' as const, value: author }],
        }
        return separator ? [{ type: 'text', value: separator }, name] : [name]
      })

      const paragraph: Paragraph = {
        type: 'paragraph',
        data: { hProperties: { 'data-ens-authors': '' } },
        children: names.length
          ? [{ type: 'text', value: 'By ' }, ...names]
          : [],
      }

      if (names.length) parent.children.splice(index, 1, paragraph)
      else parent.children.splice(index, 1)
      return index
    })
  }
}
