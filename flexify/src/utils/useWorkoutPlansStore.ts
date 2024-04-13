import {create} from "zustand";

interface Workout {
    id: string;
    userId: string;
    workoutName: string;
    description: string;

}

interface State {
    userWorkoutPlans: Workout[];
}

interface Actions {
    updateUserWorkoutPlans: (partialWorkouts: Partial<Workout>[]) => void;
}

export const useWorkoutPlansStore = create<State & Actions>((set) => ({
    userWorkoutPlans: [],
    updateUserWorkoutPlans: (partialWorkouts) => set((state) => ({
        userWorkoutPlans: partialWorkouts.map((partialWorkout, index) => ({
            ...state.userWorkoutPlans[index],
            ...partialWorkout,
        }))
    }))
}))