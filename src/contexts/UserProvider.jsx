//UserProvider.jsx

import { useEffect, useState } from "react";
import { UserContext } from "./UserContext";

export function UserProvider ({children}) {

  const initialUser = {
    isLoggedIn: false,
    name: '',
    email: '',
    role: '',
    id: '',
  };

  const API_URL = import.meta.env.VITE_API_URL;

  const [user, setUser] = useState(() => {
    const session = localStorage.getItem("session");
    if (!session) {
      return initialUser;
    }

    try {
      return JSON.parse(session);
    } catch {
      return initialUser;
    }
  });

  const clearSession = () => {
    const newUser = { isLoggedIn: false, name: "", email: "", role: "", id: "" };
    setUser(newUser);
    localStorage.setItem("session", JSON.stringify(newUser));
  };

  const handleAuthStatus = (status) => {
    if (status === 401) {
      clearSession();
      return "UNAUTHORIZED";
    }

    if (status === 403) {
      return "FORBIDDEN";
    }

    return null;
  };

  const loadProfile = async () => {
    const response = await fetch(`${API_URL}/api/user/profile`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      handleAuthStatus(response.status);
      return null;
    }

    const profile = await response.json();
    const activeUser = {
      isLoggedIn: true,
      name: profile.username || "",
      email: profile.email || "",
      role: profile.role || "USER",
      id: profile._id || "",
    };

    setUser(activeUser);
    localStorage.setItem("session", JSON.stringify(activeUser));
    return activeUser;
  };

  const login = async (email, password) => {
    const response = await fetch(`${API_URL}/api/user/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      return false;
    }

    const profile = await loadProfile();
    return !!profile;
  }

  const logout = async () => {
    await fetch(`${API_URL}/api/user/logout`, {
      method: "POST",
      credentials: "include"
    });
    clearSession();
  }

  useEffect(() => {
    if (!user.isLoggedIn) {
      loadProfile().catch(() => {});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <UserContext.Provider value={{user, login, logout, handleAuthStatus}}>
      {children}
    </UserContext.Provider>
  );
}
