import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../config/site';
import { COLLECTIONS } from '../config/collections';
import { postsFor } from '../lib/collections';
import { notDraft, byDateDesc } from '../lib/content';

/**
 * llms.txt：给 AI 引擎的站点目录（llmstxt.org 规范）。
 * 构建时按当前内容生成，新文章/合集自动进入，不用手工维护。
 */
export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', notDraft)).sort(byDateDesc);

  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `- 作者：Jerry（${SITE.github}）`,
    `- 造物间（全部作品可在线玩）：${SITE.works}`,
    `- 文章索引：${SITE.url}/blog/`,
    '',
    '## 文章',
    '',
  ];

  for (const post of posts) {
    lines.push(`- [${post.data.title}](${SITE.url}/blog/${post.id}/): ${post.data.summary}`);
  }

  lines.push('', '## 合集', '');
  for (const def of COLLECTIONS) {
    const members = postsFor(def, posts);
    if (members.length === 0) continue;
    lines.push(
      `- [${def.title}](${SITE.url}/blog/collection/${def.slug}/): ${def.summary}（${members.length} 篇）`,
    );
  }

  lines.push('');
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
