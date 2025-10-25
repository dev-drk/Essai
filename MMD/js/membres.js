function addMemberRow() {
  const table = document.getElementById('membresTable').querySelector('tbody');
  const row = document.createElement('tr');
  row.classList.add("fade-in");

  for (let i = 0; i < 6; i++) {
    const cell = document.createElement('td');
    cell.contentEditable = "true";
    row.appendChild(cell);
  }

  // Cellule bouton supprimer
  const deleteCell = document.createElement('td');
  const btn = document.createElement('button');
  btn.className = 'btn btn-danger btn-sm';
  btn.innerText = 'Supprimer';
  btn.onclick = () => row.remove();
  deleteCell.appendChild(btn);
  row.appendChild(deleteCell);

  table.appendChild(row);
  saveTableLocally();
}

// Sauvegarde dans le localStorage
function saveTableLocally() {
  const tbody = document.querySelector('#membresTable tbody');
  localStorage.setItem('membresData', tbody.innerHTML);
}

// Rechargement
window.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('membresData');
  if (saved) {
    document.querySelector('#membresTable tbody').innerHTML = saved;
    // Réactiver les boutons supprimer après reload
    document.querySelectorAll('#membresTable tbody tr').forEach(tr => {
      const deleteBtn = tr.querySelector('button');
      if (deleteBtn) {
        deleteBtn.onclick = () => tr.remove();
      }
    });
  } else {
    addMemberRow();
  }
});

// Sauvegarde automatique
window.addEventListener('beforeunload', saveTableLocally);
