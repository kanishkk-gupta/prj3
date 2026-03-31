import { SpreadsheetGrid } from './grid.js';
import { ChatInterface } from './chat.js';
import { Toolbar } from './toolbar.js';

class AISpreadsheetApp {
  constructor() {
    this.grid = null;
    this.chat = null;
    this.toolbar = null;
    this.initialize();
  }

  initialize() {
    console.log('Initializing AI Spreadsheet Application...');

    this.grid = new SpreadsheetGrid('spreadsheet');
    this.chat = new ChatInterface(() => this.grid.getData());
    this.grid.onNotify = (message, type) => this.showToast(message, type);
    this.toolbar = new Toolbar(this.grid, (message, type) => this.showToast(message, type));

    this.setupEventListeners();
    this.setupMenuBar();

    console.log('Application initialized successfully!');
  }

  setupEventListeners() {
    const addRowBtn = document.getElementById('addRowBtn');
    const addColBtn = document.getElementById('addColBtn');
    const clearBtn = document.getElementById('clearBtn');
    const saveBtn = document.getElementById('saveBtn');

    addRowBtn.addEventListener('click', () => {
      this.grid.addRow();
    });

    addColBtn.addEventListener('click', () => {
      this.grid.addColumn();
    });

    clearBtn.addEventListener('click', () => {
      this.grid.clearData();
    });

    saveBtn.addEventListener('click', async () => {
      await this.grid.saveFileToDisk();
    });
  }

  setupMenuBar() {
    const menuItems = document.querySelectorAll('.menu-item');
    this.activeMenu = null;

    const menuActions = {
      File: [
        { label: 'New Sheet', onClick: () => this.grid.clearData() },
        { label: 'Save to Computer', onClick: () => this.grid.saveFileToDisk() },
        { label: 'Save in Browser', onClick: () => this.grid.saveData() },
        { label: 'Export CSV', onClick: () => this.grid.exportCSV() }
      ],
      Edit: [
        { label: 'Undo', onClick: () => this.grid.hot.undo() },
        { label: 'Redo', onClick: () => this.grid.hot.redo() },
        { label: 'Clear Selection', onClick: () => this.grid.clearData() }
      ],
      View: [
        { label: 'Zoom In', onClick: () => this.grid.setZoom(0.1) },
        { label: 'Zoom Out', onClick: () => this.grid.setZoom(-0.1) },
        { label: 'Reset Zoom', onClick: () => this.grid.resetZoom() },
        { label: 'Toggle AI Panel', onClick: () => this.toggleAIPanel() }
      ],
      Insert: [
        { label: 'Insert Row', onClick: () => this.grid.addRow() },
        { label: 'Insert Column', onClick: () => this.grid.addColumn() },
        { label: 'Generate Chart Summary', onClick: () => this.chat.addGeneratedInsight('chart') }
      ],
      Format: [
        { label: 'Bold', onClick: () => this.toolbar.handleAction('bold') },
        { label: 'Italic', onClick: () => this.toolbar.handleAction('italic') },
        { label: 'Currency Format', onClick: () => this.toolbar.handleAction('currency') },
        { label: 'Percent Format', onClick: () => this.toolbar.handleAction('percent') }
      ],
      Help: [
        { label: 'How to Use', onClick: () => this.showToast('Tip: select cells, then use toolbar or formula bar', 'success') },
        { label: 'Reset App State', onClick: () => this.resetAppState() }
      ],
      Feedback: [
        { label: 'Quick Feedback', onClick: () => this.collectFeedback() }
      ]
    };

    menuItems.forEach(item => {
      item.addEventListener('click', (e) => {
        const menuText = e.target.textContent;
        this.toggleMenu(menuText, item, menuActions[menuText] || []);
      });
    });

    document.addEventListener('click', (event) => {
      if (this.activeMenu && !this.activeMenu.contains(event.target)) {
        this.activeMenu.remove();
        this.activeMenu = null;
      }
    });
  }

  toggleMenu(menuText, menuItem, actions) {
    if (this.activeMenu) {
      this.activeMenu.remove();
      this.activeMenu = null;
    }

    const menu = document.createElement('div');
    menu.className = 'menu-dropdown';
    menu.dataset.menu = menuText;

    actions.forEach((action) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'menu-option';
      option.textContent = action.label;
      option.addEventListener('click', () => {
        action.onClick();
        menu.remove();
        this.activeMenu = null;
      });
      menu.appendChild(option);
    });

    const rect = menuItem.getBoundingClientRect();
    menu.style.left = `${rect.left}px`;
    menu.style.top = `${rect.bottom + 6}px`;
    document.body.appendChild(menu);
    this.activeMenu = menu;
  }

  toggleAIPanel() {
    const panel = document.querySelector('.ai-panel');
    if (!panel) return;
    panel.style.display = panel.style.display === 'none' ? 'flex' : 'none';
    this.showToast(panel.style.display === 'none' ? 'AI panel hidden' : 'AI panel shown', 'success');
  }

  resetAppState() {
    localStorage.removeItem('ai_spreadsheet_data');
    location.reload();
  }

  collectFeedback() {
    const message = prompt('What should we improve next?');
    if (!message) return;
    this.chat.addMessage(`Feedback recorded: "${message}"`, 'assistant');
    this.showToast('Thanks for the feedback!', 'success');
  }

  showToast(message, type = 'success') {
    let root = document.getElementById('toastRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'toastRoot';
      root.className = 'toast-root';
      document.body.appendChild(root);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    root.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new AISpreadsheetApp();
});
