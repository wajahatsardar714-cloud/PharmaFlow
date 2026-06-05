const TOKEN_KEY = 'pst_token';
const USER_KEY = 'pst_user';

const readStorage = (storage) => {
  const token = storage.getItem(TOKEN_KEY);
  const userRaw = storage.getItem(USER_KEY);
  if (!token || !userRaw) {
    return { token: null, user: null };
  }

  try {
    const user = JSON.parse(userRaw);
    return { token, user };
  } catch (error) {
    return { token: null, user: null };
  }
};

export const getAuth = () => {
  const localAuth = readStorage(localStorage);
  if (localAuth.token) {
    return localAuth;
  }
  return readStorage(sessionStorage);
};

export const saveAuth = (token, user, remember) => {
  clearAuth();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
};

export const getToken = () => getAuth().token;

export const updateStoredUser = (user) => {
  if (localStorage.getItem(TOKEN_KEY)) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
  if (sessionStorage.getItem(TOKEN_KEY)) {
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};
