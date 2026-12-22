import 'server-only';
import { evaluate } from '@mdx-js/mdx';
import type { ComponentType } from 'react';
import * as runtime from 'react/jsx-runtime';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { ALLOWED_MDX_COMPONENT_NAMES, assertSafeMdxSource } from './security.core';

type MdxComponentMap = Record<string, ComponentType<Record<string, unknown>>>;

export async function compileQuestionMdx(source: string, components: MdxComponentMap) {
  assertSafeMdxSource(source);

  for (const key of Object.keys(components)) {
    if (!ALLOWED_MDX_COMPONENT_NAMES.has(key)) {
      throw new Error(`Attempted to register disallowed MDX component "${key}".`);
    }
  }

  const { default: MdxContent } = await evaluate(source, {
    ...runtime,
    development: false,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'append',
          properties: {
            className: ['heading-anchor'],
            ariaLabel: 'Link to section',
          },
          content: {
            type: 'text',
            value: '#',
          },
        },
      ],
      [
        rehypePrettyCode,
        {
          theme: {
            dark: 'github-dark-default',
            light: 'github-light-default',
          },
          keepBackground: false,
          defaultLang: 'plaintext',
        },
      ],
    ],
  });

  return function RenderedMdx() {
    return MdxContent({ components });
  };
}
