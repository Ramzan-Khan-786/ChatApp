/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import {
  clearStoredSession,
  readStoredToken,
  readStoredUser,
  writeStoredToken,
  writeStoredUser,
} from '../utils/storage';
import { extractErrorMessage } from '../utils/http';
import { getMe } from '../api/userApi';
import {
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from '../api/authApi';

const SessionContext = createContext(null);

const buildSessionState = (status, user = null, token = null) => ({
  status,
  user,
  token,
});

const parseAuthPayload = (response) => {
  const data = response?.data ?? {};
  const token = data.token ?? response?.token ?? null;
  const user = data.user ?? response?.user ?? null;

  return { token, user };
};

export function SessionProvider({ children }) {
  const [session, setSession] = useState(() => {
    const token = readStoredToken();
    const user = readStoredUser();

    if (token) {
      return buildSessionState('loading', user, token);
    }

    return buildSessionState('anonymous');
  });

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      const token = readStoredToken();

      if (!token) {
        if (active) {
          setSession(buildSessionState('anonymous'));
        }

        return;
      }

      try {
        const response = await getMe();
        const user = response?.data?.user ?? null;

        if (!active) {
          return;
        }

        if (user) {
          const mergedUser = {
            ...(readStoredUser() || {}),
            ...user,
          };

          writeStoredUser(mergedUser);
          setSession(buildSessionState('authenticated', mergedUser, token));
          return;
        }

        setSession(buildSessionState('authenticated', user, token));
      } catch {
        clearStoredSession();

        if (active) {
          setSession(buildSessionState('anonymous'));
        }
      }
    };

    bootstrap();

    return () => {
      active = false;
    };
  }, []);

  const applySession = (token, user) => {
    if (token) {
      writeStoredToken(token);
    }

    if (user) {
      writeStoredUser(user);
    }

    setSession(buildSessionState('authenticated', user, token));
  };

  const login = async (credentials) => {
    const response = await loginRequest(credentials);
    const { token, user } = parseAuthPayload(response);

    applySession(token, user);

    return response;
  };

  const register = async (credentials) => {
    const response = await registerRequest(credentials);
    const { token, user } = parseAuthPayload(response);

    applySession(token, user);

    return response;
  };

  const refreshMe = async () => {
    const response = await getMe();
    const user = response?.data?.user ?? null;

    if (user) {
      setSession((current) => {
        const mergedUser = {
          ...(current.user || {}),
          ...user,
        };

        writeStoredUser(mergedUser);

        return {
          ...current,
          user: mergedUser,
          status: 'authenticated',
        };
      });
    }

    return response;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn(extractErrorMessage(error));
      }
    } finally {
      clearStoredSession();
      setSession(buildSessionState('anonymous'));
    }
  };

  const setUser = (user) => {
    setSession((current) => {
      const nextUser =
        typeof user === 'function' ? user(current.user || {}) : user;

      writeStoredUser(nextUser);

      return {
        ...current,
        user: nextUser,
        status: 'authenticated',
      };
    });
  };

  const value = {
    ...session,
    isAuthenticated: session.status === 'authenticated',
    login,
    register,
    logout,
    refreshMe,
    setUser,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

export const useSession = () => {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error('useSession must be used within SessionProvider');
  }

  return context;
};
