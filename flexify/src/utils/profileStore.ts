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

interface Profile {
    userId: string;
    weight: number;
    height: number;
    age: number;
}

interface Actions {
    updateUser: (partialProgress: Partial<State["user"]>) => void;
}


export const createProfileSlice = (set) => ({
    profile: {
        userId: "",
        weight: 0,
        height: 0,
        age: 0,
    },
    updateProfile: (partialWorkout: Partial<Profile>) => set((state) => ({
        profile: {
            ...state.profile,
            ...partialWorkout,
        }
    })),
});