import { createContext, useContext, useReducer, ReactNode } from 'react'
import { Task, Priority, Category, Status } from '../types'

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Finaliser le rapport mensuel', description: 'Inclure les KPIs du Q1', priority: 'urgent', category: 'work', status: 'in_progress', dueDate: '2025-05-05', createdAt: '2025-05-01T09:00:00Z', tags: ['rapport', 'Q1'] },
  { id: '2', title: 'Réviser le module React TypeScript', priority: 'high', category: 'learning', status: 'todo', dueDate: '2025-05-08', createdAt: '2025-05-01T10:00:00Z', tags: ['react', 'typescript'] },
  { id: '3', title: 'Séance de sport — 45 min', priority: 'medium', category: 'health', status: 'done', createdAt: '2025-05-02T07:00:00Z', completedAt: '2025-05-02T08:00:00Z' },
  { id: '4', title: 'Déployer l\'application sur Vercel', priority: 'urgent', category: 'work', status: 'todo', dueDate: '2025-05-06', createdAt: '2025-05-02T11:00:00Z', tags: ['deploy', 'vercel'] },
  { id: '5', title: 'Appeler maman pour l\'anniversaire', priority: 'high', category: 'personal', status: 'done', createdAt: '2025-05-03T12:00:00Z', completedAt: '2025-05-03T14:00:00Z' },
  { id: '6', title: 'Lire Atomic Habits — chapitre 5', priority: 'low', category: 'learning', status: 'todo', createdAt: '2025-05-03T15:00:00Z', tags: ['lecture'] },
  { id: '7', title: 'Préparer la présentation client', priority: 'urgent', category: 'work', status: 'in_progress', dueDate: '2025-05-07', createdAt: '2025-05-04T08:00:00Z', tags: ['client', 'présentation'] },
  { id: '8', title: 'Consultation médecin annuelle', priority: 'medium', category: 'health', status: 'todo', dueDate: '2025-05-15', createdAt: '2025-05-04T09:00:00Z' },
  { id: '9', title: 'Mettre à jour le portfolio GitHub', priority: 'medium', category: 'work', status: 'done', createdAt: '2025-05-04T10:00:00Z', completedAt: '2025-05-04T16:00:00Z', tags: ['github', 'portfolio'] },
  { id: '10', title: 'Méditation matinale', priority: 'low', category: 'health', status: 'done', createdAt: '2025-05-05T06:30:00Z', completedAt: '2025-05-05T07:00:00Z' },
]

type Action =
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'TOGGLE_STATUS'; payload: string }

interface TaskState {
  tasks: Task[]
}

function taskReducer(state: TaskState, action: Action): TaskState {
  switch (action.type) {
    case 'ADD_TASK':
      return { tasks: [action.payload, ...state.tasks] }
    case 'UPDATE_TASK':
      return { tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t) }
    case 'DELETE_TASK':
      return { tasks: state.tasks.filter(t => t.id !== action.payload) }
    case 'TOGGLE_STATUS': {
      return {
        tasks: state.tasks.map(t => {
          if (t.id !== action.payload) return t
          const newStatus: Status = t.status === 'done' ? 'todo' : 'done'
          return { ...t, status: newStatus, completedAt: newStatus === 'done' ? new Date().toISOString() : undefined }
        })
      }
    }
    default:
      return state
  }
}

interface TaskContextType {
  tasks: Task[]
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void
  updateTask: (task: Task) => void
  deleteTask: (id: string) => void
  toggleStatus: (id: string) => void
  getStats: () => import('../types').TaskStats
}

const TaskContext = createContext<TaskContextType | undefined>(undefined)

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, { tasks: INITIAL_TASKS })

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const task: Task = { ...taskData, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
    dispatch({ type: 'ADD_TASK', payload: task })
  }

  const updateTask = (task: Task) => dispatch({ type: 'UPDATE_TASK', payload: task })
  const deleteTask = (id: string) => dispatch({ type: 'DELETE_TASK', payload: id })
  const toggleStatus = (id: string) => dispatch({ type: 'TOGGLE_STATUS', payload: id })

  const getStats = () => {
    const { tasks } = state
    const total = tasks.length
    const completed = tasks.filter(t => t.status === 'done').length
    const inProgress = tasks.filter(t => t.status === 'in_progress').length
    const now = new Date()
    const overdue = tasks.filter(t => t.dueDate && t.status !== 'done' && new Date(t.dueDate) < now).length
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

    const byCategory = { work: 0, personal: 0, health: 0, learning: 0, other: 0 } as Record<Category, number>
    const byPriority = { low: 0, medium: 0, high: 0, urgent: 0 } as Record<Priority, number>
    tasks.forEach(t => { byCategory[t.category]++; byPriority[t.priority]++ })

    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
    const weeklyActivity = days.map(day => ({ day, count: Math.floor(Math.random() * 8) + 1 }))

    return { total, completed, inProgress, overdue, completionRate, byCategory, byPriority, weeklyActivity }
  }

  return (
    <TaskContext.Provider value={{ tasks: state.tasks, addTask, updateTask, deleteTask, toggleStatus, getStats }}>
      {children}
    </TaskContext.Provider>
  )
}

export function useTaskContext() {
  const ctx = useContext(TaskContext)
  if (!ctx) throw new Error('useTaskContext must be used within TaskProvider')
  return ctx
}
