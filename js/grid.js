import { storage } from './storage.js';

export class SpreadsheetGrid {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.hot = null;
    this.styleMap = {};
    this.zoom = 1;
    this.onNotify = null;
    this.lastSelection = null;
    this.initialize();
  }

  initialize() {
    const savedState = this.loadSavedState();
    const initialData = savedState.data || this.getDefaultData();
    this.styleMap = savedState.styleMap || {};
    this.zoom = savedState.zoom || 1;

    this.hot = new Handsontable(this.container, {
      data: initialData,
      rowHeaders: true,
      colHeaders: true,
      contextMenu: true,
      manualColumnResize: true,
      manualRowResize: true,
      height: '100%',
      width: '100%',
      licenseKey: 'non-commercial-and-evaluation',
      stretchH: 'all',
      autoWrapRow: true,
      autoWrapCol: true,
      minRows: 20,
      minCols: 10,
      cells: (row, col) => this.getCellConfig(row, col),
      afterChange: (changes, source) => {
        if (source !== 'loadData' && source !== 'format') {
          this.persistState();
        }
      },
      afterSelection: (row, col) => {
        this.updateCellReference(row, col);
        this.updateFormulaBar(row, col);
      },
      afterSelectionEnd: (row, col, row2, col2) => {
        this.lastSelection = [row, col, row2, col2];
      }
    });

    this.applyZoom(this.zoom);
    this.hot.render();
    console.log('Spreadsheet initialized');
  }

  loadSavedState() {
    const saved = storage.loadData();
    if (!saved) {
      return { data: this.getDefaultData(), styleMap: {}, zoom: 1 };
    }

    // Backward compatibility with the old storage format (raw 2D array).
    if (Array.isArray(saved)) {
      return { data: saved, styleMap: {}, zoom: 1 };
    }

    return {
      data: Array.isArray(saved.data) ? saved.data : this.getDefaultData(),
      styleMap: saved.styleMap || {},
      zoom: typeof saved.zoom === 'number' ? saved.zoom : 1
    };
  }

  getDefaultData() {
    const data = [];
    for (let i = 0; i < 20; i++) {
      const row = [];
      for (let j = 0; j < 10; j++) {
        row.push('');
      }
      data.push(row);
    }
    return data;
  }

  updateCellReference(row, col) {
    const cellRef = document.getElementById('cellRef');
    if (row !== undefined && col !== undefined) {
      const colLetter = this.columnToLetter(col);
      cellRef.value = `${colLetter}${row + 1}`;
    }
  }

  updateFormulaBar(row, col) {
    const formulaInput = document.getElementById('formulaInput');
    if (row !== undefined && col !== undefined) {
      const cellData = this.hot.getDataAtCell(row, col);
      formulaInput.value = cellData || '';
    }
  }

  columnToLetter(col) {
    let letter = '';
    let temp = col;
    while (temp >= 0) {
      letter = String.fromCharCode((temp % 26) + 65) + letter;
      temp = Math.floor(temp / 26) - 1;
    }
    return letter;
  }

  addRow() {
    const currentRowCount = this.hot.countRows();
    this.hot.alter('insert_row_below', currentRowCount);
    this.persistState();
    this.notify('Row added');
  }

  addColumn() {
    const currentColCount = this.hot.countCols();
    this.hot.alter('insert_col_end', currentColCount);
    this.persistState();
    this.notify('Column added');
  }

  clearData() {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      this.hot.loadData(this.getDefaultData());
      this.styleMap = {};
      this.persistState();
      this.notify('Sheet reset');
    }
  }

  saveData() {
    if (storage.saveData(this.getStatePayload())) {
      this.showNotification('Data saved successfully!');
    } else {
      this.showNotification('Error saving data', 'error');
    }
  }

  persistState() {
    storage.saveData(this.getStatePayload());
  }

  getStatePayload() {
    return {
      data: this.hot.getData(),
      styleMap: this.styleMap,
      zoom: this.zoom
    };
  }

  getSelectedRange() {
    const selected = this.hot.getSelectedLast() || this.lastSelection;
    if (!selected) {
      return null;
    }
    const [r1, c1, r2, c2] = selected;
    return {
      startRow: Math.min(r1, r2),
      endRow: Math.max(r1, r2),
      startCol: Math.min(c1, c2),
      endCol: Math.max(c1, c2)
    };
  }

  forEachSelectedCell(callback) {
    const range = this.getSelectedRange();
    if (!range) {
      this.notify('Select one or more cells first', 'error');
      return false;
    }

    for (let row = range.startRow; row <= range.endRow; row += 1) {
      for (let col = range.startCol; col <= range.endCol; col += 1) {
        callback(row, col);
      }
    }
    return true;
  }

  getCellStyle(row, col) {
    return this.styleMap[`${row}:${col}`] || {};
  }

  setCellStyle(row, col, style) {
    const key = `${row}:${col}`;
    const nextStyle = { ...style };
    if (Object.keys(nextStyle).length === 0) {
      delete this.styleMap[key];
      return;
    }
    this.styleMap[key] = nextStyle;
  }

  applyStyle(action, value = null) {
    if (action === 'font-size' && (!value || Number.isNaN(Number(value)))) {
      this.notify('Choose a valid font size first', 'error');
      return;
    }

    const changed = this.forEachSelectedCell((row, col) => {
      const current = this.getCellStyle(row, col);
      const next = { ...current };

      if (action === 'bold') next.bold = !current.bold;
      if (action === 'italic') next.italic = !current.italic;
      if (action === 'underline') next.underline = !current.underline;
      if (action === 'align-left') next.align = 'left';
      if (action === 'align-center') next.align = 'center';
      if (action === 'align-right') next.align = 'right';
      if (action === 'font-size') next.fontSize = Number(value);
      if (action === 'text-color') next.textColor = value;
      if (action === 'fill-color') next.fillColor = value;

      this.setCellStyle(row, col, next);
    });

    if (!changed) {
      return;
    }

    this.hot.render();
    this.notify('Formatting applied');
    this.persistState();
  }

  applyNumberFormat(type) {
    let formattedCells = 0;
    const changed = this.forEachSelectedCell((row, col) => {
      const currentValue = this.hot.getDataAtCell(row, col);
      const cleaned = String(currentValue ?? '').replace(/[$,%\s]/g, '');
      const parsed = Number(cleaned);
      if (Number.isNaN(parsed)) {
        return;
      }

      let nextValue = currentValue;
      if (type === 'percent') nextValue = `${(parsed * 100).toFixed(2)}%`;
      if (type === 'currency') nextValue = `$${parsed.toFixed(2)}`;
      if (type === 'decimal') nextValue = parsed.toFixed(2);
      this.hot.setDataAtCell(row, col, nextValue, 'format');
      formattedCells += 1;
    });

    if (!changed) {
      return;
    }

    if (formattedCells === 0) {
      this.notify('No numeric cells in selection', 'error');
      return;
    }

    this.notify('Number format applied');
    this.persistState();
  }

  applyFormula(formulaInput) {
    const formula = String(formulaInput || '').trim();
    if (!formula) {
      return;
    }

    const range = this.getSelectedRange();
    if (!range) {
      this.notify('Select a target cell before applying a formula', 'error');
      return;
    }

    const value = this.evaluateFormula(formula);
    this.hot.setDataAtCell(range.startRow, range.startCol, value, 'edit');
    this.persistState();
    this.notify('Formula applied');
  }

  evaluateFormula(formula) {
    if (!formula.startsWith('=')) {
      return formula;
    }

    const expression = formula.slice(1).trim();
    if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
      return formula;
    }

    try {
      // Expression is sanitized to basic arithmetic symbols before evaluation.
      const result = Function(`"use strict"; return (${expression});`)();
      return Number.isFinite(result) ? result : formula;
    } catch (error) {
      return formula;
    }
  }

  setZoom(step) {
    const next = Math.min(1.5, Math.max(0.7, this.zoom + step));
    this.zoom = Number(next.toFixed(2));
    this.applyZoom(this.zoom);
    this.persistState();
    this.notify(`Zoom ${Math.round(this.zoom * 100)}%`);
  }

  resetZoom() {
    this.zoom = 1;
    this.applyZoom(this.zoom);
    this.persistState();
    this.notify('Zoom reset');
  }

  applyZoom(zoom) {
    this.container.style.transform = `scale(${zoom})`;
    this.container.style.transformOrigin = 'top left';
    this.container.style.width = `${100 / zoom}%`;
    this.container.style.height = `${100 / zoom}%`;
  }

  getCellConfig(row, col) {
    const style = this.getCellStyle(row, col);
    return {
      className: this.buildCellClassName(style),
      renderer: (instance, td, rowIdx, colIdx, prop, value, cellProperties) => {
        Handsontable.renderers.TextRenderer(instance, td, rowIdx, colIdx, prop, value, cellProperties);
        this.applyInlineCellStyles(td, style);
      }
    };
  }

  buildCellClassName(style) {
    const classNames = [];
    if (style.bold) classNames.push('cell-bold');
    if (style.italic) classNames.push('cell-italic');
    if (style.underline) classNames.push('cell-underline');
    if (style.align) classNames.push(`cell-align-${style.align}`);
    return classNames.join(' ');
  }

  applyInlineCellStyles(td, style) {
    td.style.fontSize = style.fontSize ? `${style.fontSize}px` : '';
    td.style.color = style.textColor || '';
    td.style.backgroundColor = style.fillColor || '';
  }

  exportCSV() {
    const data = this.hot.getData();
    const csv = data
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sheet-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    this.notify('CSV exported');
  }

  async saveFileToDisk() {
    this.persistState();
    const data = this.hot.getData();
    const csv = data
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const fileName = `sheet-${new Date().toISOString().slice(0, 10)}.csv`;

    if ('showSaveFilePicker' in window) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: fileName,
          types: [
            {
              description: 'CSV file',
              accept: { 'text/csv': ['.csv'] }
            }
          ]
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        this.notify('File saved to your computer');
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') {
          this.notify('Save cancelled', 'error');
          return;
        }
      }
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    this.notify('Downloaded CSV (browser fallback)');
  }

  showNotification(message, type = 'success') {
    this.notify(message, type);
    console.log(`${type.toUpperCase()}: ${message}`);
  }

  notify(message, type = 'success') {
    if (typeof this.onNotify === 'function') {
      this.onNotify(message, type);
    }
  }

  getData() {
    return this.hot.getData();
  }

  setData(data) {
    this.hot.loadData(data);
  }
}
