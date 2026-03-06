//You can modify this component.

import { useRef, useState } from "react";
import { useUser } from "../contexts/UserContext";
import { Navigate } from "react-router-dom";

export default function Login() {

  const [controlState, setControlState] = useState({
    isLoggingIn: false,
    isLoginError: false,
    isLoginOk: false
  });

  const emailRef = useRef();
  const passRef = useRef();
  const {user, login} = useUser();

  async function onLogin () {

    setControlState((prev)=>{
      return {
        ...prev,
        isLoggingIn: true
      }
    });

    const email = emailRef.current.value;
    const pass = passRef.current.value;

    const result = await login(email, pass);

    setControlState(() => {
      return {
        isLoggingIn: false,
        isLoginError: !result,
        isLoginOk: result
      }
    });
  }

  if (!user.isLoggedIn)
    return (
      <div className="login-page">
        <div className="login-card">
          <h1>Library Portal</h1>
          <p>Sign in to continue</p>

          <label htmlFor="email">Email</label>
          <input type="text" name="email" id="email" ref={emailRef}/>

          <label htmlFor="password">Password</label>
          <input type="password" name="password" id="password" ref={passRef}/>

          <button onClick={onLogin} disabled={controlState.isLoggingIn}>
            {controlState.isLoggingIn ? "Signing in..." : "Login"}
          </button>

          {controlState.isLoginError && <div className="error">Login incorrect</div>}
          {user.isLoggedIn && <div>Login Success</div>}
        </div>
      </div>
    );
  else
    return (
      <Navigate to="/books" replace />
    );
}
