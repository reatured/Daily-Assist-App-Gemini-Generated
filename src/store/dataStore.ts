import { create } from 'zustand';
import { collection, doc, onSnapshot, query, orderBy, setDoc, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { format, subDays, isAfter, isBefore, parseISO } from 'date-fns';
import { formatInTimeZone, toZonedTime } from 'date-fns-tz';

const PT_TIMEZONE = 'America/Los_Angeles';

export const getPTDateString = (date: Date = new Date()) => {
  // Late-night rule: 12:00 AM - 3:00 AM PT belongs to previous day
  const ptTime = toZonedTime(date, PT_TIMEZONE);
  if (ptTime.getHours() < 3) {
    return formatInTimeZone(subDays(date, 1), PT_TIMEZONE, 'yyyy-MM-dd');
  }
  return formatInTimeZone(date, PT_TIMEZONE, 'yyyy-MM-dd');
};

export const getPTTimestamp = (date: Date = new Date()) => {
  return formatInTimeZone(date, PT_TIMEZONE, "yyyy-MM-dd'T'HH:mm:ssXXX");
};

interface DataState {
  tasks: any[];
  dailyLogs: any[];
  projects: any[];
  healthIssues: any[];
  currentDateStr: string;
  setCurrentDateStr: (dateStr: string) => void;
  subscribeToData: (uid: string) => () => void;
  addTask: (task: any) => Promise<void>;
  updateTask: (id: string, updates: any) => Promise<void>;
  addLogEntry: (entry: any) => Promise<void>;
  addProjectItem: (projectId: string, item: any) => Promise<void>;
  addHealthIssue: (issue: any) => Promise<void>;
  updateHealthIssue: (id: string, updates: any) => Promise<void>;
}

export const useDataStore = create<DataState>((set, get) => {
  let unsubTasks: (() => void) | null = null;
  let unsubLogs: (() => void) | null = null;
  let unsubProjects: (() => void) | null = null;
  let unsubHealth: (() => void) | null = null;

  return {
    tasks: [],
    dailyLogs: [],
    projects: [],
    healthIssues: [],
    currentDateStr: getPTDateString(),
    setCurrentDateStr: (dateStr) => {
      set({ currentDateStr: dateStr });
      const uid = auth.currentUser?.uid;
      if (uid) {
        // Resubscribe to logs for the new date
        if (unsubLogs) unsubLogs();
        const logsRef = collection(db, 'users', uid, 'dailyLogs', dateStr, 'entries');
        const qLogs = query(logsRef, orderBy('createdAt', 'desc'));
        unsubLogs = onSnapshot(qLogs, (snapshot) => {
          set({ dailyLogs: snapshot.docs.map(d => ({ id: d.id, ...d.data() })) });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/dailyLogs/${dateStr}/entries`));
      }
    },
    subscribeToData: (uid: string) => {
      const { currentDateStr } = get();

      // Tasks
      const tasksRef = collection(db, 'users', uid, 'tasks');
      const qTasks = query(tasksRef, orderBy('createdAt', 'desc'));
      unsubTasks = onSnapshot(qTasks, (snapshot) => {
        set({ tasks: snapshot.docs.map(d => ({ id: d.id, ...d.data() })) });
      }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/tasks`));

      // Logs for current date
      const logsRef = collection(db, 'users', uid, 'dailyLogs', currentDateStr, 'entries');
      const qLogs = query(logsRef, orderBy('createdAt', 'desc'));
      unsubLogs = onSnapshot(qLogs, (snapshot) => {
        set({ dailyLogs: snapshot.docs.map(d => ({ id: d.id, ...d.data() })) });
      }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/dailyLogs/${currentDateStr}/entries`));

      // Projects (Stock, XHS, Work, JobSearch)
      // For simplicity, we can fetch all project items or specific ones. Let's fetch all items across projects using a collection group or just multiple listeners.
      // Actually, our schema is /users/{userId}/projects/{projectId}/items/{itemId}
      // We will just listen to the 4 specific projects
      const projectTypes = ['stock', 'xhs', 'work', 'jobSearch'];
      const unsubProjectList = projectTypes.map(pt => {
        const pRef = collection(db, 'users', uid, 'projects', pt, 'items');
        return onSnapshot(query(pRef, orderBy('createdAt', 'desc')), (snapshot) => {
          set(state => {
            const otherProjects = state.projects.filter(p => p.type !== pt);
            const newProjects = snapshot.docs.map(d => ({ id: d.id, projectId: pt, ...d.data() }));
            return { projects: [...otherProjects, ...newProjects] };
          });
        }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/projects/${pt}/items`));
      });
      unsubProjects = () => unsubProjectList.forEach(u => u());

      // Health
      const healthRef = collection(db, 'users', uid, 'health');
      const qHealth = query(healthRef, orderBy('createdAt', 'desc'));
      unsubHealth = onSnapshot(qHealth, (snapshot) => {
        set({ healthIssues: snapshot.docs.map(d => ({ id: d.id, ...d.data() })) });
      }, (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/health`));

      return () => {
        if (unsubTasks) unsubTasks();
        if (unsubLogs) unsubLogs();
        if (unsubProjects) unsubProjects();
        if (unsubHealth) unsubHealth();
      };
    },
    addTask: async (task) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      try {
        await addDoc(collection(db, 'users', uid, 'tasks'), {
          ...task,
          createdAt: Date.now()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/tasks`);
      }
    },
    updateTask: async (id, updates) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      try {
        await updateDoc(doc(db, 'users', uid, 'tasks', id), updates);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/tasks/${id}`);
      }
    },
    addLogEntry: async (entry) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const dateStr = getPTDateString();
      try {
        await addDoc(collection(db, 'users', uid, 'dailyLogs', dateStr, 'entries'), {
          ...entry,
          timestamp: getPTTimestamp(),
          createdAt: Date.now()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/dailyLogs/${dateStr}/entries`);
      }
    },
    addProjectItem: async (projectId, item) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      try {
        await addDoc(collection(db, 'users', uid, 'projects', projectId, 'items'), {
          ...item,
          type: projectId,
          createdAt: Date.now()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/projects/${projectId}/items`);
      }
    },
    addHealthIssue: async (issue) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      try {
        await addDoc(collection(db, 'users', uid, 'health'), {
          ...issue,
          createdAt: Date.now()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/health`);
      }
    },
    updateHealthIssue: async (id, updates) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      try {
        await updateDoc(doc(db, 'users', uid, 'health', id), updates);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/health/${id}`);
      }
    }
  };
});
