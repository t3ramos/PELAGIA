const roman = ['I', 'II', 'III'],
  acts = ['Im Sonnenlicht', 'Im Zwielicht', 'In der Tiefe'];
function actName(i) {
  return 'Akt ' + roman[Math.floor(i / 12)];
}
function reefStyle(r) {
  return (
    '--picture:var(--reef-' + (Math.floor(r / 3) + 1) + ');--position:' + ['.2%', '50%', '99.8%'][r % 3]
  );
}
function markHabitat(i) {
  const board = $('board');
  board.classList.toggle('scenic', i >= 0);
  if (i >= 0) {
    const r = Math.floor(i / 4);
    board.style.setProperty('--picture', 'var(--reef-' + (Math.floor(r / 3) + 1) + ')');
    board.style.setProperty('--position', ['.2%', '50%', '99.8%'][r % 3]);
  }
}
function sail(i) {
  enter(i);
  const r = Math.floor(i / 4);
  if (!logbook.seen.includes(r)) {
    logbook.seen.push(r);
    saveLog();
    reefPage(r, 'intro');
  }
}
function reefPage(r, from = 'play') {
  const reef = reefs[r],
    a = Math.floor(r / 3),
    done = logbook.quiz.includes(r);
  const start = from === 'intro',
    book = from === 'catalog';
  const quizHTML = done
    ? '<span class="complete">✓ Wissensfrage gelöst</span>'
    : '<button id="quiz" class="sub">Wissensfrage</button>';
  const links = reef.sources
    .map(
      ([label, url]) =>
        `<a href="${url}" rel="noopener noreferrer" target="_blank" referrerpolicy="no-referrer">${label} ›</a>`
    )
    .join(' · ');
  show(
    `<div class="panorama" style="${reefStyle(r)}">
   <small>Akt ${roman[a]} · ${acts[a]}</small>
   <h3>${reef.name}</h3>
   <span>${reef.place}</span>
  </div>
  <div class="read">
   <div class="tagline"><small>Station ${formatCount(r + 1)} / 09</small><span>${reef.fact}</span></div>
   ${reef.story.map((text) => '<p>' + text + '</p>').join('')}
   <div class="sources">Zum Weiterlesen &nbsp; ${links}</div>
   <div id="question" hidden></div>
   <div class="row btns">${quizHTML}<button data-focus class="primary" id="toWater">${book ? 'Zum Archiv' : start ? 'Los geht’s' : 'Zurück'} ${arrow}</button></div>
  </div>`,
    'reef'
  );
  $('toWater').onclick = () => (book ? catalog(a) : modal.close());
  if (!done)
    $('quiz').onclick = () => {
      const question = $('question');
      $('quiz').hidden = true;
      question.hidden = false;
      question.innerHTML = `<h4>${reef.question}</h4>${reef.answers.map((text, i) => `<button class="answer" data-answer="${i}">${text}</button>`).join('')}<div role="status" id="feedback"></div>`;
      question.querySelectorAll('button').forEach(
        (b, i) =>
          (b.onclick = () => {
            if (i !== reef.correct) {
              b.disabled = true;
              $('feedback').textContent = 'Noch ein Versuch. Der Text oben hilft dir.';
              return;
            }
            const before = unlockedIds();
            logbook.quiz.push(r);
            saveLog();
            const rewards = newUnlocks(before);
            b.classList.add('correct');
            question.querySelectorAll('button').forEach((item) => {
              item.disabled = true;
            });
            $('feedback').textContent =
              'Richtig! ' +
              logbook.quiz.length +
              ' / ' +
              reefs.length +
              ' gelöst.' +
              (rewards.length ? ' Freigeschaltet · ' + rewards.map(rewardName).join(' · ') : '');
            $('toWater').focus({ preventScroll: true });
            modal.scrollTop = modal.scrollHeight;
            question.parentElement.scrollTop = question.parentElement.scrollHeight;
            note(5);
          })
      );
      modal.scrollTop = modal.scrollHeight;
      question.parentElement.scrollTop = question.parentElement.scrollHeight;
    };
}
function miniMap(canvas, d) {
  const c = canvas.getContext('2d');
  c.scale(canvas.width / W, canvas.height / H);
  for (let [x, y, r] of d.rocks) {
    dot(c, x, y, r, '#020514');
    c.lineWidth = 6;
    c.strokeStyle = '#c9618fba';
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.stroke();
  }
  d.nodes.forEach(([x, y, type = 1], i) => {
    const col = i ? colors[type] : colors[0];
    dot(c, x, y, i ? 46 : 62, ink(col, 0.16));
    dot(c, x, y, i ? 24 : 36, ink(col, 0.97));
    if (!i) {
      c.strokeStyle = '#ffdea2';
      c.lineWidth = 7;
      c.beginPath();
      c.arc(x, y, 54, 0, TAU);
      c.stroke();
    }
  });
}
function actProgress(n) {
  return dives.slice(n * 12, n * 12 + 12).filter((_, i) => best[n * 12 + i]).length;
}
function catalog(act = Math.floor(max(0, index) / 12)) {
  const first = act * 12;
  const tabs = acts
    .map(
      (word, i) =>
        `<button aria-pressed="${act === i}" data-act="${i}"><small>Akt ${roman[i]} · ${actProgress(i)}/12</small><span>${word}</span></button>`
    )
    .join('');
  let html = `<small>Archiv · ${Object.keys(best).length} / ${dives.length} gelöst</small>
  <h3>Tauchgänge</h3><div class="chapters">${tabs}</div>
  <div id="diveList">`;
  for (let r = act * 3; r < act * 3 + 3; r++) {
    const reef = reefs[r];
    html += `<div class="catalogHead"><b>${reef.name}</b><button data-reef="${r}" class="pageLink">${logbook.quiz.includes(r) ? '✓ ' : ''}Riffwissen ›</button></div><div class="maps">`;
    for (let i = r * 4; i < r * 4 + 4; i++) {
      const m = bestGrade(i),
        f = fastest(i),
        d = dives[i];
      html += `<button data-id="${i}" class="map${i === index ? ' here' : ''}">
    <div class="mapArt" style="${reefStyle(r)}"><canvas width="270" height="142" aria-hidden="true"></canvas>
    <small>${formatCount((i % 12) + 1)}</small>${m ? badge(m) : best[i] ? '<span class="doneMark">✓</span>' : ''}</div>
    <span>${d.name}</span><em data-grade="${m}">${f ? medalNames[m] + ' · ' + timeText(f.cs) : best[i] ? 'Gelöst · ' + best[i].len : 'Offen'}</em></button>`;
    }
    html += '</div>';
  }
  html += `</div><div class="row toolsRow"><button class="sub" id="reef">＋ Eigenes Riff</button><button class="sub" id="load">Riff laden</button><button class="sub" id="allScores">Bestzeiten</button></div>`;
  show(html, 'archive');
  article.querySelectorAll('[data-id]').forEach((b) => {
    const i = +b.dataset.id;
    miniMap(b.querySelector('canvas'), dives[i]);
    b.onclick = () => sail(i);
  });
  article.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => catalog(+b.dataset.act)));
  article
    .querySelectorAll('[data-reef]')
    .forEach((b) => (b.onclick = () => reefPage(+b.dataset.reef, 'catalog')));
  $('reef').onclick = studio;
  $('load').onclick = () => share(true);
  $('allScores').onclick = () =>
    rankings(act === Math.floor(index / 12) ? index : first, () => catalog(act));
}
function nextDive() {
  if (index < 0) {
    modal.close();
    prepare(true);
    toolsUI();
    return;
  }
  if (index + 1 < dives.length) {
    sail(index + 1);
    return;
  }
  const totals = medalTotals(),
    n = Object.keys(best).length;
  const summary =
    n === dives.length
      ? 'Du hast alle ' + n + ' Tauchgänge geschafft.'
      : n +
        ' von ' +
        dives.length +
        ' Tauchgängen geschafft. Im Archiv warten noch ' +
        (dives.length - n) +
        '.';
  show(
    `<small>Akt III · Marianengraben</small><h3>Wieder an der Oberfläche</h3>
  <p>${summary} Setze deine kürzesten Lösungen gemeinsam im Urmeer aus. Welche Linie überlebt die erste Flut?</p>
  ${tallyHTML(totals)}<div class="row"><button class="primary" id="release" data-focus>Alle freilassen</button><button class="sub" id="again">Tauchgänge</button></div>`,
    'summary'
  );
  $('again').onclick = () => catalog(0);
  $('release').onclick = releaseArchive;
}
