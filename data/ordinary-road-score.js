/* 全曲练习编配。每行的和弦对各占一小节，两个和弦在第 3 拍换手。 */
(function () {
  const cycle = ['Em C', 'G D'];
  const finger = { step: .5, strings: ['bass', 3, 2, 3, 'bass', 3, 2, 3] };
  const strum = { step: 1, strings: ['bass', 'strum', 'bass', 'strum'] };
  const quarter = { step: 1, strings: ['bass', 3, 'bass', 3] };
  const repeat = (pattern, times) => Array.from({ length: times }, () => pattern).flat();
  const chorus = [...repeat(cycle, 3), 'Em C', 'G'];

  window.OrdinaryRoadScore = {
    title: '平凡之路', credit: '朴树 · 全曲简化伴奏', key: 'G', tempo: 60,
    focus: '整首跟弹，主歌分解、副歌扫弦',
    intro: '照着和弦图和六线谱，从前奏练到尾声。本站版本简化了伴奏与段落长度。想跟原唱合调，吉他保持标准调弦，变调夹夹第 2 品。',
    source: 'https://www.jitapai.com/202246495.html',
    sourceLabel: '山山吉他编配的完整六线谱',
    harmonySource: 'https://www.yinban.com/tabs/sing/1167.html',
    practice: [
      ['先练主歌', '选 48 BPM，点「主歌一」旁的循环。每拍两次拨弦，遇到同一小节有两张和弦图，在第 3 拍换和弦。'],
      ['接到副歌', '主歌用分解，副歌改用「拨低音、下扫、拨低音、下扫」。两种弹法的四拍一样长。'],
      ['从头弹到尾', '选择「从前奏到尾声」，关闭循环。谱面会跟着当前小节走。这一版使用固定的练习小节数，跟原录音时以歌声换段。']
    ],
    chordLoop: ['Em', 'C', 'G', 'D'],
    sections: [
      { title: '前奏', hint: '拨低音后接 3、2、3 弦。', ...finger, bars: repeat(cycle, 4) },
      { title: '主歌一', hint: '沿用前奏的指法。先把声音放轻。', ...finger, bars: repeat(cycle, 8) },
      { title: '副歌一', hint: '第 2、4 拍下扫，最后一个小节留在 G。', ...strum, bars: chorus },
      { title: '间奏一', hint: '回到逐根拨弦。', ...finger, bars: repeat(cycle, 2) },
      { title: '主歌二', hint: '在每小节第 1、3 拍找到新的低音。', ...finger, bars: repeat(cycle, 4) },
      { title: '副歌二', hint: '扫弦加一点力度，速度保持不变。', ...strum, bars: chorus },
      { title: '间奏二', hint: '收回扫弦的力度，准备进桥段。', ...finger, bars: repeat(cycle, 2) },
      { title: '桥段', hint: '每拍只拨一根弦。', ...quarter, bars: repeat(cycle, 4) },
      { title: '末段副歌', hint: '三轮副歌，轮与轮之间接着数拍。', ...strum, bars: repeat(chorus, 3) },
      { title: '尾声', hint: '回到分解和弦，最后停在 G。', ...finger, bars: [...repeat(cycle, 5), 'Em C', 'G'] },
      { title: '四拍拨弦预练', hint: '每拍拨一根弦，先找低音。', drill: true, step: 1, strings: ['bass', 3, 2, 3] },
      { title: '八分分解预练', hint: '每拍拨两根弦，带横梁的两下落在同一拍。', drill: true, step: .5, strings: ['bass', 3, 2, 3, 1, 3, 2, 3] },
      { title: '低音加下扫预练', hint: '先拨低音，再从标出的低音弦扫到 1 弦。', drill: true, ...strum }
    ]
  };
})();
