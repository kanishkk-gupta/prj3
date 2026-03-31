export class ChatInterface {
  constructor(getGridData) {
    this.getGridData = getGridData;
    this.chatMessages = document.getElementById('chatMessages');
    this.chatInput = document.getElementById('chatInput');
    this.sendBtn = document.getElementById('sendBtn');
    this.suggestionBtns = document.querySelectorAll('.suggestion-btn');
    this.uploadBox = document.getElementById('uploadBox');
    this.fileInput = document.getElementById('fileInput');

    this.initialize();
  }

  initialize() {
    this.sendBtn.addEventListener('click', () => this.sendMessage());
    this.chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.sendMessage();
      }
    });

    this.suggestionBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const suggestion = e.currentTarget.dataset.suggestion;
        this.chatInput.value = suggestion;
        this.chatInput.focus();
      });
    });

    this.uploadBox.addEventListener('click', () => {
      this.fileInput.click();
    });

    this.fileInput.addEventListener('change', (e) => {
      this.handleFileUpload(e.target.files);
    });

    this.uploadBox.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.uploadBox.style.borderColor = 'var(--primary-color)';
    });

    this.uploadBox.addEventListener('dragleave', (e) => {
      e.preventDefault();
      this.uploadBox.style.borderColor = '';
    });

    this.uploadBox.addEventListener('drop', (e) => {
      e.preventDefault();
      this.uploadBox.style.borderColor = '';
      this.handleFileUpload(e.dataTransfer.files);
    });

    console.log('Chat interface initialized');
  }

  sendMessage() {
    const message = this.chatInput.value.trim();
    if (!message) return;

    this.addMessage(message, 'user');
    this.chatInput.value = '';

    setTimeout(() => {
      this.addMessage(this.getAIResponse(message), 'assistant');
    }, 800);
  }

  addMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${type}`;

    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'message-avatar';
    avatarDiv.innerHTML = type === 'user'
      ? '<i class="fas fa-user"></i>'
      : '<i class="fas fa-robot"></i>';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = `<p>${text}</p>`;

    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);

    this.chatMessages.appendChild(messageDiv);
    this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
  }

  getAIResponse(message) {
    const lowerMessage = message.toLowerCase();
    const metrics = this.getGridMetrics();

    if (lowerMessage.includes('chart') || lowerMessage.includes('graph')) {
      return `I scanned ${metrics.numericCells} numeric cells. Best chart options: line chart for trend-like columns or bar chart for category comparisons.`;
    }

    if (lowerMessage.includes('trend') || lowerMessage.includes('pattern')) {
      return `Quick trend scan: ${metrics.filledCells} filled cells across ${metrics.rowsWithData} active rows. Highest numeric value is ${metrics.maxValue ?? 'n/a'}, lowest is ${metrics.minValue ?? 'n/a'}.`;
    }

    if (lowerMessage.includes('clean') || lowerMessage.includes('format')) {
      return `Data quality snapshot: ${metrics.emptyCells} empty cells and ${metrics.nonNumericCells} text/mixed cells. Consider filling blanks and normalizing number formats.`;
    }

    if (lowerMessage.includes('predict') || lowerMessage.includes('forecast')) {
      return `Simulation forecast: with ${metrics.numericCells} numeric points, a simple moving average can be used for rough projection. Ask for "summary" after adding more historical rows for better confidence.`;
    }

    if (lowerMessage.includes('summary') || lowerMessage.includes('analyze')) {
      return `Summary: ${metrics.filledCells} filled cells, ${metrics.numericCells} numeric, ${metrics.nonNumericCells} text/mixed. Average numeric value: ${metrics.avgValue ?? 'n/a'}.`;
    }

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return "Hello! I'm here to help you work with your spreadsheet data. I can create charts, find patterns, clean data, make predictions, and more. What would you like to do?";
    }

    return "I understand you're asking about '" + message + "'. I can help you analyze your data, create visualizations, find insights, and make predictions. Could you provide more details about what you'd like to accomplish?";
  }

  handleFileUpload(files) {
    if (files.length === 0) return;

    const file = files[0];
    const fileName = file.name;
    const fileType = fileName.split('.').pop().toLowerCase();

    console.log('File uploaded:', fileName);

    this.addMessage(`File "${fileName}" uploaded successfully! Simulating ${fileType.toUpperCase()} parsing and schema detection...`, 'assistant');

    setTimeout(() => {
      this.addMessage('Parsing simulation complete. I can now help with summary, trends, cleaning, and chart suggestions from your current sheet.', 'assistant');
    }, 1500);
  }

  addGeneratedInsight(type) {
    if (type === 'chart') {
      const metrics = this.getGridMetrics();
      this.addMessage(
        `Generated chart insight: ${metrics.numericCells} numeric cells detected. Recommended default visualization: bar chart by row totals.`,
        'assistant'
      );
    }
  }

  getGridMetrics() {
    const data = typeof this.getGridData === 'function' ? this.getGridData() : [];
    const values = data.flat();
    const filled = values.filter((value) => String(value ?? '').trim() !== '');
    const numbers = filled.map((value) => Number(value)).filter((value) => !Number.isNaN(value));
    const rowsWithData = data.filter((row) => row.some((cell) => String(cell ?? '').trim() !== '')).length;

    return {
      filledCells: filled.length,
      emptyCells: Math.max(values.length - filled.length, 0),
      numericCells: numbers.length,
      nonNumericCells: Math.max(filled.length - numbers.length, 0),
      rowsWithData,
      maxValue: numbers.length ? Math.max(...numbers) : null,
      minValue: numbers.length ? Math.min(...numbers) : null,
      avgValue: numbers.length ? (numbers.reduce((sum, n) => sum + n, 0) / numbers.length).toFixed(2) : null
    };
  }
}
