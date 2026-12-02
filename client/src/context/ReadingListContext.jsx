import { createContext, useContext, useEffect, useReducer, useState } from 'react';

const ReadingListContext = createContext(null);

const GUEST_STORAGE_KEY = 'library_reading_list_guest';

function getStorageKey(userEmail) {
  return userEmail ? `library_reading_list_${userEmail}` : GUEST_STORAGE_KEY;
}

function loadListFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      if (state.some((book) => book.id === action.payload.id)) {
        return state;
      }
      return [...state, action.payload];
    }
    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    case 'SET_LIST':
      return Array.isArray(action.payload) ? action.payload : [];
    case 'MERGE_GUEST_LIST': {
      const merged = [...state];
      for (const guestBook of action.payload) {
        if (!merged.some((item) => item.id === guestBook.id)) {
          merged.push(guestBook);
        }
      }
      return merged;
    }
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [activeUserEmail, setActiveUserEmail] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('user') || 'null');
      return savedUser?.email || null;
    } catch {
      return null;
    }
  });

  const [items, dispatch] = useReducer(
    readingListReducer,
    activeUserEmail,
    (email) => loadListFromStorage(getStorageKey(email)),
  );

  // Persist current list to localStorage whenever items or active user changes
  useEffect(() => {
    const key = getStorageKey(activeUserEmail);
    localStorage.setItem(key, JSON.stringify(items));
  }, [items, activeUserEmail]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (bookId) => dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });

  // Stretch: merge guest localStorage reading list into user's list upon login
  const syncUserOnLogin = (userEmail) => {
    const guestItems = loadListFromStorage(GUEST_STORAGE_KEY);
    const userItems = loadListFromStorage(getStorageKey(userEmail));

    setActiveUserEmail(userEmail);
    dispatch({ type: 'SET_LIST', payload: userItems });

    if (guestItems.length > 0) {
      dispatch({ type: 'MERGE_GUEST_LIST', payload: guestItems });
      localStorage.removeItem(GUEST_STORAGE_KEY);
    }
  };

  const resetToGuestOnLogout = () => {
    setActiveUserEmail(null);
    dispatch({ type: 'SET_LIST', payload: loadListFromStorage(GUEST_STORAGE_KEY) });
  };

  return (
    <ReadingListContext.Provider
      value={{
        items,
        count: items.length,
        addBook,
        removeBook,
        clearList,
        syncUserOnLogin,
        resetToGuestOnLogout,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used inside a ReadingListProvider');
  }
  return context;
}