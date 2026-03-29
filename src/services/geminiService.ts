import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { useDataStore } from "../store/dataStore";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const addLogEntryTool: FunctionDeclaration = {
  name: "addLogEntry",
  parameters: {
    type: Type.OBJECT,
    description: "Add a new entry to the daily log.",
    properties: {
      category: {
        type: Type.STRING,
        description: "The category emoji (e.g., ⚙️, 📈, 🔍, 🎬, 💼, 🏠).",
      },
      text: {
        type: Type.STRING,
        description: "The content of the log entry.",
      },
    },
    required: ["category", "text"],
  },
};

const addTaskTool: FunctionDeclaration = {
  name: "addTask",
  parameters: {
    type: Type.OBJECT,
    description: "Add a new task to the task list.",
    properties: {
      title: {
        type: Type.STRING,
        description: "The title of the task.",
      },
      priority: {
        type: Type.STRING,
        description: "The priority of the task (high, medium, low, backlog).",
        enum: ["high", "medium", "low", "backlog"],
      },
    },
    required: ["title", "priority"],
  },
};

const addProjectItemTool: FunctionDeclaration = {
  name: "addProjectItem",
  parameters: {
    type: Type.OBJECT,
    description: "Add an item to a specific project.",
    properties: {
      projectId: {
        type: Type.STRING,
        description: "The project ID (stock, xhs, work, jobSearch).",
        enum: ["stock", "xhs", "work", "jobSearch"],
      },
      title: {
        type: Type.STRING,
        description: "The title or description of the project item.",
      },
    },
    required: ["projectId", "title"],
  },
};

const addHealthIssueTool: FunctionDeclaration = {
  name: "addHealthIssue",
  parameters: {
    type: Type.OBJECT,
    description: "Log a new health issue.",
    properties: {
      name: {
        type: Type.STRING,
        description: "The name of the health issue (e.g., Headache, Back pain).",
      },
      severity: {
        type: Type.NUMBER,
        description: "The severity of the issue from 1 to 10.",
      },
    },
    required: ["name", "severity"],
  },
};

export const tools = [
  {
    functionDeclarations: [
      addLogEntryTool,
      addTaskTool,
      addProjectItemTool,
      addHealthIssueTool,
    ],
  },
];

export const systemInstruction = `You are a personal assistant for "Daily Assist", a life OS app.
Your goal is to help the user auto-organize their daily log, tasks, projects, and health issues.
The user will provide natural language input, and you should use the provided tools to perform actions.

Context:
- Daily Log Categories: ⚙️ Setup, 📈 Stock, 🔍 Jobs, 🎬 XHS, 💼 Work, 🏠 Life.
- Project IDs: stock, xhs, work, jobSearch.
- Task Priorities: high, medium, low, backlog.
- Health Severity: 1-10.

When the user says something like "I just finished a workout", you might add a log entry under 🏠 Life.
If they say "Remind me to buy milk", add a task.
If they say "I have a slight headache", add a health issue with a severity (e.g., 3).
If they say "I just applied for a job at Google", add a project item to 'jobSearch'.

Always confirm the action you've taken in a friendly, concise manner.
Current Time: ${new Date().toLocaleString()}
`;

export async function chatWithGemini(message: string, history: any[] = []) {
  const model = "gemini-3-flash-preview";
  
  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction,
      tools,
    },
    history,
  });

  const response = await chat.sendMessage({ message });
  return response;
}
