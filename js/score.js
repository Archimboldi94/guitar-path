/* 弦号、品位和时值同时驱动谱面、试听和播放光标。 */
(function () {
  const ui = window.GuitarComponents;
  const homeSong = 'ode-to-joy';
  const chords = {
    C: ui.chordData.C,
    D: ui.chordData.D,
    G: ui.chordData.G,
    Em: ui.chordData.Em,
    D7: { frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3] },
    G7: { frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] }
  };
  // 小节顺序内含简化伴奏与自编中文练唱词。附点、八分音符和长音用拍数表示。
  const theme = [
    ['C', 'e e f g', '欢乐之光'],
    ['G7', 'g f e d', '照亮山川'],
    ['C', 'c c d e', '我们迎着'],
    ['G', 'e:1.5 d:.5 d:2', '晨风唱'],
    ['C', 'e e f g', '四海的人'],
    ['G7', 'g f e d', '一起歌唱'],
    ['C', 'c c d e', '握住彼此'],
    ['G7 C', 'd:1.5 c:.5 c:2', '的手吧'],
    ['G C', 'd d e c', '让这歌声'],
    ['G7 C', 'd e:.5 f:.5 e c', '穿过长夜轻'],
    ['G7', 'd e:.5 f:.5 e d', '轻地落在你'],
    ['C G', 'c d lowG:2', '的心上'],
    ['C', 'e e f g', '欢乐之光'],
    ['G7', 'g f e d', '照亮山川'],
    ['C', 'c c d e', '我们并肩'],
    ['G7 C', 'd:1.5 c:.5 c:2', '向前走']
  ];
  const stringNames = ['e', 'B', 'G', 'D', 'A', 'E'];
  const backingHint = '第 1 拍 × 拨低音，第 3 拍 ↓ 向下扫弦。第 2、4 拍继续数拍，让声音自然延续。';
  const melodyHint = '最上面是 1 弦。线上的数字是品位，0 表示空弦。';
  const songs = {
    [homeSong]: {
      title: '欢乐颂', credit: '贝多芬《第九交响曲》主题', key: 'C', tempo: 72,
      focus: '从开头两小节练到完整主题', intro: '想先听曲调，就切到“旋律谱”，再点“播放旋律”。',
      lyricsCredit: '练唱词为本站编配。',
      source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=528',
      sourceLabel: '完整主题参考 · Mutopia《欢乐颂》',
      practice: [
        ['先听旋律', '跟着简谱哼一遍。数字下的一横是半拍，右边的点把一拍延长到一拍半，横线表示多唱一拍。'],
        ['慢练两小节', '切到“旋律谱”，选 48 BPM 和第 1–2 小节，再开循环。1 品用食指，3 品用无名指。'],
        ['给自己伴奏', '回到“伴奏谱”。第一拍拨低音，第三拍向下扫。换和弦的位置看上方指法图。']
      ],
      pitches: { c: [2, 1, 1], d: [2, 3, 2], e: [1, 0, 3], f: [1, 1, 4], g: [1, 3, 5], lowG: [3, 0, 5, -1] },
      bars: theme
    },
    farewell: window.FarewellScore,
    'ordinary-road': window.OrdinaryRoadScore
  };
  const songIds = Object.keys(songs);

  function buildScore(song) {
    if (song.chordLoop) return song.sections.flatMap(section => (section.bars || song.chordLoop).map(harmony => {
      const [first, second = first] = harmony.split(' ');
      const accompaniment = section.strings.map((action, index) => {
        // 同小节的第二个和弦从第 3 拍开始，谱面和试听都采用它的低音弦。
        const beat = index * section.step;
        const chord = beat < 2 ? first : second;
        const bass = 6 - chords[chord].frets.findIndex(fret => fret >= 0);
        return { chord, beat, beats: section.step, strum: action === 'strum', string: typeof action === 'number' ? action : bass };
      });
      return { first, second, notes: accompaniment, accompaniment, section };
    }));
    return song.bars.map(([harmony, melody, lyrics]) => {
      const [first, second = first] = harmony.split(' ');
      let beat = 0;
      const notes = melody.split(' ').map((token, index) => {
        const [pitch, duration = '1'] = token.split(':');
        const [string, fret, degree, octave = 0] = song.pitches[pitch];
        const beats = Number(duration);
        const note = { string, fret, beats, beat, midi: ui.openMidi[string - 1] + fret, degree, octave, lyric: lyrics[index] };
        beat += beats;
        return note;
      });
      // 伴奏始终在第一、第三拍出手，遇到旋律长音也照常扫弦。
      const accompaniment = [{ chord: first, beat: 0, beats: 2, strum: false }, { chord: second, beat: 2, beats: 2, strum: true }];
      return { first, second, notes, accompaniment };
    });
  }
  let dispose = null;
  let stopPlayer = null;

  function musicSheet(score) {
    return `<div class="score-notation" aria-label="欢乐颂六线谱，4/4 拍">
      ${score.slice(0, 2).map(({ notes }, barIndex) => `<div class="score-bar" data-bar="${barIndex}" role="group" aria-label="第 ${barIndex + 1} 小节">
        <div class="score-clef" aria-hidden="true"><b>${barIndex + 1}</b>${stringNames.map(name => `<span>${name}</span>`).join('')}</div>
        ${notes.map(({ string, fret, beat, beats }, noteIndex) => `<button class="score-note" type="button" style="--beats:${beats}" data-note="${barIndex}-${noteIndex}" aria-label="第 ${barIndex + 1} 小节，第 ${beat + 1} 拍，${string} 弦${fret ? ` ${fret} 品` : '空弦'}，试听">
          <span class="score-beat" aria-hidden="true">${beat + 1}</span>
          ${stringNames.map((_, index) => `<span class="score-wire" aria-hidden="true">${index + 1 === string ? `<b>${fret}</b>` : ''}</span>`).join('')}
        </button>`).join('')}
      </div>`).join('')}
    </div>`;
  }

  function chordDiagram(name) {
    const { frets, fingers } = chords[name];
    const strings = frets.map((_, index) => 5 + index * 11);
    return `<button class="score-chord" type="button" data-chord-audio="${name}" aria-label="听 ${name} 和弦">
      <strong>${name}</strong><svg viewBox="0 0 65 54" aria-hidden="true" focusable="false">
        <path d="M5 13H60" stroke="currentColor" stroke-width="2.5"/>
        ${[23, 33, 43, 53].map(y => `<path d="M5 ${y}H60" stroke="currentColor"/>`).join('')}
        ${strings.map((x, i) => `<path d="M${x} 13V53" stroke="currentColor"/>
          ${frets[i] === 0 ? `<circle cx="${x}" cy="6" r="2.8" fill="none" stroke="currentColor"/>` : ''}
          ${frets[i] < 0 ? `<path d="M${x-2.5} 3.5l5 5m0 -5l-5 5" stroke="currentColor"/>` : ''}
          ${frets[i] > 0 ? `<circle cx="${x}" cy="${8 + 10 * frets[i]}" r="4.5" fill="currentColor"/><text x="${x}" y="${10.5 + 10 * frets[i]}" text-anchor="middle">${fingers[i]}</text>` : ''}`.trim()).join('')}
      </svg>
    </button>`;
  }

  function scoreSections(song) {
    let start = 0;
    return song.sections.map(section => {
      const size = (section.bars || song.chordLoop).length;
      const group = { ...section, start, size };
      start += size;
      return group;
    });
  }

  function fullNotation(song, score, sections) {
    function renderBar({ first, second, notes, accompaniment, section }, barIndex) {
      return `<div class="hybrid-bar" data-bar="${barIndex}" role="group" aria-label="第 ${barIndex + 1} 小节">
        <div class="hybrid-chords"><span class="hybrid-bar-number" aria-hidden="true">${barIndex + 1}</span>${chordDiagram(first)}${first !== second ? chordDiagram(second) : ''}</div>
        <div class="hybrid-count" aria-hidden="true">${[1, 2, 3, 4].map(beat => `<span>${beat}</span>`).join('')}</div>
        <div class="hybrid-grid">
          <div class="hybrid-lines" aria-hidden="true">${stringNames.map(name => `<span><i>${name}</i></span>`).join('')}</div>
          ${accompaniment.map(({ chord, strum, beat, string }) => {
            const bass = chords[chord].frets.findIndex(fret => fret >= 0);
            const style = `--column:${2 * beat + 1};--string:${string ?? 6-bass}`;
            return `<span class="hybrid-backing ${strum ? 'is-strum' : ''}" style="${style}" aria-hidden="true">${strum ? '' : '×'}</span>
              ${section && !strum ? `<span class="hybrid-stem" style="${style}" aria-hidden="true"></span>` : ''}`;
          }).join('')}
          ${section?.step === .5 ? [1, 3, 5, 7].map(column => `<span class="hybrid-beam" style="--column:${column}" aria-hidden="true"></span>`).join('') : ''}
          ${notes.map(({ string, fret, beats, beat, degree, octave, lyric }, noteIndex) => song.chordLoop
            ? `<span class="hybrid-note hybrid-chord-beat" style="--column:${beat * 2 + 1};--units:${beats * 2}" data-cursor="${barIndex}-${noteIndex}" aria-hidden="true"><span>${Number.isInteger(beat) ? beat + 1 : '和'}</span></span>`
            : `<button class="hybrid-note" type="button" style="--column:${beat * 2 + 1};--string:${string};--units:${beats * 2}" data-note="${barIndex}-${noteIndex}" aria-label="第 ${barIndex + 1} 小节第 ${beat + 1} 拍，${lyric === '～' ? '延续前字' : lyric}，${beats} 拍，${string} 弦${fret ? ` ${fret} 品` : '空弦'}，试听">
            <span class="hybrid-fret" aria-hidden="true">${fret}</span>
            <span class="hybrid-degree ${octave < 0 ? 'is-low' : octave > 0 ? 'is-high' : ''} ${beats === .5 ? 'is-eighth' : ''}" aria-hidden="true">${degree}${beats === 1.5 ? '<sup>·</sup>' : ''}</span>
            ${Array.from({ length: Math.max(0, Math.floor(beats) - 1) }, (_, i) => `<span class="hybrid-extension" style="--extra-beat:${i + 1}" aria-hidden="true">–</span>`).join('')}
            <span class="hybrid-lyric" aria-hidden="true">${lyric}</span>
          </button>`).join('')}
        </div>
      </div>`;
    }
    const grid = content => `<div class="score-hybrid${song.chordLoop ? ' score-hybrid-chords' : ''}" data-score-mode="backing" aria-label="${song.title}${song.chordLoop ? '，简化伴奏六线谱' : '，吉他六线谱、简谱与歌词'}">${content}</div>`;
    if (!song.chordLoop) return grid(score.map(renderBar).join(''));
    const group = ({ title, hint, start, size }) => `<section class="score-drill" aria-label="${title}">
      <header><div><h3>${title}</h3><p>${hint}</p></div><button class="score-drill-loop" type="button" data-practice-range="${start}:${size}" aria-label="循环 ${title}，第 ${start + 1}–${start + size} 小节">循环这一段</button></header>
      <details class="score-arrangement-bars" data-section-range="${start}:${size}" ${start === 0 ? 'open' : ''}>
        <summary>第 ${start + 1}–${start + size} 小节</summary>
        ${grid(score.slice(start, start + size).map((bar, index) => renderBar(bar, start + index)).join(''))}
      </details>
    </section>`;
    return `${sections.filter(section => !section.drill).map(group).join('')}
      <details class="score-extra-drills"><summary>基础预练 · 拨弦、分解、扫弦</summary>
        ${sections.filter(section => section.drill).map(group).join('')}
      </details>`;
  }

  function sheet(song, score, isLesson) {
    const sections = song.chordLoop ? scoreSections(song) : [];
    const songLength = song.chordLoop ? sections.reduce((count, { drill, size }) => count + (drill ? 0 : size), 0) : score.length;
    const rangeOptions = song.chordLoop
      ? `<option value="0:${songLength}">从前奏到尾声</option>${[false, true].map(drill => `<optgroup label="${drill ? '基础预练' : '曲目段落'}">${sections.filter(section => Boolean(section.drill) === drill).map(({ title, start, size }) => `<option value="${start}:${size}">${title} ${start + 1}–${start + size}</option>`).join('')}</optgroup>`).join('')}`
      : `<option value="all">全曲</option>${Array.from({length: Math.ceil(score.length / 2)}, (_, i) => `<option value="${i * 2}">${i * 2 + 1}–${Math.min(i * 2 + 2, score.length)}</option>`).join('')}`;
    return `<section class="score-sheet ${isLesson ? 'score-sheet-full' : 'score-sheet-sample'}" aria-label="${song.title}琴谱">
      <header class="score-sheet-head">
        <div><h2>${song.title}</h2><p>${song.credit} · ${isLesson ? `${song.chordLoop ? `${song.key} 调指法` : `1=${song.key}`} · ${songLength} 小节` : '入门编配'}</p></div>
        <span class="score-time" aria-label="4/4 拍"><span>4</span><span>4</span></span>
      </header>
      ${isLesson ? `<div class="score-toolbar">
        ${song.chordLoop ? '' : '<div class="score-segments" role="group" aria-label="六线谱模式"><button type="button" data-mode="backing" aria-pressed="true">伴奏谱</button><button type="button" data-mode="melody" aria-pressed="false">旋律谱</button></div>'}
        <button class="score-primary" type="button" data-play>▶ 播放伴奏</button>
        <div class="score-range"><label for="score-speed">速度</label><select id="score-speed" data-tempo><option value="${song.tempo}">${song.tempo} BPM</option><option value="48">48 BPM</option>${song.chordLoop ? '<option value="84">84 BPM</option>' : ''}</select></div>
        <div class="score-range"><label for="score-range">${song.chordLoop ? '段落' : '小节'}</label><select id="score-range" data-range>${rangeOptions}</select></div>
        <button class="score-loop" type="button" data-loop aria-pressed="false"><span aria-hidden="true">↻</span> 循环</button>
      </div>` : ''}
      ${isLesson ? `<p class="hybrid-legend" data-legend>${song.chordLoop ? '看上方和弦图按弦。六线谱的 × 是拨弦，↓ 是下扫。同一小节有两张和弦图，就在第 3 拍换和弦。点击小节标题展开谱面。' : backingHint}</p>${fullNotation(song, score, sections)}` : musicSheet(score)}
      <div class="score-sheet-foot">
        ${song.chordLoop ? '<span>点和弦图试听。这是简化伴奏，不含原唱旋律和歌词。</span>' : isLesson ? `<span>${song.lyricsCredit} 点简谱数字可单听旋律音，点和弦图可试听和弦。</span>` : '<span>前两小节 · 六线谱</span><button class="score-listen" type="button" data-play>▶ 试听</button>'}
      </div>
      <p class="score-audio-status" data-audio-status role="status"></p>
    </section>`;
  }

  function renderHome(song, score) {
    return `<div class="score-wrap score-home">
      <section class="score-cover">
        <div class="score-cover-copy">
          <p class="score-edition-label">零基础吉他练习谱</p>
          <h1>看谱，<br>弹一首。</h1>
          <p class="score-lead">从《欢乐颂》的第一颗音开始。<br>先弹熟一段旋律，再给熟悉的歌伴奏。</p>
          <a class="score-primary" href="#/score/${homeSong}">开始第一首 <span aria-hidden="true">→</span></a>
        </div>
        <div class="score-cover-plate">${sheet(song, score, false)}</div>
      </section>
      <section class="score-index" aria-labelledby="score-index-title">
        <header><h2 id="score-index-title">曲目与练习</h2><p>一首歌，一节课</p></header>
        <ol>${songIds.map((id, index) => `<li class="score-index-open"><a href="#/score/${id}">
          <span class="score-index-number">${String(index + 1).padStart(2, '0')}</span><strong>${songs[id].title}</strong><span class="score-index-focus">${songs[id].focus}</span><span class="score-index-kind">${songs[id].key} 调</span><span class="score-index-status">开始练习</span>
        </a></li>`).join('')}</ol>
        <div class="score-index-footer"><a href="#/course">查看旧版课程</a><a href="#/chords">查和弦指法与试听</a></div>
      </section>
    </div>`;
  }

  function renderLesson(song, score, number) {
    return `<div class="score-wrap score-lesson">
      <header class="score-lesson-intro">
        <div class="score-lesson-meta"><a href="#/home">‹ 返回曲目</a><span>第 ${number} 节</span></div>
        <h1>《${song.title}》${song.chordLoop ? '简化伴奏谱' : '吉他弹唱谱'}</h1>
        <p>${song.intro}</p>
      </header>
      ${sheet(song, score, true)}
      <section class="score-instructions" aria-labelledby="score-practice-title">
        <h2 id="score-practice-title">照着谱练三遍</h2>
        <ol>${song.practice.map(([title, detail]) => `<li><strong>${title}</strong><p>${detail}</p></li>`).join('')}</ol>
        ${song.chordLoop ? `<details><summary>每个和弦从哪根弦开始扫？</summary><p>Em 和 G 从 6 弦扫到 1 弦，C 从 5 弦扫到 1 弦，D 从 4 弦扫到 1 弦。和弦图上方的叉号表示该弦不弹。</p></details>
        <p class="score-source">参考：<a href="${song.harmonySource}" target="_blank" rel="noopener noreferrer">歌曲和弦与弹法</a> · <a href="${song.source}" target="_blank" rel="noopener noreferrer">${song.sourceLabel}</a></p>` : `<details><summary>六线谱上的数字怎么读</summary><p>最上面的线是最细的 1 弦，往下依次到最粗的 6 弦。数字写在哪根线上就拨哪根弦。0 表示空弦，其他数字表示要按的品位。</p></details>
        <p class="score-source"><a href="${song.source}" target="_blank" rel="noopener noreferrer">${song.sourceLabel}</a></p>`}
      </section>
    </div>`;
  }

  function bindPlayer(root, song, score, isLesson, beforeAudio) {
    const listeners = new AbortController();
    const on = (element, name, fn) => element?.addEventListener(name, fn, { signal: listeners.signal });
    const play = root.querySelector('[data-play]');
    const status = root.querySelector('[data-audio-status]');
    const range = root.querySelector('[data-range]');
    const loop = root.querySelector('[data-loop]');
    const keys = [...root.querySelectorAll('[data-note]')];
    const notesByKey = new Map(keys.map(button => [button.dataset.note, button]));
    root.querySelectorAll('[data-cursor]').forEach(cursor => notesByKey.set(cursor.dataset.cursor, cursor));
    const bars = [...root.querySelectorAll('[data-bar]')];
    const tempo = root.querySelector('[data-tempo]');
    const modeKeys = [...root.querySelectorAll('[data-mode]')];
    const notation = root.querySelector('[data-score-mode]');
    let mode = isLesson ? 'backing' : 'melody';
    let bpm = song.tempo;
    let offset = 0;
    let frame = 0;
    let session = 0;
    let run = null;
    let preview = null;
    let activeKey = null;

    function barInRange(index) {
      if (!isLesson) return index < 2;
      if (range.value === 'all') return true;
      const [start, length = 2] = range.value.split(':').map(Number);
      return index >= start && index < start + length;
    }

    function selectedTracks() {
      const melody = [];
      const backing = [];
      let length = 0;
      score.forEach(({ notes, accompaniment }, index) => {
        if (!barInRange(index)) return;
        notes.forEach((note, noteIndex) => melody.push({ ...note, key: `${index}-${noteIndex}`, start: length + note.beat }));
        accompaniment.forEach(note => backing.push({ ...note, start: length + note.beat }));
        length += 4;
      });
      return { melody, backing, length };
    }

    function mark(key) {
      if (key === activeKey) return;
      notesByKey.get(activeKey)?.classList.remove('is-sounding');
      const [previousBar] = activeKey?.split('-') || [];
      activeKey = key;
      const button = notesByKey.get(key);
      button?.classList.add('is-sounding');
      if (!button || !isLesson || !run || previousBar === key.split('-')[0]) return;
      const bar = button.closest('[data-bar]');
      revealSection(bar.closest('[data-section-range]'));
      const { top, bottom } = bar.getBoundingClientRect();
      const toolbarBottom = root.querySelector('.score-toolbar').getBoundingClientRect().bottom;
      if (top < toolbarBottom || bottom > window.innerHeight - 16) {
        window.scrollTo({ top: window.scrollY + top - toolbarBottom - 14, behavior: 'instant' });
      }
    }

    function revealSection(section) {
      if (!section) return;
      const drills = section.closest('.score-extra-drills');
      if (drills) drills.open = true;
      section.open = true;
    }

    function showRange() {
      bars.forEach((bar, index) => bar.classList.toggle('is-outside-range', !barInRange(index)));
      revealSection(root.querySelector(`[data-section-range="${range.value}"]`));
    }

    function playHarmony(chord, strum, delay, duration, output, string) {
      const frets = chords[chord].frets;
      const bass = frets.findIndex(fret => fret >= 0);
      if (!strum) {
        const picked = string === undefined ? bass : 6 - string;
        ui.playPluckedTone(ui.openMidi[5 - picked] + frets[picked], duration, .10, delay, output);
        return;
      }
      frets.forEach((fret, index) => {
        if (fret >= 0) ui.playPluckedTone(ui.openMidi[5 - index] + fret, duration, .049, delay + (index - bass) * .019, output);
      });
    }

    function resetControl() {
      play.textContent = isLesson ? (mode === 'backing' ? '▶ 播放伴奏' : '▶ 播放旋律') : '▶ 试听';
      if (offset) play.textContent = '▶ 继续';
    }

    function stop(keepPosition = false) {
      session += 1;
      cancelAnimationFrame(frame);
      if (run) {
        if (keepPosition) offset = position(run);
        run.output.disconnect();
        run = null;
      }
      if (preview) preview();
      preview = null;
      if (!keepPosition) offset = 0;
      if (!offset) mark(null);
      resetControl();
    }

    function position(track) {
      const beat = Math.max(0, (track.ctx.currentTime - track.zero) / track.secondsPerBeat);
      return loop?.getAttribute('aria-pressed') === 'true' ? beat % track.length : Math.min(track.length, beat);
    }

    function tick() {
      if (!run) return;
      const { ctx, output, events, zero, length, secondsPerBeat } = run;
      const now = ctx.currentTime;
      const repeating = loop?.getAttribute('aria-pressed') === 'true';
      const beat = position(run);
      if (!repeating && beat >= length) {
        stop();
        return;
      }
      // 用音频时钟安排前方少量音符，避免屏幕绘制的时间误差传到节拍上。
      while (repeating || run.next < events.length) {
        const event = events[run.next % events.length];
        const cycle = Math.floor(run.next / events.length);
        const start = zero + (event.start + length * cycle) * secondsPerBeat;
        if (start > now + .12) break;
        if (start >= now - .03) {
          const delay = Math.max(0, start - now);
          if (mode === 'melody') {
            ui.playPluckedTone(event.midi, event.beats * secondsPerBeat * .94, .14, delay, output);
          } else {
            playHarmony(event.chord, event.strum, delay, secondsPerBeat * event.beats * .9, output, event.string);
          }
        }
        run.next += 1;
      }
      const current = now >= run.start ? run.melody.find(event => beat >= event.start && beat < event.start + event.beats) : null;
      mark(current?.key);
      frame = requestAnimationFrame(tick);
    }

    async function openAudio(token) {
      const ctx = ui.getAudioContext();
      if (ctx.state !== 'running') await ctx.resume();
      return token === session ? ctx : null;
    }

    async function start() {
      beforeAudio();
      const resumeAt = offset;
      stop();
      const token = session;
      status.textContent = '';
      play.textContent = 'Ⅱ 暂停';
      try {
        const ctx = await openAudio(token);
        if (!ctx) return;
        const { melody, backing, length } = selectedTracks();
        const events = mode === 'backing' ? backing : melody;
        // 从暂停所在拍重听，避免从半个拨弦声接起。
        const next = Math.max(0, events.findIndex(note => resumeAt < note.start + note.beats));
        const secondsPerBeat = 60 / bpm;
        const output = ctx.createGain();
        output.connect(ctx.destination);
        const firstStart = ctx.currentTime + .04;
        run = { ctx, output, events, melody, length, next, start: firstStart, zero: firstStart - events[next].start * secondsPerBeat, secondsPerBeat };
        tick();
      } catch {
        if (token !== session) return;
        stop();
        status.textContent = '声音没有开始。请再点一次播放，或检查设备音量。';
      }
    }

    on(play, 'click', () => {
      if (run || play.textContent.includes('暂停')) stop(true);
      else start();
    });
    async function audition(playSound) {
      beforeAudio();
      stop();
      const token = session;
      status.textContent = '';
      try {
        const ctx = await openAudio(token);
        if (!ctx) return;
        const output = ctx.createGain();
        output.connect(ctx.destination);
        const timeout = setTimeout(() => { output.disconnect(); preview = null; mark(null); }, 1450);
        preview = () => { clearTimeout(timeout); output.disconnect(); };
        playSound(output);
      } catch {
        if (token === session) status.textContent = '声音没有开始。请再点一次。';
      }
    }

    keys.forEach(button => on(button, 'click', () => audition(output => {
      const [bar, note] = button.dataset.note.split('-').map(Number);
      ui.playPluckedTone(score[bar].notes[note].midi, .55, .14, 0, output);
      mark(button.dataset.note);
    })));
    root.querySelectorAll('[data-chord-audio]').forEach(button => {
      on(button, 'click', () => audition(output => playHarmony(button.dataset.chordAudio, true, 0, 1.05, output)));
    });
    modeKeys.forEach(button => on(button, 'click', () => {
      if (mode === button.dataset.mode) return;
      const playing = Boolean(run);
      stop(true);
      mode = button.dataset.mode;
      notation.dataset.scoreMode = mode;
      modeKeys.forEach(key => key.setAttribute('aria-pressed', key === button));
      root.querySelector('[data-legend]').textContent = mode === 'backing' ? backingHint : melodyHint;
      resetControl();
      if (playing) start();
    }));
    on(tempo, 'change', () => {
      const playing = Boolean(run);
      stop(true);
      bpm = Number(tempo.value);
      if (playing) start();
    });
    on(range, 'change', () => {
      const playing = Boolean(run);
      stop();
      showRange();
      if (playing) start();
    });
    root.querySelectorAll('[data-practice-range]').forEach(button => on(button, 'click', () => {
      stop();
      range.value = button.dataset.practiceRange;
      loop.setAttribute('aria-pressed', 'true');
      showRange();
      start();
    }));
    on(loop, 'click', () => {
      const enabled = loop.getAttribute('aria-pressed') !== 'true';
      const playing = Boolean(run);
      if (playing) stop(true);
      loop.setAttribute('aria-pressed', enabled);
      if (playing) start();
    });
    on(document, 'visibilitychange', () => { if (document.hidden) stop(true); });
    if (song.chordLoop) showRange();
    stopPlayer = () => stop();
    return () => { listeners.abort(); stop(); };
  }

  window.ScoreCourse = {
    hasSong(id) { return Object.hasOwn(songs, id); },
    mount(root, songId, beforeAudio) {
      const isLesson = Boolean(songId);
      const song = songs[songId || homeSong];
      const score = buildScore(song);
      root.innerHTML = isLesson ? renderLesson(song, score, songIds.indexOf(songId) + 1) : renderHome(song, score);
      dispose = bindPlayer(root, song, score, isLesson, beforeAudio);
    },
    stop() { stopPlayer?.(); },
    unmount() { dispose?.(); dispose = null; stopPlayer = null; }
  };
})();
