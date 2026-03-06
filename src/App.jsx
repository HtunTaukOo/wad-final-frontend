import "./App.css";
import { Navigate, NavLink, Outlet, Route, Routes } from "react-router-dom";
import BookBorrow from "./components/BookBorrow";
import { BookDetail } from "./components/BookDetail";
import Books from "./components/Books";
import Login from "./components/Login";
import Logout from "./components/Logout";
import { useUser } from "./contexts/UserContext";
import RequireAuth from "./middleware/RequireAuth";

function ProtectedLayout() {
  const { user } = useUser();
  const canSeeBorrow = user.role === "ADMIN" || user.role === "USER";

  return (
    <div className="page">
      <header className="top-nav">
        <div className="brand">Library Management</div>
        <nav>
          <NavLink to="/books">{user.role === "ADMIN" ? "Manage Books" : "Books"}</NavLink>
          {canSeeBorrow && <NavLink to="/borrow">Borrow Requests</NavLink>}
          <NavLink to="/logout">Logout</NavLink>
        </nav>
        <div className="user-badge">
          {user.email} ({user.role})
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RequireAuth>
            <ProtectedLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<Navigate to="/books" replace />} />
        <Route path="/books" element={<Books />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/borrow" element={<BookBorrow />} />
        <Route path="/logout" element={<Logout />} />
      </Route>
      <Route path="*" element={<Navigate to="/books" replace />} />
    </Routes>
  );
}

export default App;
