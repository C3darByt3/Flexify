import {create} from "zustand";

interface State {
    user: {
        progressId: string;
        userId: string;
        workoutId: string;
        weight: number;
        height: number;
        caloriesLost: number;
    };
}

interface Actions {
    updateUser: (partialProgress: Partial<State["user"]>) => void;
}

//global progress store
export const useUserStore = create<State & Actions>((set) => ({
    user: {
        progressId: "",
        userId: "",
        workoutId: "",
        weight: 0,
        height: 0,
        caloriesLost: 0,
    },
    updateUser: (partialProgress) =>
        set((state) => ({
            user: {
                ...state.user,
                ...partialProgress,
            },
        })),
}));
