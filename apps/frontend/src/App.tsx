import { AuthProvider } from "./context/AuthContext"
import { Router } from "./components/Router"
import "./App.css"

function App() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  )
}

export default App
