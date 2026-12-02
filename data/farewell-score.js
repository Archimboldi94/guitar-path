/* 李叔同《送别》常见十六小节唱段。旋律移到 G 调，伴奏为本课的开放和弦编配。 */
window.FarewellScore = {
  title: '送别',
  credit: '李叔同填词 · J. P. 奥德威曲',
  key: 'G',
  tempo: 64,
  focus: '跟着“长亭外”练八分音符和长音',
  intro: '先听“长亭外，古道边”。唱到“外”和“边”时，让音响满两拍。',
  lyricsCredit: '李叔同词，采用“一瓢浊酒尽余欢”的唱词版本。',
  source: 'https://zh.wikisource.org/zh-hans/送别_(歌曲)',
  sourceLabel: '十六小节旋律与唱词参考 · 维基文库《送别》',
  practice: [
    ['听清“亭”', '一个“亭”唱两个半拍。先哼一遍，再照旋律谱弹这两个音。'],
    ['让长音响够', '选 48 BPM，循环第 1–2 小节。回到整首时，“天”和最后的“寒”各持续四拍。'],
    ['跟着唱词伴奏', '切到伴奏谱。第一拍拨低音，第三拍向下扫。练第 3–4 小节，体会从 G 换到 D7。']
  ],
  // 每个音写作“弦号／品位／简谱八度”对应的代号。高音点和低音点由八度字段生成。
  pitches: {
    low7: [4, 4, 7, -1], one: [3, 0, 1], two: [3, 2, 2], three: [2, 0, 3], four: [2, 1, 4],
    five: [2, 3, 5], six: [1, 0, 6], seven: [1, 2, 7], high1: [1, 3, 1, 1]
  },
  // ～表示沿用前一个字，冒号后是该音所占的拍数。
  bars: [
    ['G', 'five three:.5 five:.5 high1:2', '长亭～外'],
    ['C G', 'six high1 five:2', '古道边'],
    ['G', 'five one:.5 two:.5 three two:.5 one:.5', '芳草～碧连～'],
    ['D7', 'two:4', '天'],
    ['G', 'five three:.5 five:.5 high1:1.5 seven:.5', '晚风～拂柳'],
    ['C G', 'six high1 five:2', '笛声残'],
    ['D7', 'five two:.5 three:.5 four:1.5 low7:.5', '夕阳～山外'],
    ['G', 'one:4', '山'],
    ['Em C', 'six high1 high1:2', '天之涯'],
    ['D7 G', 'seven six:.5 seven:.5 high1:2', '地之～角'],
    ['Em G', 'six:.5 seven:.5 high1:.5 six:.5 six:.5 five:.5 three:.5 one:.5', '知～交～半～零～'],
    ['D7', 'two:4', '落'],
    ['G', 'five three:.5 five:.5 high1:1.5 seven:.5', '一瓢～浊酒'],
    ['C G', 'six high1 five:2', '尽余欢'],
    ['D7', 'five two:.5 three:.5 four:1.5 low7:.5', '今宵～别梦'],
    ['G', 'one:4', '寒']
  ]
};
