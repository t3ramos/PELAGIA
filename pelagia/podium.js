function badge(m) {
  const name = medalNames[m];
  return `<svg viewBox="0 0 84 94" class="badge" data-grade="${m}" role="img" aria-label="${name}">
  <path d="M25 51L14 88L29 81L37 92L46 58M59 51L70 88L55 81L47 92L38 58" fill="currentColor" opacity=".8"/>
  <circle cx="42" cy="37" r="34" fill="#081d32" stroke="currentColor" stroke-width="3"/>
  <circle cx="42" cy="37" r="28" fill="currentColor" fill-opacity=".12" stroke="currentColor"/>
  <path d="M22 39C23 13 61 12 62 39Q42 32 22 39ZM32 36Q32 26 42 19Q52 26 52 36M42 20V35M28 42C25 48 34 49 30 54M37 41C34 48 42 50 38 56M46 41C43 48 51 50 47 56M55 42C52 48 61 49 57 54" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.25"/>
 </svg>`;
}
function tallyHTML(totals) {
  return (
    '<div class="tally">' +
    [3, 2, 1]
      .map((m) => `<span data-grade="${m}">${badge(m)} ${totals[m]} ${medalNames[m]}</span>`)
      .join('') +
    '</div>'
  );
}
function limitsHTML(i) {
  const [gold, silver] = goals(i);
  return `<div class="limits"><span data-grade="3">Gold ≤ ${timeText(gold)}</span><span data-grade="2">Silber ≤ ${timeText(silver)}</span><span data-grade="1">Bronze darüber</span></div>`;
}
function showResult() {
  if (!lastResult) return;
  const { entry, medal, previous, rank, record, newTime, rewards, saved } = lastResult;
  const official = index >= 0,
    finishAct = official && index % 12 === 11;
  const word = medal ? medalNames[medal] : official ? 'Geschafft' : 'Riff gelöst';
  const value = entry.cs ? timeText(entry.cs) : '✓';
  const action = !official
    ? 'Bearbeiten'
    : index === dives.length - 1
      ? 'Auftauchen'
      : finishAct
        ? 'Zu Akt ' + roman[Math.floor(index / 12) + 1]
        : 'Weiter';
  const status = saved
    ? 'Gespeicherte Lösung'
    : newTime
      ? previous
        ? 'Neue Bestzeit'
        : 'Erste Zeit'
      : rank
        ? 'Platz ' + rank
        : 'Geschafft';
  const unlock = rewards.length
    ? `<button id="wonItem" class="reward" aria-label="Neue Belohnungen ansehen"><span>✦ Freigeschaltet</span> ${rewards.map(rewardName).join(' · ')}  ›</button>`
    : '';
  let caption = saved ? 'Bestzeit' : 'Bisher',
    compare = previous ? timeText(previous) : '–';
  if (!previous && medal) {
    caption = medal === 1 ? 'Silber bis' : 'Gold bis';
    compare = timeText(goals(index)[medal === 1 ? 1 : 0]);
  }
  const nextGoal = medal === 1 ? 'Silber' : medal === 2 ? 'Gold' : '';
  const behind = nextGoal ? entry.cs - goals(index)[medal === 1 ? 1 : 0] : 0;
  const improvement = !saved && previous && newTime ? timeText(previous - entry.cs) + ' schneller' : '';
  const delta = nextGoal ? timeText(behind) + ' bis ' + nextGoal : improvement;
  const extra = delta ? '<span class="timeGap">' + delta + '</span>' : '';
  const complete = finishAct && completeAct(Math.floor(index / 12));
  const label = official
    ? actName(index) + (complete ? ' geschafft' : ' · ' + formatCount((index % 12) + 1)) + ' · '
    : '';
  show(
    `<div id="congratulations" data-grade="${medal}">
   <small>${label}${level.name}</small>
   <div class="prize">${medal ? badge(medal) : '<span class="star">✦</span>'}<div><h3>${word}</h3><span>${status}</span></div></div>
   <div class="resultStats"><div><small>Deine Zeit</small><b>${value}</b></div>
   <div><small>${caption}</small><b>${compare}</b></div>
   <div><small>Strichlänge</small><b>${entry.len}${record ? '<sup title="Kürzester Strich"> ✦</sup>' : ''}</b></div>
   </div>
   <div class="details">${entry.tries ? entry.tries + (entry.tries === 1 ? ' Versuch' : ' Versuche') + ' · ' : ''}${result.count} Quallen wach${entry.assisted ? ' · mit Spur' : ''}${extra}</div>
   ${unlock}
   <div class="row resultActions"><button id="repeat" class="sub">Nochmal</button><button id="next" data-focus class="primary">${action} ${arrow}</button></div>
   <div class="resultLinks"><button id="scoresLink">Bestzeiten</button><button id="slow">Zeitlupe</button><button id="plant" title="Diesen Strich im Urmeer aussetzen">Urmeer</button></div>
  </div>`,
    'result'
  );
  $('next').onclick = nextDive;
  $('repeat').onclick = () => {
    modal.close();
    prepare();
  };
  $('slow').onclick = () => {
    modal.close();
    beginPlayback(0.5);
  };
  $('plant').onclick = plantStroke;
  $('scoresLink').onclick = () => rankings(index, 'result');
  if (rewards.length) $('wonItem').onclick = () => wardrobe('result');
}
function rankings(i, back = '') {
  const list = timesFor(i),
    d = i < 0 ? draft : dives[i];
  const all = Object.values(logbook.times).filter((a) => a.length),
    sum = all.reduce((n, a) => n + a[0].cs, 0);
  const totalText = all.length ? ' · Summe ' + timeText(sum) : '';
  const board = list
    .map(
      (
        v,
        j
      ) => `<button class="scoreRow" data-pos="${j}" aria-label="Platz ${j + 1}, ${timeText(v.cs)} in Zeitlupe ansehen">
  <span>${j + 1}</span>${badge(grade(i, v.cs))}<strong>${timeText(v.cs)}</strong><span>${v.tries}×${v.assisted ? ' · Spur' : ''}</span><span>${v.len} E.</span><span>▷</span>
 </button>`
    )
    .join('');
  const title =
    i < 0
      ? 'Mein Riff · ' + d.nodes.length + ' Quallen · ' + d.rocks.length + ' Seeigel'
      : all.length + ' / ' + dives.length + totalText;
  const picker = `<label class="picker">Tauchgang<select id="pick">${dives.map((v, j) => `<option value="${j}"${i === j ? ' selected' : ''}>${roman[Math.floor(j / 12)]} · ${formatCount((j % 12) + 1)} &nbsp; ${v.name}</option>`).join('')}</select></label>`;
  show(
    `<small>Lokale Highscores · ${title}</small><h3>Bestzeiten</h3>
  ${i < 0 ? '<p>Die Anzahl der Quallen, ihre Fähigkeiten und die Seeigel bestimmen die Zielzeiten für dein Riff.</p>' : tallyHTML(medalTotals()) + picker}
  ${limitsHTML(i)}
  <div class="leaderboard">${board || '<p>Noch keine Zeit für „' + d.name + '“.</p>'}</div>
  <div class="fineprint">Die fünf schnellsten Versuche bleiben hier. Wähle eine Zeit für die Wiederholung. Die Uhr läuft ab dem ersten Strich und zählt auch die Zeit zwischen Fehlversuchen. Während der Wiedergabe und in Menüs pausiert sie.</div>
  <div class="row">
   <button id="startSelected" data-focus class="primary">${i === index && back === 'result' ? 'Nochmal' : 'Spielen'}</button>
   ${best[i] ? '<button id="shortest" class="sub">Kürzester Strich · ' + best[i].len + '</button>' : ''}
   <button id="goBack" class="sub">Zurück</button>
  </div>`,
    'times'
  );
  if (i >= 0) $('pick').onchange = (e) => rankings(+e.target.value, back);
  $('startSelected').onclick = () => (i < 0 ? enter(-1) : sail(i));
  if (best[i]) $('shortest').onclick = () => replayRecord(i, best[i]);
  $('goBack').onclick = () => {
    if (typeof back === 'function') return back();
    if (back === 'result') return showResult();
    modal.close();
  };
  article
    .querySelectorAll('[data-pos]')
    .forEach((b) => (b.onclick = () => replayRecord(i, list[+b.dataset.pos])));
}
