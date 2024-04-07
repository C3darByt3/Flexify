import { create } from "zustand";

interface State {
  id: string;
  username: string;
  name: string;
  email: string;
  password: string;
  user: User;
}

interface Actions {
  updateId: (id: State["id"]) => void;
  updateUsername: (username: State["username"]) => void;
  updateName: (name: State["name"]) => void;
  updateEmail: (email: State["email"]) => void;
  updatePassword: (password: State["password"]) => void;
}

interface User {
  id: string;
  email: string;
  username: string;
  full_name: string;
  password: string;
}

//global account store
export const useAccountStore = create<State & Actions>((set) => ({
  id: "",
  username: "",
  name: "",
  email: "",
  password: "",
  user: {
    id: "",
    email: "",
    username: "",
    full_name: "",
    password: "",
  },
  updateId: (id) => set(() => ({ id })),
  updateUsername: (username) => set(() => ({ username })),
  updateName: (name) => set(() => ({ name })),
  updateEmail: (email) => set(() => ({ email })),
  updatePassword: (password) => set(() => ({ password })),
  updateUser: (user: User) => set(() => ({ user })),
}));
