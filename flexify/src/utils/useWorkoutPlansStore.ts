import {create} from 'zustand';
import {Exercise, Workout} from '@/types/WorkoutPlan';
import {immer} from 'zustand/middleware/immer'

interface State {
    userWorkoutPlans: { [id: string]: Workout };
}

interface Actions {
    addUserWorkoutPlan: (newWorkout: Workout[]) => void;
    updateUserWorkoutPlan: (id: string, partialWorkout: Partial<Workout>) => void;
    updateExercise: (workoutId: string, exerciseId: string, partialExercise: Partial<Exercise>) => void;
    addExercise: (workoutId: string, exerciseId: string, partialExercise: Partial<Exercise>) => void;
    deleteUserWorkoutPlan: (id: string) => void;
    deleteExercise: (workoutId: string, exerciseId: string) => void;
}

export const useWorkoutPlansStore = create<State & Actions>()(
    immer((set) => ({
        userWorkoutPlans: {},

        addUserWorkoutPlan: (newWorkouts) =>
            set((draft) => {
                newWorkouts.forEach((workout) => {
                    draft.userWorkoutPlans[workout.id] = workout;
                });
            }),

        updateUserWorkoutPlan: (id, partialWorkout) =>
            set((draft) => {
                const workout = draft.userWorkoutPlans[id];
                if (workout) {
                    Object.assign(workout, partialWorkout);
                }
            }),

        updateExercise: (workoutId, exerciseId, partialExercise) =>
            set((draft) => {
                const workout = draft.userWorkoutPlans[workoutId];
                if (workout) {

                    if (workout.exercises.length > 0)
                        workout.exercises = workout.exercises.map((exercise) =>
                            exercise.id === exerciseId ? {...exercise, ...partialExercise} : exercise
                        );
                    else
                        workout.exercises.push(partialExercise as Exercise);
                }
            }),
        addExercise: (workoutId, exerciseId, partialExercise: Partial<Exercise>) =>
            set((state) => {
                state.userWorkoutPlans[workoutId].exercises.push(partialExercise as Exercise);
            }),
        deleteUserWorkoutPlan: (id) =>
            set((draft) => {
                delete draft.userWorkoutPlans[id];
            }),

        deleteExercise: (workoutId, exerciseId) =>
            set((draft) => {
                const workout = draft.userWorkoutPlans[workoutId];
                if (workout) {
                    workout.exercises = workout.exercises.filter((exercise) => exercise.id !== exerciseId);
                }
            }),
    }))
);


