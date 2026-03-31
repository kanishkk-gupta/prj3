const STORAGE_KEY = 'ai_spreadsheet_data';

export const storage = {
  saveData(payload) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      console.log('Data saved successfully');
      return true;
    } catch (error) {
      console.error('Error saving data:', error);
      return false;
    }
  },

  loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.error('Error loading data:', error);
      return null;
    }
  },

  clearData() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      console.log('Data cleared successfully');
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  }
};
