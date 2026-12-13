function applyOptions() {
  document.documentElement.classList.toggle('calm', options.calm);
  document.documentElement.classList.toggle('contrast', options.contrast);
  frame.redraw = true;
}
function optionSwitch(k, label, on, detail = '') {
  return `<label class="pref"><span>${label}${detail ? '<small>' + detail + '</small>' : ''}</span><input id="opt-${k}" type="checkbox" role="switch"${on ? ' checked' : ''}></label>`;
}
function slider(k, label) {
  return `<label class="volume"><span>${label}</span><input id="opt-${k}" type="range" min="0" max="100" step="1" value="${options[k]}"><span id="val-${k}">${options[k]} %</span></label>`;
}
function settings() {
  show(
    `<small>PELAGIA</small><h3>Einstellungen</h3>
  ${optionSwitch('muted', 'Ton', !muted)}
  ${slider('ambient', 'Meeresklang')}${slider('effects', 'Spieltöne')}
  ${optionSwitch('points', 'Punkt für Punkt', options.points, 'Setze in den Riffen einzelne Ecken per Klick oder Tipp.')}
  ${optionSwitch('ghost', 'Letzten Strich zeigen', options.ghost, 'Nach einem Fehlversuch bleibt eine feine Hilfslinie.')}
  ${optionSwitch('contrast', 'Stärkerer Kontrast', options.contrast, 'Dunklere Riffe und kräftigere Spuren.')}
  ${optionSwitch('calm', 'Ruhigere Bewegung', options.calm, 'Blendet dekorative Bewegungen aus.')}
  <div class="row btns"><button class="sub" id="manage">Spielstand</button><button class="primary" data-focus id="prefsDone">Fertig</button></div>
  ${storageAvailable ? '' : '<p class="storageNote">Der Browser lässt hier keinen dauerhaften Speicher zu. Sichere deinen Spielstand vor dem Schließen als Datei.</p>'}`,
    'preferences'
  );
  $('prefsDone').onclick = () => modal.close();
  $('manage').onclick = () => manageSaves();
  $('opt-muted').onchange = () => {
    toggleSound();
    for (let key of ['ambient', 'effects']) {
      $('opt-' + key).value = options[key];
      $('val-' + key).textContent = options[key] + ' %';
    }
  };
  for (let key of ['ambient', 'effects']) {
    const control = $('opt-' + key);
    control.oninput = () => {
      options[key] = +control.value;
      $('val-' + key).textContent = control.value + ' %';
      if (!options.ambient && !options.effects) {
        muted = true;
        music(false);
      } else {
        muted = false;
        music(true);
      }
      options.muted = muted;
      volumes();
      saveOptions();
    };
    if (key === 'effects') control.onchange = () => note(2);
  }
  for (let key of ['calm', 'points', 'ghost', 'contrast']) {
    $('opt-' + key).onchange = (e) => {
      options[key] = e.target.checked;
      applyOptions();
      saveOptions();
      if (key === 'points' && mode === 'draw') prepare();
      if (key === 'points' && mode === 'idle') $('tip').textContent = drawingTip();
    };
  }
}
function manageSaves() {
  show(
    `<small>Auf diesem Gerät</small><h3>Spielstand</h3>
  <p>${Object.keys(best).length} von ${dives.length} Tauchgängen gelöst. ${logbook.quiz.length} von ${reefs.length} Fragen beantwortet.</p>
  <p>Sichere deine Lösungen, Bestzeiten, Erfolge, deine ausgewählte Qualle, den Riffentwurf und die gespeicherte Geste als Datei. Du kannst sie in einem anderen Browser oder nach einem Update wieder einlesen.</p>
  <div class="row"><button id="backup" class="primary">Datei sichern</button><button id="readBackup" class="sub">Datei öffnen</button>
  <input hidden type="file" id="saveFile" accept=".json,application/json"></div>
  <div id="importBox"></div><p id="fileStatus" role="status"></p><button class="sub" id="returnPrefs">Zurück</button>`,
    'saves'
  );
  $('returnPrefs').onclick = settings;
  $('backup').onclick = () => {
    const blob = new Blob([JSON.stringify(exportSave())], { type: 'application/json' });
    const link = document.createElement('a');
    link.download = 'PELAGIA-Spielstand.json';
    link.href = URL.createObjectURL(blob);
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  };
  $('readBackup').onclick = () => {
    $('saveFile').value = '';
    $('saveFile').click();
  };
  $('saveFile').onchange = async (e) => {
    const file = e.target.files?.[0],
      box = $('importBox'),
      status = $('fileStatus');
    if (!file) return;
    status.textContent = '';
    box.replaceChildren();
    try {
      if (file.size > saveLimit) throw Error('size');
      const data = parseSave(await file.text());
      if (!box.isConnected || !modal.open) return;
      box.innerHTML = `<h4>${Object.keys(data.records).length} Tauchgänge in der Datei</h4>
    <p>Die kürzesten Lösungen und schnellsten Zeiten aus beiden Spielständen bleiben erhalten. Die übernommenen Erfolge werden ergänzt. Danach öffnet sich die Startseite.</p>
    ${data.reef ? optionSwitch('reef', 'Riffentwurf aus der Datei übernehmen', !draft, draft ? 'Ersetzt deinen aktuellen Entwurf.' : '') : ''}
    ${data.seed ? optionSwitch('seed', 'Geste aus der Datei übernehmen', !kept, kept ? 'Ersetzt deine gespeicherte Geste.' : '') : ''}
    ${optionSwitch('appearance', 'Aussehen aus der Datei übernehmen', true)}
    <div class="row"><button class="primary" id="combine">Zusammenführen</button><button class="sub" id="cancelFile">Abbrechen</button></div>`;
      $('cancelFile').onclick = manageSaves;
      $('combine').onclick = () => {
        importSave(data, $('opt-reef')?.checked, $('opt-seed')?.checked);
        if ($('opt-appearance').checked) {
          logbook.form = data.log.form;
          logbook.tint = data.log.tint;
          applyStyle();
          saveLog();
        }
        home();
        show(
          `<small>Spielstand</small><h3>Übernommen</h3><p>${Object.keys(best).length} Tauchgänge und ${logbook.quiz.length} Wissensfragen sind gelöst. ${storageAvailable ? '' : 'Der Stand bleibt nur bis zum Schließen dieser Seite erhalten.'}</p><button id="fileOk" class="primary" data-focus>Fertig</button>`,
          'saves'
        );
        $('fileOk').onclick = () => modal.close();
      };
      modal.scrollTop = modal.scrollHeight;
    } catch {
      status.textContent =
        'Diese Datei ist kein gültiger PELAGIA-Spielstand. Dein bisheriger Stand bleibt erhalten.';
    }
  };
}
$('settings').onclick = settings;
applyOptions();
