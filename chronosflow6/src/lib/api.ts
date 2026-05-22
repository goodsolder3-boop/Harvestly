
const BASE_URL = 'http://localhost:3001/api';

export const api = {
  async getUserConfig() {
    const res = await fetch(`${BASE_URL}/user-config`);
    return res.json();
  },
  async saveUserConfig(config: any) {
    const res = await fetch(`${BASE_URL}/user-config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    return res.json();
  },
  async getTasks() {
    const res = await fetch(`${BASE_URL}/tasks`);
    return res.json();
  },
  async saveTasks(tasks: any[]) {
    const res = await fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tasks),
    });
    return res.json();
  },
  async getGoals() {
    const res = await fetch(`${BASE_URL}/goals`);
    return res.json();
  },
  async saveGoals(goals: any[]) {
    const res = await fetch(`${BASE_URL}/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(goals),
    });
    return res.json();
  },
  async getAssetGoals() {
    const res = await fetch(`${BASE_URL}/asset-goals`);
    return res.json();
  },
  async saveAssetGoals(goals: any[]) {
    const res = await fetch(`${BASE_URL}/asset-goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(goals),
    });
    return res.json();
  },
  async getFinancialRecords() {
    const res = await fetch(`${BASE_URL}/financial-records`);
    return res.json();
  },
  async saveFinancialRecords(records: any[]) {
    const res = await fetch(`${BASE_URL}/financial-records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(records),
    });
    return res.json();
  },
  async addSettlement(record: any) {
    const res = await fetch(`${BASE_URL}/settlements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    return res.json();
  },
  async suggestTasks(data: any) {
    const res = await fetch(`${BASE_URL}/ai/suggest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  async evaluateGoal(data: any) {
    const res = await fetch(`${BASE_URL}/ai/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  }
};
