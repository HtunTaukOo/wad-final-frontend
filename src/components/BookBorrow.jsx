import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

const ADMIN_STATUSES = ["ACCEPTED", "CANCEL-ADMIN", "CLOSE-NO-AVAILABLE-BOOK"];
const USER_CANCELLABLE_STATUSES = ["INIT", "ACCEPTED"];
const FINAL_STATUSES = ["CLOSE-NO-AVAILABLE-BOOK", "CANCEL-ADMIN", "CANCEL-USER"];

function canAdminUpdateRequest(status) {
  return !FINAL_STATUSES.includes(status);
}

export default function BookBorrow() {
  const API_URL = import.meta.env.VITE_API_URL;
  const { user, handleAuthStatus } = useUser();
  const isAdmin = user.role === "ADMIN";
  const [searchParams] = useSearchParams();

  const [requests, setRequests] = useState([]);
  const [books, setBooks] = useState([]);
  const [bookSearch, setBookSearch] = useState("");
  const [form, setForm] = useState({
    bookId: searchParams.get("bookId") || "",
    targetDate: "",
  });
  const [statusMap, setStatusMap] = useState({});
  const [error, setError] = useState("");
  const filteredBooks = books.filter((book) => {
    const keyword = bookSearch.trim().toLowerCase();
    if (!keyword) {
      return true;
    }
    return (
      book.title?.toLowerCase().includes(keyword) ||
      book.author?.toLowerCase().includes(keyword)
    );
  });

  async function loadRequests() {
    const response = await fetch(`${API_URL}/api/borrow`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      const authStatus = handleAuthStatus(response.status);
      if (authStatus === "FORBIDDEN") {
        setError("Forbidden: You do not have permission to view requests");
        return;
      }
      setError("Unable to load borrow requests");
      return;
    }

    const data = await response.json();
    setRequests(data);
    setStatusMap(
      Object.fromEntries(data.map((item) => [item._id, item.status]))
    );
    setError("");
  }

  async function loadAvailableBooks() {
    const response = await fetch(`${API_URL}/api/books`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      const authStatus = handleAuthStatus(response.status);
      if (authStatus === "FORBIDDEN") {
        setError("Forbidden: You do not have permission to view books");
        return;
      }
      setError("Unable to load available books");
      return;
    }

    const data = await response.json();
    setBooks(data);

    if (!form.bookId && data.length > 0) {
      setForm((prev) => ({ ...prev, bookId: data[0]._id }));
    }
  }

  useEffect(() => {
    loadRequests();
    if (!isAdmin) {
      loadAvailableBooks();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createRequest() {
    const bookId = form.bookId.trim();
    const targetDate = form.targetDate;

    if (!bookId || !targetDate) {
      setError("Please provide both Book ID and Target Date");
      return;
    }

    const response = await fetch(`${API_URL}/api/borrow`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ bookId, targetDate }),
    });

    if (!response.ok) {
      const authStatus = handleAuthStatus(response.status);
      if (authStatus === "FORBIDDEN") {
        setError("Forbidden: Only users can create borrow requests");
        return;
      }
      let message = "Unable to create request";
      try {
        const payload = await response.json();
        if (payload?.message) {
          message = payload.message;
        }
      } catch {
        // Use default message
      }
      setError(message);
      return;
    }

    setForm({
      bookId: "",
      targetDate: "",
    });
    await loadRequests();
  }

  async function updateRequestStatus(requestId) {
    const status = statusMap[requestId];
    const response = await fetch(`${API_URL}/api/borrow/${requestId}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const authStatus = handleAuthStatus(response.status);
      if (authStatus === "FORBIDDEN") {
        setError("Forbidden: You do not have permission to update this request");
        return;
      }
      let message = "Unable to update request status";
      try {
        const payload = await response.json();
        if (payload?.message) {
          message = payload.message;
        }
      } catch {
        // Use default message
      }
      setError(message);
      return;
    }

    await loadRequests();
  }

  async function cancelByUser(requestId) {
    const response = await fetch(`${API_URL}/api/borrow/${requestId}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "CANCEL-USER" }),
    });

    if (!response.ok) {
      const authStatus = handleAuthStatus(response.status);
      if (authStatus === "FORBIDDEN") {
        setError("Forbidden: You do not have permission to cancel this request");
        return;
      }
      let message = "Unable to cancel request";
      try {
        const payload = await response.json();
        if (payload?.message) {
          message = payload.message;
        }
      } catch {
        // Use default message
      }
      setError(message);
      return;
    }

    await loadRequests();
  }

  return (
    <section className="panel">
      <h2>Borrow Requests</h2>
      {error && <p className="error">{error}</p>}

      {!isAdmin && (
        <div className="create-box">
          <h3>Create Borrow Request</h3>
          <input
            type="text"
            placeholder="Search book by title or author"
            value={bookSearch}
            onChange={(event) => {
              const keyword = event.target.value;
              setBookSearch(keyword);
              const matches = books.filter((book) => {
                const needle = keyword.trim().toLowerCase();
                if (!needle) {
                  return true;
                }
                return (
                  book.title?.toLowerCase().includes(needle) ||
                  book.author?.toLowerCase().includes(needle)
                );
              });

              if (!matches.some((book) => book._id === form.bookId)) {
                setForm((prev) => ({ ...prev, bookId: matches[0]?._id || "" }));
              }
            }}
          />
          <select
            value={form.bookId}
            onChange={(event) => setForm((prev) => ({ ...prev, bookId: event.target.value }))}
          >
            {filteredBooks.length === 0 && <option value="">No matching books</option>}
            {filteredBooks.map((book) => (
              <option key={book._id} value={book._id}>
                {book.title} - {book.author}
                {book.quantity <= 0 ? " (Out of stock)" : ""}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={form.targetDate}
            onChange={(event) => setForm((prev) => ({ ...prev, targetDate: event.target.value }))}
          />
          <button type="button" onClick={createRequest}>
            Submit Request
          </button>
        </div>
      )}

      <div className="table-wrap">
        <table className="grid">
          <thead>
            <tr>
              <th>Book Name</th>
              <th>User ID</th>
              <th>User Name</th>
              <th>Created At</th>
              <th>Target Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request._id}>
                <td>
                  {request.bookTitle}
                  {request.bookAuthor ? ` (${request.bookAuthor})` : ""}
                </td>
                <td>{request.userId}</td>
                <td>{request.userName}</td>
                <td>{new Date(request.createdAt).toLocaleString()}</td>
                <td>{new Date(request.targetDate).toLocaleDateString()}</td>
                <td>
                  {isAdmin ? (
                    canAdminUpdateRequest(request.status) ? (
                      <select
                        value={statusMap[request._id] || request.status}
                        onChange={(event) =>
                          setStatusMap((prev) => ({ ...prev, [request._id]: event.target.value }))
                        }
                      >
                        {[request.status, ...ADMIN_STATUSES]
                          .filter((value, index, values) => values.indexOf(value) === index)
                          .map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                      </select>
                    ) : (
                      request.status
                    )
                  ) : (
                    request.status
                  )}
                </td>
                <td>
                  {isAdmin &&
                    canAdminUpdateRequest(request.status) &&
                    ADMIN_STATUSES.includes(statusMap[request._id] || request.status) &&
                    (statusMap[request._id] || request.status) !== request.status && (
                      <button type="button" onClick={() => updateRequestStatus(request._id)}>
                        Update
                      </button>
                    )}
                  {!isAdmin && USER_CANCELLABLE_STATUSES.includes(request.status) && (
                    <button type="button" onClick={() => cancelByUser(request._id)}>
                      Cancel
                    </button>
                  )}
                  {!isAdmin && !USER_CANCELLABLE_STATUSES.includes(request.status) && "-"}
                </td>
              </tr>
            ))}
            {requests.length === 0 && (
              <tr>
                <td colSpan="7">No requests found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
