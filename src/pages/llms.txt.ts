/**
 * llms.txt：给 AI 爬虫的站点导读（llmstxt.org 约定）。
 * 用 endpoint 动态生成，文章清单随内容自动同步，不用手工维护。
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../config/site';
import { COLLECTIONS } from '../config/collections';
import { postsFor } from '../lib/collections';
import { notDraft, byDateDesc } from '../lib/content';

// 一句话摘要：取首个句号前的内容，超长截断
const oneLine = (text: string, max = 110): string => {
  const first = text.split(/[。！？]/)[0];
  return first.length > max ? `${first.slice(0, max)}…` : first;
};

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', notDraft)).sort(byDateDesc);
  const used = new Set<string>();
  const lines: string[] = ['# ' + SITE.name, '', '> ' + SITE.description, ''];

  for (const def of COLLECTIONS) {
    const members = postsFor(def, posts);
    if (members.length === 0) continue;
    lines.push(`## ${def.title}`, '');
    for (const p of members) {
      used.add(p.id);
      lines.push(
        `- [${p.data.title}](${SITE.url}/blog/${p.id}/): ${oneLine(p.data.seoDescription ?? p.data.summary)}`,
      );
    }
    lines.push('');
  }

  const rest = posts.filter((p) => !used.has(p.id));
  if (rest.length > 0) {
    lines.push('## 其他文章', '');
    for (const p of rest) {
      lines.push(
        `- [${p.data.title}](${SITE.url}/blog/${p.id}/): ${oneLine(p.data.seoDescription ?? p.data.summary)}`,
      );
    }
    lines.push('');
  }

  lines.push(
    '## 页面',
    '',
    `- [全部文章](${SITE.url}/blog/): 文章列表，支持按合集与标签浏览。`,
    `- [造物档案](${SITE.url}/projects/): 每件造物的来历与说明。`,
    `- [关于 Jerry](${SITE.url}/about/): 作者与这个站。`,
    `- [GitHub](${SITE.github}): 开源仓库。`,
    `- [One Mac · 造物间](https://onemac.fun/works/): 全部作品都在这里，打开即玩。`,
    '',
  );

  return new Response(lines.join('\n'), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
};
