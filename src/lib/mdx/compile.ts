import 'server-only';
import { evaluate } from '@mdx-js/mdx';
import type { ComponentType } from 'react';
import * as runtime from 'react/jsx-runtime';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';
import { ALLOWED_MDX_COMPONENT_NAMES, assertSafeMdxSource } from './security.core';

type MdxComponentMap = Record<string, ComponentType<Record<string, unknown>>>;

export interface ExtractedHeading {
  id: string;
  text: string;
}

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function getPlainText(node: HastNode): string {
  if (node.type === 'text' && typeof node.value === 'string') {
    return node.value;
  }
  if (!Array.isArray(node.children)) return '';
  return node.children.map(getPlainText).join('');
}

function createHeadingCollectorPlugin(headings: ExtractedHeading[]) {
  return function collectHeadings() {
    return (tree: HastNode) => {
      visit(tree, 'element', (rawNode: unknown) => {
        const node = rawNode as HastNode;
        if (node.tagName !== 'h2') return;
        const id = typeof node.properties?.id === 'string' ? node.properties.id : '';
        const text = getPlainText(node).trim();
        if (id && text) {
          headings.push({ id, text });
          // Enable focus target for accessible TOC fragment navigation.
          node.properties = { ...node.properties, tabIndex: -1 };
        }
      });
    };
  };
}

export async function compileQuestionMdxWithToc(
  source: string,
  components: MdxComponentMap,
  preOverride?: ComponentType<Record<string, unknown>>,
): Promise<{ Component: ComponentType; headings: ExtractedHeading[] }> {
  assertSafeMdxSource(source);

  for (const key of Object.keys(components)) {
    if (!ALLOWED_MDX_COMPONENT_NAMES.has(key)) {
      throw new Error(`Attempted to register disallowed MDX component "${key}".`);
    }
  }

  const headings: ExtractedHeading[] = [];

  const { default: MdxContent } = await evaluate(source, {
    ...runtime,
    development: false,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      createHeadingCollectorPlugin(headings),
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

  const mergedComponents = preOverride ? { ...components, pre: preOverride } : components;

  function RenderedMdx() {
    return MdxContent({ components: mergedComponents });
  }

  return { Component: RenderedMdx, headings };
}

export async function compileQuestionMdx(source: string, components: MdxComponentMap) {
  const { Component } = await compileQuestionMdxWithToc(source, components);
  return Component;
}
