function addEventRow() {
  const table = document.getElementById('eventsTable').querySelector('tbody');

  // Ligne 1 : données de l'événement
  const eventRow = document.createElement('tr');
  eventRow.classList.add("fade-in");

  for (let i = 0; i < 5; i++) {
    const td = document.createElement('td');
    td.contentEditable = "true";
    eventRow.appendChild(td);
  }

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn btn-danger btn-sm';
  deleteBtn.innerText = 'Supprimer';
  deleteBtn.onclick = () => {
    eventRow.remove();
    noteRow.remove();
  };

  const deleteCell = document.createElement('td');
  deleteCell.appendChild(deleteBtn);
  eventRow.appendChild(deleteCell);

  // Ligne 2 : note
  const noteRow = document.createElement('tr');
  noteRow.classList.add("fade-in");
  const noteCell = document.createElement('td');
  noteCell.contentEditable = "true";
  noteCell.colSpan = 6;
  noteCell.className = "observation-cell";
  noteCell.innerText = "Note : Cliquez ici pour écrire vos observations.";
  noteRow.appendChild(noteCell);

  table.appendChild(eventRow);
  table.appendChild(noteRow);

  saveEventsLocally();
}

function saveEventsLocally() {
  const tbody = document.querySelector('#eventsTable tbody');
  localStorage.setItem('eventsData', tbody.innerHTML);
}

window.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('eventsData');
  const tbody = document.querySelector('#eventsTable tbody');
  if (saved) {
    tbody.innerHTML = saved;

    // Réactiver les boutons supprimer
    const rows = tbody.querySelectorAll('tr');
    for (let i = 0; i < rows.length; i += 2) {
      const eventRow = rows[i];
      const noteRow = rows[i + 1];
      const deleteBtn = eventRow.querySelector('button');
      if (deleteBtn) {
        deleteBtn.onclick = () => {
          eventRow.remove();
          noteRow.remove();
        };
      }
    }
  } else {
    addEventRow();
  }
});

window.addEventListener('beforeunload', saveEventsLocally);

// Export spécifique pour événements
async function exportEvents(tableId, title) {
  const table = document.getElementById(tableId);
  const rows = Array.from(table.querySelectorAll("tbody tr"));
  const tableRows = [];

  // En-tête
  const headers = ["Date", "Événement", "Lieu", "Objectif", "Participants"];
  tableRows.push(new TableRow({
    children: headers.map(text => createCell(text, 20, true))
  }));

  // Traitement 2 lignes par événement
  for (let i = 0; i < rows.length; i += 2) {
    const dataRow = rows[i];
    const noteRow = rows[i + 1];

    if (!dataRow) continue;

    const dataCells = Array.from(dataRow.cells).slice(0, 5).map(cell => cell.innerText.trim());
    if (dataCells.every(cell => cell === "")) continue;

    const noteText = noteRow ? noteRow.cells[0].innerText.trim() : "";

    // Ligne 1 : données principales
    tableRows.push(new TableRow({
      children: dataCells.map(text => createCell(text, 20))
    }));

    // Ligne 2 : note
    tableRows.push(new TableRow({
      children: [
        new TableCell({
          columnSpan: 5,
          borders: allBorders(),
          children: [new Paragraph({ text: noteText, italics: true })]
        })
      ]
    }));
  }

  const doc = new Document({
    sections: [{
      children: [
        new Paragraph({ text: title, heading: "Heading1", alignment: AlignmentType.CENTER, spacing: { after: 300 } }),
        new Paragraph({ text: "Date du rapport : " + new Date().toLocaleDateString(), alignment: AlignmentType.CENTER, spacing: { after: 400 } }),
        new Table({ rows: tableRows, width: { size: 100, type: WidthType.PERCENTAGE } })
      ]
    }]
  });

  const blob = await Packer.toBlob(doc);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = title.replace(/ /g, "_") + ".docx";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

