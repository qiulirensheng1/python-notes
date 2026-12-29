'use strict';

// Keep the original numbered Markdown headings as the single source for both indexes.
const heading = /^## (\d{2,})\. (.+)$/gm;

hexo.extend.filter.register('before_post_render', page => {
  if (!page.java_topic) return page;

  const links = [];
  const body = page.content.replace(heading, (_, number, question) => {
    if (Number(number) !== links.length + 1) {
      throw new Error(page.source + ' 题号不连续，当前题号 ' + number);
    }
    const id = '#q' + number;
    links.push('- [' + number + '. ' + question + '](' + id + ')');
    // With anchorAlias the first link also sets the ID of the h2.
    return '## [' + number + '.](' + id + ') ' + question;
  });
  if (!links.length) throw new Error(page.source + ' 未找到题目');

  page.content = [
    '<link rel="stylesheet" href="../notes.css">',
    '[← Java 总目录](../)　·　[从第 1 题开始](#q01)',
    '<details id="questions" open><summary>题目目录（' + links.length + ' 题）</summary>',
    links.join('\n'),
    '</details>',
    body,
    '<a class="java-back" href="#questions">↑ 题目目录</a>'
  ].join('\n\n');
  return page;
});

hexo.extend.generator.register('java-questions', ({ pages }) => {
  const chapters = pages.toArray().filter(page => page.java_topic)
    .sort((a, b) => a.java_topic - b.java_topic);
  const index = chapters.map(page => ({
    title: page.title.split(' · ').pop(),
    path: page.path.replace(/^java-basics\//, '').replace(/index\.html$/, ''),
    questions: Array.from(page.raw.matchAll(heading), ([, number, text]) =>
      [number, text.replace(/`/g, '')])
  }));
  return { path: 'java-basics/questions.json', data: JSON.stringify(index) };
});
