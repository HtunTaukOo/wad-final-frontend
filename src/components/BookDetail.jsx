import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export function BookDetail() {
  const API_URL = import.meta.env.VITE_API_URL;
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, handleAuthStatus } = useUser();
  const isAdmin = user.role === "ADMIN";

  const [book, setBook] = useState(null);
  const [form, setForm] = useState({
    title: "",
    author: "",
    quantity: 0,
    location: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadBook() {
    setLoading(true);
    const response = await fetch(`${API_URL}/api/books/${id}`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      const authStatus = handleAuthStatus(response.status);
      if (authStatus === "FORBIDDEN") {
        setError("Forbidden: You do not have permission to view this book");
        setLoading(false);
        return;
      }

      let message = "Unable to load this book";
      try {
        const payload = await response.json();
        if (payload?.message) {
          message = payload.message;
        }
      } catch {
        // Use default message
      }
      setError(message);
      setLoading(false);
      return;
    }

    const data = await response.json();
    setBook(data);
    setForm({
      title: data.title || "",
      author: data.author || "",
      quantity: data.quantity || 0,
      location: data.location || "",
    });
    setError("");
    setLoading(false);
  }

  useEffect(() => {
    loadBook();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function updateBook() {
    const response = await fetch(`${API_URL}/api/books/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    if (!response.ok) {
      const authStatus = handleAuthStatus(response.status);
      if (authStatus === "FORBIDDEN") {
        setError("Forbidden: Only admin can update books");
        return;
      }
      setError("Unable to update book");
      return;
    }

    await loadBook();
  }

  async function deleteBook() {
    const response = await fetch(`${API_URL}/api/books/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (!response.ok) {
      const authStatus = handleAuthStatus(response.status);
      if (authStatus === "FORBIDDEN") {
        setError("Forbidden: Only admin can delete books");
        return;
      }
      setError("Unable to delete book");
      return;
    }

    navigate("/books");
  }

  if (loading) {
    return <p>Loading detail...</p>;
  }

  if (!book) {
    return (
      <section className="panel">
        <p>{error || "Book not found"}</p>
        <Link to="/books">Back to Books</Link>
      </section>
    );
  }

  return (
    <section className="panel">
      <h2>Book Detail</h2>
      {error && <p className="error">{error}</p>}

      <div className="create-box">
        <label>
          Title
          <input
            type="text"
            value={form.title}
            disabled={!isAdmin}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          />
        </label>
        <label>
          Author
          <input
            type="text"
            value={form.author}
            disabled={!isAdmin}
            onChange={(event) => setForm((prev) => ({ ...prev, author: event.target.value }))}
          />
        </label>
        <label>
          Quantity
          <input
            type="number"
            min="0"
            value={form.quantity}
            disabled={!isAdmin}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, quantity: Number(event.target.value) }))
            }
          />
        </label>
        <label>
          Location
          <input
            type="text"
            value={form.location}
            disabled={!isAdmin}
            onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))}
          />
        </label>
      </div>

      <p>Status: {book.status}</p>

      <div className="actions">
        {isAdmin && (
          <>
            <button type="button" onClick={updateBook}>
              Update
            </button>
            <button type="button" className="danger" onClick={deleteBook}>
              Soft Delete
            </button>
          </>
        )}
        <Link to="/books">Back to Books</Link>
      </div>
    </section>
  );
}
