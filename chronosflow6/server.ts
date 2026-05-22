
import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3001;

// --- Database Setup ---
const db = new Database(path.join(__dirname, 'local_database.db'));

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS user_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS goals (
    id TEXT PRIMARY KEY,
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS asset_goals (
    id TEXT PRIMARY KEY,
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS financial_records (
    id TEXT PRIMARY KEY,
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS settlements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT
  );
`);

app.use(cors());
app.use(express.json());

// --- AI Setup ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const aiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// --- API Endpoints ---

// User Config
app.get('/api/user-config', (req, res) => {
  const row = db.prepare('SELECT data FROM user_config WHERE id = 1').get() as any;
  res.json(row ? JSON.parse(row.data) : {});
});

app.post('/api/user-config', (req, res) => {
  const data = JSON.stringify(req.body);
  db.prepare('INSERT OR REPLACE INTO user_config (id, data) VALUES (1, ?)').run(data);
  res.json({ success: true });
});

// Generic CRUD helper for JSON-based columns (flexible schema)
const setupCRUD = (table: string) => {
  app.get(`/api/${table}`, (req, res) => {
    const rows = db.prepare(`SELECT data FROM ${table.replace('-', '_')}`).all() as any[];
    res.json(rows.map(r => JSON.parse(r.data)));
  });

  app.post(`/api/${table}`, (req, res) => {
    const items = req.body;
    const tableName = table.replace('-', '_');
    
    // Simple sync: Clear and replace (or we could do upsert, but replacement is easier for whole-array sync)
    const deleteStmt = db.prepare(`DELETE FROM ${tableName}`);
    const insertStmt = db.prepare(`INSERT INTO ${tableName} (id, data) VALUES (?, ?)`);
    
    const transaction = db.transaction((data: any[]) => {
      deleteStmt.run();
      for (const item of data) {
        insertStmt.run(item.id, JSON.stringify(item));
      }
    });
    
    transaction(items);
    res.json({ success: true });
  });
};

setupCRUD('tasks');
setupCRUD('goals');
setupCRUD('asset-goals');
setupCRUD('financial-records');

// Settlements (Append only)
app.get('/api/settlements', (req, res) => {
  const rows = db.prepare('SELECT data FROM settlements').all() as any[];
  res.json(rows.map(r => JSON.parse(r.data)));
});

app.post('/api/settlements', (req, res) => {
  db.prepare('INSERT INTO settlements (data) VALUES (?)').run(JSON.stringify(req.body));
  res.json({ success: true });
});

// --- AI Endpoints ---

app.post('/api/ai/suggest', async (req, res) => {
  try {
    const { title, category, smartData } = req.body;
    const prompt = `
        作为一个时间管理专家，请根据以下目标和SMART定义，帮我将大目标拆解为3-5个具体的子任务。
        大目标: ${title}
        类别: ${category}
        SMART 定义:
        - S (明确性): ${smartData.s}
        - M (可衡量): ${smartData.m}
        - A (可实现): ${smartData.a}
        - R (相关性): ${smartData.r}
        - T (时限性): ${smartData.t}

        请以JSON格式返回，包含一个子任务数组：
        {
          "subTasks": [
            { "title": "子任务名称", "duration": 预计耗时(小时, 0.5的倍数) }
          ]
        }
      `;

    const result = await aiModel.generateContent(prompt);
    const responseText = result.response.text();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const json = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(responseText);
    res.json(json);
  } catch (error) {
    console.error('AI Suggest Error:', error);
    res.status(500).json({ error: 'Failed to generate suggestions' });
  }
});

app.post('/api/ai/evaluate', async (req, res) => {
  try {
    const { title, category, urgency, resourceValue, resourceUnit, resourceType, smartData, subTasks } = req.body;
    const prompt = `
        作为一个时间管理专家，请评估以下基于SMART原则的任务拆解。
        大目标: ${title}
        类别: ${category}
        紧急程度: ${urgency}
        灌溉需求: ${resourceValue} ${resourceUnit} (${resourceType})
        SMART 定义:
        - S (明确性): ${smartData.s}
        - M (可衡量): ${smartData.m}
        - A (可实现): ${smartData.a}
        - R (相关性): ${smartData.r}
        - T (时限性): ${smartData.t}

        拆解的子任务:
        ${subTasks.map((st: any, i: number) => `${i + 1}. ${st.title} (${st.duration}小时)`).join('\n')}

        请评估大目标的SMART程度以及子任务拆解的合理性。
        请以JSON格式返回：
        {
          "score": 0-100的总分数,
          "feedback": "简短的中文评价",
          "suggestions": ["建议1", "建议2"],
          "dimensionScores": { "s": 0-100, "m": 0-100, "a": 0-100, "r": 0-100, "t": 0-100 },
          "dimensionFeedback": { "s": "...", "m": "...", "a": "...", "r": "...", "t": "..." }
        }
      `;

    const result = await aiModel.generateContent(prompt);
    const responseText = result.response.text();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const json = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(responseText);
    res.json(json);
  } catch (error) {
    console.error('AI Evaluate Error:', error);
    res.status(500).json({ error: 'Failed to evaluate goal' });
  }
});

app.listen(port, () => {
  console.log(`Full-stack backend running with SQLite at http://localhost:${port}`);
});
