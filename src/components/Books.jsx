import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export default function Books() {
  const API_URL = import.meta.env.VITE_API_URL;
  const { user, handleAuthStatus } = useUser();
  const isAdmin = user.role === "ADMIN";

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    title: "",
    author: "",
    includeDeleted: false,
  });
  const [form, setForm] = useState({
    title: "",
    author: "",
    quantity: 1,
    location: "",
  });

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.title) {
      params.append("title", filters.title);
    }
    if (filters.author) {
      params.append("author", filters.author);
    }
    if (isAdmin && filters.includeDeleted) {
      params.append("includeDeleted", "true");
    }
    return params.toString();
  }, [filters, isAdmin]);

  async function loadBooks() {
    setLoading(true);
    setError("");

    const response = await fetch(
      `${API_URL}/api/books${queryString ? `?${queryString}` : ""}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    if (!response.ok) {
      setLoading(false);
      const authStatus = handleAuthStatus(response.status);
      if (authStatus === "FORBIDDEN") {
        setError("Forbidden: You do not have permission to view books");
        return;
      }
      setError("Unable to load books");
      return;
    }

    const data = await response.json();
    setBooks(data);
    setLoading(false);
  }

  useEffect(() => {
    loadBooks();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString]);

  async function createBook() {
    const response = await fetch(`${API_URL}/api/books`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    if (!response.ok) {
      const authStatus = handleAuthStatus(response.status);
      if (authStatus === "FORBIDDEN") {
        setError("Forbidden: Only admin can create books");
        return;
      }
      setError("Unable to create book");
      return;
    }

    setForm({
      title: "",
      author: "",
      quantity: 1,
      location: "",
    });
    await loadBooks();
  }

  return (
    <section className="panel">
      <h2>Books</h2>

      <div className="toolbar">
        <input
          type="text"
          placeholder="Filter by title"
          value={filters.title}
          onChange={(event) => setFilters((prev) => ({ ...prev, title: event.target.value }))}
        />
        <input
          type="text"
          placeholder="Filter by author"
          value={filters.author}
          onChange={(event) => setFilters((prev) => ({ ...prev, author: event.target.value }))}
        />
        {isAdmin && (
          <label>
            <input
              type="checkbox"
              checked={filters.includeDeleted}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, includeDeleted: event.target.checked }))
              }
            />
            Show deleted
          </label>
        )}
      </div>

      {isAdmin && (
        <div className="create-box">
          <h3>Create Book</h3>
          <input
            type="text"
            placeholder="Title"
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          />
          <input
            type="text"
            placeholder="Author"
            value={form.author}
            onChange={(event) => setForm((prev) => ({ ...prev, author: event.target.value }))}
          />
          <input
            type="number"
            placeholder="Quantity"
            min="0"
            value={form.quantity}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, quantity: Number(event.target.value) }))
            }
          />
          <input
            type="text"
            placeholder="Location"
            value={form.location}
            onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))}
          />
          <button type="button" onClick={createBook}>
            Create
          </button>
        </div>
      )}

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading books...</p>}

      {!loading && (
        <table className="grid">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Qty</th>
              <th>Location</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book._id}>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.quantity}</td>
                <td>{book.location}</td>
                <td>{book.status}</td>
                <td>
                  <Link to={`/books/${book._id}`}>Details</Link>
                </td>
              </tr>
            ))}
            {books.length === 0 && (
              <tr>
                <td colSpan="6">No books found</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </section>
  );
}
