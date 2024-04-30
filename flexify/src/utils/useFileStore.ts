import {create} from "zustand";

interface State {
    file: string | undefined;
}

interface Actions {
    updateFile: (file: State['file']) => void;
}

export const useFileStore = create<State & Actions>((set) => ({
    file: undefined,
    updateFile: (file) => set(() => ({file})),
}))