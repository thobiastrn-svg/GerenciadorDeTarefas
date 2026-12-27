import { Route, Routes } from 'react-router'

import { AppLayout } from './components/AppLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { AllTasksPage } from './pages/AllTasksPage'
import { CategoriesPage } from './pages/CategoriesPage'
import { JoinRedirect } from './pages/JoinRedirect'
import { LoginPage } from './pages/LoginPage'
import { ProfilePage } from './pages/ProfilePage'
import { TasksPage } from './pages/TasksPage'

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/entrar/:code" element={<JoinRedirect />} />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<TasksPage />} />
          <Route path="/categorias" element={<CategoriesPage />} />
          <Route path="/tarefas" element={<AllTasksPage />} />
          <Route path="/perfil" element={<ProfilePage />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
