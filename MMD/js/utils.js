const { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType, BorderStyle, AlignmentType } = window.docx;

function createCell(text, width = 100, header = false) {
  return new TableCell({
    width: { size: width, type: WidthType.PERCENTAGE },
    borders: allBorders(),
    shading: header ? { fill: "D9E1F2" } : undefined,
    children: [new Paragraph({ text, alignment: AlignmentType.CENTER, bold: header })],
  });
}

function allBorders() {
  return {
    top: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
    left: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
    right: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
  };
}

async function exportTable(tableId, title) {
  const table = document.getElementById(tableId);
  const headers = Array.from(table.querySelectorAll('thead th')).slice(0, -1).map(th => th.innerText.trim());
  const rows = Array.from(table.querySelectorAll('tbody tr'));

  const tableRows = [
    new TableRow({
      children: headers.map(h => createCell(h, 100 / headers.length, true))
    })
  ];

  rows.forEach(row => {
    const cells = Array.from(row.cells).slice(0, -1);
    const values = cells.map(td => td.innerText.trim());
    if (values.every(v => v === '')) return;

    tableRows.push(new TableRow({
      children: values.map(v => createCell(v, 100 / headers.length))
    }));
  });

  const doc = new Document({
    sections: [{
      properties: {},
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
