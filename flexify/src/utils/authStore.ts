import {create} from "zustand";

interface State {
    isSignedIn: boolean;
}

interface Actions {
    updateIsSignedIn: (isSignedIn: State["isSignedIn"]) => void;
}

//global store to keep track of whether the user is signed in or not
export const useAuthStore = create<State & Actions>((set) => ({
    isSignedIn: false,
    isChangingProfileImage: false,
    updateIsSignedIn: (boolean) => set(() => ({isSignedIn: boolean})),
}));
