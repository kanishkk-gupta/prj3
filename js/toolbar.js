export class Toolbar {
  constructor(grid, notify) {
    this.grid = grid;
    this.notify = notify;
    this.toolbarBtns = document.querySelectorAll('.toolbar-btn');
    this.fontSize = document.getElementById('fontSize');
    this.formulaInput = document.getElementById('formulaInput');
    this.textColorPicker = this.createColorPicker();
    this.fillColorPicker = this.createColorPicker();
    this.initialize();
  }

  initialize() {
    this.toolbarBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = e.currentTarget.dataset.action;
        this.handleAction(action);
      });
    });

    this.fontSize.addEventListener('change', (e) => {
      this.handleAction('font-size', e.target.value);
    });

    this.formulaInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.applyFormula();
      }
    });

    console.log('Toolbar initialized');
  }

  handleAction(action, value = null) {
    const actions = {
      'bold': () => this.grid.applyStyle('bold'),
      'italic': () => this.grid.applyStyle('italic'),
      'underline': () => this.grid.applyStyle('underline'),
      'align-left': () => this.grid.applyStyle('align-left'),
      'align-center': () => this.grid.applyStyle('align-center'),
      'align-right': () => this.grid.applyStyle('align-right'),
      'font-size': () => this.grid.applyStyle('font-size', value),
      'text-color': () => this.pickColor('text-color'),
      'fill-color': () => this.pickColor('fill-color'),
      'percent': () => this.grid.applyNumberFormat('percent'),
      'currency': () => this.grid.applyNumberFormat('currency'),
      'decimal': () => this.grid.applyNumberFormat('decimal')
    };

    const labels = {
      'bold': 'Bold toggled',
      'italic': 'Italic toggled',
      'underline': 'Underline toggled',
      'align-left': 'Aligned left',
      'align-center': 'Aligned center',
      'align-right': 'Aligned right',
      'font-size': `Font size ${value}px`,
      'percent': 'Percent format applied',
      'currency': 'Currency format applied',
      'decimal': 'Decimal format applied'
    };

    if (actions[action]) {
      actions[action]();
      if (labels[action]) {
        this.notify?.(labels[action], 'success');
      }
    }
  }

  pickColor(styleType) {
    const picker = styleType === 'text-color' ? this.textColorPicker : this.fillColorPicker;
    picker.onchange = (event) => {
      const color = event.target.value;
      this.grid.applyStyle(styleType, color);
      this.notify?.(`${styleType === 'text-color' ? 'Text' : 'Fill'} color updated`, 'success');
    };
    picker.click();
  }

  applyFormula() {
    const formula = this.formulaInput.value;
    if (formula) {
      this.grid.applyFormula(formula);
    }
  }

  createColorPicker() {
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.value = '#2563eb';
    picker.style.position = 'absolute';
    picker.style.opacity = '0';
    picker.style.pointerEvents = 'none';
    document.body.appendChild(picker);
    return picker;
  }
}
